<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import Button from "@/components/Button.vue";
import PhoneInput from "@/components/PhoneInput.vue";
import Select from "@/components/Select.vue";
import useApi from "@/hooks/useApi.ts";
import { useUserStore } from "@/store/user.ts";
import { useProvidersStore, Provider } from "@/store/providers.ts";
import { isProviderSelectionEnabled } from "@/lib/const.ts";
import { useRouter } from "vue-router";
import generateDeviceId from "@/lib/generateDeviceId.ts";
import debounce from "@/lib/debounce.ts";
import QrCode from "@/components/QrCode.vue";

const authType = import.meta.env.VITE_AUTH_TYPE
const userStore = useUserStore()
const providersStore = useProvidersStore()
const { request, axiosInstance } = useApi()

const selectProvider = (provider?: Provider) => providersStore.selectProvider(provider ?? null)

const router = useRouter();

const phone = ref<string>("")
const code = ref<string>("")
const status = ref<number>(0);
const outgoingPhone = ref<string>()
const mask = ref<string>("+7 ### ###-##-##")
const isLoading = ref(false)
const hasError = ref(false)

const submitLabel = computed(() => {
  switch (status.value) {
    case 1: return "auth.actions.submitCode"
    case 2: return "auth.actions.continue"
    default: return "auth.actions.requestCode"
  }
})

// Пока провайдер не выбран, отправлять запрос некуда
const canSubmit = computed(() => !isProviderSelectionEnabled || !!providersStore.selectedProvider)

const requestCode = () => {
  isLoading.value = true
  hasError.value = false
  request('/user/requestCode', {
    userPhone: phone.value,
    method: authType
  }).then(r => {
    if (r.data.method === 'sms')
      status.value = 1;
    if (r.data.method === 'outgoingCall') {
      status.value = 2;
      outgoingPhone.value = r.data.confirmationNumbers[0]
    }
  }).catch(() => {
    hasError.value = true
  }).finally(() => {
    isLoading.value = false
  })
}

const confirmCode = () => {
  isLoading.value = true
  hasError.value = false
  request('/user/confirmCode', {
    userPhone: phone.value,
    smsCode: code.value,
    deviceToken: generateDeviceId(),
    platform: '2'
  }).then(r => {
    if (r.data.accessToken)
      userStore.setToken(r.data.accessToken)
  }).catch(() => {
    hasError.value = true
  }).finally(() => {
    isLoading.value = false
  })
}

const confirmCall = () => {
  isLoading.value = true
  hasError.value = false
  request('/user/checkPhone', {
    userPhone: phone.value,
    deviceToken: generateDeviceId(),
    platform: '2'
  }).then(r => {
    if (r.data.accessToken)
      userStore.setToken(r.data.accessToken)
  }).catch(() => {
    hasError.value = true
  }).finally(() => {
    isLoading.value = false
  })
}

const handler = () => {
  switch (status.value) {
    case 0:
      requestCode()
      return;
    case 1:
      confirmCode()
      return;
    case 2:
      confirmCall()
      return;
    default:
      break;
  }
}

watch(userStore, store => {
  if (store.isAuth)
    router.push('/addresses')
})

// for token
type TokenState = '' | 'valid' | 'invalid' | 'error'

const tokenState = ref<TokenState>()
const inputType = ref("password");
const token = ref("")

const validate = () => {
  axiosInstance.value
    .post("user/ping", {}, { headers: { Authorization: `Bearer ${token.value}` } })
    .then((res) => {
      tokenState.value = res.status === 204 ? "valid" : "error";
      if (res.status === 204) {
        userStore.setToken(token.value)
      }
    })
    .catch((err: any) => {
      tokenState.value = err?.response?.status === 401 ? "invalid" : "error";
    });
};

const debouncedValidate = debounce(validate, 1000);

onMounted(async () => {
  await providersStore.init()
  // Без выбранного сервера запрос отправлять некуда
  if (!providersStore.baseUrl)
    return
  axiosInstance.value
    .post('/user/phonePattern')
    .then(res => {
      mask.value = res.data.data || "+7 ### ###-##-##"
    })
});

</script>

<template>
  <section class="auth">
    <form v-if="authType === 'token'" class="card" @submit.prevent="validate" novalidate>
      <div class="field">
        <label class="field__label" for="auth-token">{{ $t('auth.token.label') }}</label>
        <input
          id="auth-token"
          class="field__input"
          :type="inputType"
          v-model="token"
          name="token"
          autocomplete="off"
          autocapitalize="off"
          spellcheck="false"
          @focusin="inputType = 'text'"
          @focusout="inputType = 'password'"
          @input="debouncedValidate"
        />
      </div>
      <p
        v-if="tokenState"
        class="notice"
        :class="`notice--${tokenState}`"
        role="status"
        aria-live="polite"
      >
        {{ $t(`auth.token.${tokenState}`) }}
      </p>
      <Button
        v-if="tokenState === 'valid'"
        type="button"
        variant="primary"
        @click="router.push('/addresses')"
      >
        {{ $t('auth.actions.goToAddresses') }}
      </Button>
    </form>

    <form v-else class="card" @submit.prevent="handler" novalidate>
      <div v-if="isProviderSelectionEnabled" class="field">
        <span class="field__label">{{ $t('auth.provider.label') }}</span>
        <Select
          id="auth-provider"
          :ariaLabel="$t('auth.provider.label')"
          :placeholder="$t('auth.provider.placeholder')"
          searchable
          :options="providersStore.providers"
          :modelValue="providersStore.selectedProvider ?? undefined"
          @update:modelValue="selectProvider"
        />
      </div>

      <div class="field">
        <label class="field__label" for="auth-phone">{{ $t('auth.phone.label') }}</label>
        <PhoneInput id="auth-phone" v-model="phone" :disabled="status !== 0" :mask="mask" />
      </div>

      <div v-if="status === 1" class="field">
        <label class="field__label" for="auth-code">{{ $t('auth.code.label') }}</label>
        <input
          id="auth-code"
          class="field__input"
          v-model="code"
          name="code"
          type="text"
          inputmode="numeric"
          autocomplete="one-time-code"
          :placeholder="$t('auth.code.placeholder')"
        />
      </div>

      <template v-if="status === 2">
        <p class="hint">
          {{ $t('auth.outgoingCallPrefix') }}
          <a :href="`tel:${outgoingPhone}`">{{ outgoingPhone }}</a>{{ $t('auth.outgoingCallSuffix') }}
        </p>
        <div class="qr">
          <QrCode :text="`tel:${outgoingPhone}`" :label="$t('auth.qr')" />
        </div>
      </template>

      <p v-if="hasError" class="notice notice--error" role="alert">{{ $t('auth.error') }}</p>

      <Button variant="primary" :disabled="isLoading || !canSubmit">
        {{ isLoading ? $t('auth.loading') : $t(submitLabel) }}
      </Button>
    </form>
  </section>
</template>

<style lang="scss" scoped>
.auth {
  max-width: 460px;
  margin: 0 auto;

  @media (max-width: 480px) {
    padding-bottom: calc(80px + env(safe-area-inset-bottom, 0px));
  }
}

.card {
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 24px;
  border-radius: 20px;
  background-color: var(--color-second-background);
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.18);
}

.field {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.field__label {
  font-size: 14px;
  font-weight: 500;
}

.field__input {
  width: 100%;
  padding: 12px 16px;
  font: inherit;
  font-size: 20px;
  text-align: center;
  letter-spacing: 1px;
  color: var(--color-text);
  background-color: var(--color-background);
  border: 1px solid transparent;
  border-radius: 12px;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;

  &::placeholder {
    color: var(--color-text);
    opacity: 0.45;
  }

  &:focus-visible {
    outline: none;
    border-color: #298bff;
    box-shadow: 0 0 0 3px rgba(41, 139, 255, 0.3);
  }
}

.hint {
  margin: 0;
  text-align: center;
  font-size: 18px;
  line-height: 1.4;
}

.qr {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 12px;
  background-color: #ffffff;
  border-radius: 12px;
}

.qr :deep(canvas) {
  display: block;
}

.notice {
  margin: 0;
  text-align: center;
  font-size: 14px;

  &--valid {
    color: #1fbc62;
  }

  &--invalid,
  &--error {
    color: #ff3b30;
  }
}

@media (prefers-reduced-motion: reduce) {
  .field__input {
    transition: none;
  }
}
</style>
