<script setup lang="ts">
interface Option {
  id: number;
  name: string;
}

const { videoElement } = defineProps<{
  videoElement: HTMLVideoElement;
}>();
import { ref } from "vue";
import Select from "@/components/Select.vue";
import { watch } from "vue";

const options = [
  { id: 1, name: "1x" },
  { id: 1.5, name: "1.5x" },
  { id: 2, name: "2x" },
  { id: 10, name: "10x" },
];
const speed = ref<Option>(options[0]);

const updateSpeed = (option: Option) => {
  speed.value = option;
};
watch(speed, () => {
  videoElement.playbackRate = speed.value.id;
});
</script>
<template>
  <Select
    class="settings"
    :allowUndefined="false"
    :options="options"
    v-model:modelValue="speed"
    @update:modelValue="updateSpeed"
  />
</template>
<style scoped lang="scss">
.settings {
  position: absolute;
  top: 12px;
  right: 60px;
  width: 50px;
  text-align: center;
  background-color: var(--color-background);
  border-radius: 12px;
  opacity: 0.5;
  transition: 1s;
  z-index: 3;
  &:hover {
    opacity: 1;
  }

  @media (max-width: 480px) {
    top: 8px;
    right: 8px;
    width: 40px;
    border-radius: 8px;

    :deep(.select-box) {
      padding: 4px 6px;
      font-size: 13px;
      border-radius: 8px;
    }
  }
}
</style>
