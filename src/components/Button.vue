<script setup lang="ts">
type Variant = 'primary' | 'success' | 'error'

const props = defineProps<{
  variant: Variant,
  bordered?: boolean,
  disabled?: boolean,
  type?: 'button' | 'submit'
}>()

const emit = defineEmits<{
  (e: 'click'): void
}>()

</script>

<template>
  <button class="button" :class="{ 'button-bordered': bordered, [`button-${props.variant}`]: variant }"
          :type="props.type ?? 'submit'"
          :disabled="props.disabled"
          @click="emit('click')"
  >
    <slot></slot>
  </button>
</template>

<style scoped lang="scss">
@mixin btn($color:#298BFF) {
  background-color: $color;
  border: solid 1px $color;
  border-radius: 12px;
  font-size: 18px;
  font-weight: 400;
  letter-spacing: 1px;
  text-align: center;
  padding: 10px 24px;
  cursor: pointer;
  transition: background-color .15s ease, border-color .15s ease, box-shadow .15s ease, color .15s ease;

  &:not(.button-bordered) {
    color: #ffffff;
  }

  &:disabled {
    background-color: #F3F4FA;
    border-color: #F3F4FA;
    color: #6d7a8a;
    cursor: not-allowed;
  }

  &:focus-visible {
    outline: none;
    box-shadow: 0 0 0 3px rgba($color, .4);
  }

  &:hover:not(:disabled) {
    box-shadow: 0 0 6px 0 $color;
  }
  &:active:not(:disabled) {
    box-shadow: 0 0 6px 3px $color;
  }
}

.button {
  &-primary {
    @include btn(#298BFF);
  }

  &-error {
    @include btn(#FF3B30);
  }

  &-success {
    @include btn(#1FBC62);
  }

  &-bordered {
    background: transparent;
  }

}

@media (prefers-reduced-motion: reduce) {
  .button {
    transition: none;
  }
}
</style>
