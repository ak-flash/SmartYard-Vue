<script setup lang="ts">
import {onUnmounted, ref, StyleValue, watch} from "vue";
import {useConfigStore} from "@/store/config";
import {Camera} from "@/types/camera";
import VideoModal from "@/components/VideoModal.vue";
import {Player, PlayerFactory} from "@/lib/player";
import {useElementVisibility} from "@vueuse/core";
import {useFavoritesStore} from "@/store/favorites";

const {camera, index, showName} = defineProps<{
  camera: Camera;
  index?: number;
  cameras?: Camera[];
  navigable?: boolean;
  showName?: boolean;
}>();
const {config} = useConfigStore();
const favorites = useFavoritesStore();
const player = ref<Player>();
const previewContainer = ref<HTMLVideoElement>();
const previewElement = ref<HTMLVideoElement>();
const videoElement = ref<HTMLVideoElement>();
const isOpen = ref(false);
const isError = ref(false)
const styles = ref<StyleValue>();
const targetIsVisible = useElementVisibility(previewContainer);
const timer = ref<NodeJS.Timeout>()

const openHandler = () => {
  if (previewContainer.value && previewElement.value) {
    const rect = previewContainer.value.getBoundingClientRect();
    styles.value = {
      top: `${rect?.top}px`,
      left: `${rect?.left}px`,
      width: `${rect?.width}px`,
      height: `${rect?.height}px`,
    };
    isOpen.value = true;
  }
}

const closeHandler = () => (isOpen.value = false);

const errorHandler = () => (isError.value = true)

const mount = () => {
  if (!videoElement.value)
    return
  try {
    const _camera = {...camera}
    if (!_camera.serverType)
      _camera['serverType'] = 'flussonic'
    player.value = PlayerFactory.createPlayer({
      camera: _camera,
      videoElement: videoElement.value,
      previewElement: previewElement.value,
      autoplay: config.watchmanMode,
    });
  } catch (error: any) {
    console.warn(error.message);
  }
}

const dismount = () => {
  player.value?.onDestroy()
  player.value = undefined;
}

watch(targetIsVisible, () => {
  if (targetIsVisible.value) {
    if (timer.value)
      clearTimeout(timer.value)
    if (player.value && config.watchmanMode)
      player.value?.play()
    else
      mount()
  } else if (player.value && videoElement.value?.played) {
    player.value?.pause()
    timer.value = setTimeout(dismount, 20000);
  }
})

onUnmounted(dismount)
</script>

<template>
  <div
      v-if="camera.url"
      ref="previewContainer"
      class="video"
      :id="`camera-${camera.id}`"
  >
    <video
        autoplay
        ref="previewElement"
        :class="`video__preview ${isError ? 'video__error':''}`"
        v-on:click="openHandler"
        v-on:error="errorHandler"
    />
    <video
        muted
        ref="videoElement"
        class="video__player"
        v-on:click="openHandler"
        v-on:error="errorHandler"

    />
    <div v-if="index && !showName" class="number">{{ index }}</div>

    <button
        class="video__favorite"
        :class="{ 'is-favorite': favorites.isFavorite(camera.id) }"
        :title="favorites.isFavorite(camera.id) ? $t('favorites.remove') : $t('favorites.toggle')"
        @click.stop="favorites.toggle(camera.id)"
    >
      <svg viewBox="0 0 24 24" width="20" height="20">
        <path d="M12 2.5l2.9 5.9 6.5.95-4.7 4.58 1.11 6.47L12 17.9l-5.81 3.05L7.3 14.5 2.6 9.92l6.5-.95z"/>
      </svg>
    </button>

    <div v-if="showName && camera.name" class="video__name" :title="camera.name">{{ camera.name }}</div>

    <VideoModal
        v-if="isOpen"
        :camera="camera"
        :cameras="navigable ? cameras : undefined"
        :initial-index="index ? index - 1 : 0"
        @on-close="closeHandler"
        :styles="styles"
    />
  </div>
</template>

<style scoped lang="scss">
.video {
  border-radius: 12px;
  overflow: hidden;
  transition: all 0.5s;
  background-color: #6d7a8a;
  position: relative;

  &__preview {
    width: 100%;
    height: 100%;

    object-fit: cover;
    position: relative;
  }

  &__player {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    z-index: 0;

    &.active {
      z-index: 2;
    }
  }

  &__error {
    background: black;
  }
}

.number {
  position: absolute;
  top: 6px;
  left: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #298bff;
  color: #ffffff;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  z-index: 3;
}

.video__favorite {
  position: absolute;
  top: 6px;
  right: 6px;
  z-index: 4;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  cursor: pointer;
  background: rgba(0, 0, 0, 0.45);
  transition: background 0.2s;

  svg {
    fill: transparent;
    stroke: #ffffff;
    stroke-width: 2;
    transition: fill 0.2s, stroke 0.2s;
  }

  &:hover {
    background: rgba(0, 0, 0, 0.65);
  }

  &.is-favorite svg {
    fill: #ffd400;
    stroke: #ffd400;
  }
}

.video__name {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 3;
  padding: 4px 8px;
  font-size: 12px;
  line-height: 1.3;
  color: #ffffff;
  background: rgba(0, 0, 0, 0.55);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
