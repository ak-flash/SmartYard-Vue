<script setup lang="ts">
import { defineEmits, defineProps } from 'vue';
import { vMaska } from 'maska/vue';

const props = defineProps<{
  modelValue: string,
  mask: string,
  id?: string,
  disabled?: boolean,
  ariaLabel?: string,
}>();
const emit = defineEmits<{ (e: 'update:modelValue', value: string): void }>();


const onInput = (event: Event) => {
  const input = event.target as HTMLInputElement;
  const unmaskedValue = input.value.replace(/\D/g, '');
  emit('update:modelValue', unmaskedValue);
};
</script>

<template>
  <input
    :id="props.id"
    :value="props.modelValue"
    v-maska="mask"
    type="tel"
    inputmode="tel"
    autocomplete="tel"
    :disabled="props.disabled"
    :aria-label="props.ariaLabel"
    @input="onInput"
    :placeholder="mask"
    class="phone-input"
  />
</template>

<style scoped lang="scss">
.phone-input {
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

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
}

@media (prefers-reduced-motion: reduce) {
  .phone-input {
    transition: none;
  }
}
</style>
