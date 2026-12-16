<script setup lang="ts">
import {computed, ref} from "vue";
import {storeToRefs} from "pinia";
import Button from "@/components/Button.vue";
import {useConfigStore} from "@/store/config.ts";

const configStore = useConfigStore();
const {names} = storeToRefs(configStore);
const {sendName} = configStore;

const isProcessed = ref(false);
const name = ref<string>(names.value.name);
const patronymic = ref<string>(names.value.patronymic || "");
const phone = computed(() => names.value.phone || "");

const updateNames = async () => {
  isProcessed.value = true;
  await sendName({name: name.value, patronymic: patronymic.value});
  isProcessed.value = false;
};
</script>

<template>
  <div>
    <h2>{{ $t("settings.details") }}</h2>
    <div class="settings-block">
      <input type="text" :placeholder="$t('settings.name')" v-model="name"/>
      <input
          type="text"
          :placeholder="$t('settings.patronymic')"
          v-model="patronymic"
      />
      <input type="text" :value="phone" :placeholder="$t('settings.phone')" disabled/>
      <Button variant="primary" @click="updateNames" :disabled="isProcessed">{{
          $t("settings.save")
        }}
      </Button>
    </div>
  </div>
</template>

<style scoped lang="scss">
.settings-block {
  display: flex;
  flex-direction: column;
  gap: 24px;

  input {
    padding: 12px;
    border: solid 1px var(--color-second-background);
    border-radius: 6px;

    &:focus {
      outline: solid 1px var(--color-second-background);
    }

    &:disabled {
      background: var(--color-second-background);
      color: var(--color-text);

    }
  }
}
</style>
