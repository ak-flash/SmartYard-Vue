<script setup lang="ts">
import {Camera} from "@/types/camera.ts";
import Video from "@/components/VideoCard.vue";

const {cameras, navigable, showNames} = defineProps<{
  cameras: Camera[];
  navigable?: boolean;
  showNames?: boolean;
}>()
</script>
<template>
  <div class="cameras__list">
    <Video
        v-for="camera in cameras"
        :key="camera.id"
        :camera="camera"
        :index="cameras.indexOf(camera) + 1"
        :cameras="cameras"
        :navigable="navigable"
        :show-name="showNames"
    />
  </div>
</template>

<style lang="scss" scoped>
.cameras {
  &__list {
    padding: 24px;
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 12px;

    @media (max-width: 1024px) {
      grid-template-columns: repeat(2, 1fr);
    }

    @media (max-width: 480px) {
      grid-template-columns: 1fr;
    }
  }
}
</style>