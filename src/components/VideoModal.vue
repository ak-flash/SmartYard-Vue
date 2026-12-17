<script setup lang="ts">
import {Player, PlayerFactory} from "@/lib/player";
import {onMounted, onUnmounted, ref, StyleValue, watch, computed} from "vue";
import ArrowIcon from "@/assets/arrowRight.svg?component";
import CloseIcon from "@/assets/close.svg?component";
import useZoom from "@/hooks/useZoom";
import {Camera, FormatedRange} from "@/types/camera";
import CustomControls from "@/components/CustomControls.vue";
import RangeSelect from "@/components/RangeSelect.vue";
import SpeedControl from "@/components/SpeedControl.vue";

const props = defineProps<{
  camera: Camera;
  cameras?: Camera[];
  initialIndex?: number;
  _player?: Player;
  styles?: StyleValue
}>();
const emit = defineEmits(["onClose"]);

const currentIndex = ref(props.initialIndex ?? 0);
const currentCamera = computed<Camera>(() =>
    props.cameras?.length ? props.cameras[currentIndex.value] : props.camera
);
const hasPrev = computed(() => !!props.cameras?.length && currentIndex.value > 0);
const hasNext = computed(() => !!props.cameras?.length && currentIndex.value < props.cameras.length - 1);

const prev = () => {
  if (hasPrev.value) currentIndex.value -= 1;
};
const next = () => {
  if (hasNext.value) currentIndex.value += 1;
};

// реактивные переменные
const player = ref<Player>();
const isOpenInfo = ref(false);
const previewElement = ref<HTMLVideoElement>();
const videoElement = ref<HTMLVideoElement | null>(null);
const videoContainer = ref<HTMLDivElement | null>(null);

const currentRange = ref<FormatedRange>();
const containerStyles = ref<StyleValue>();
const isLoading = ref(true);
const isFullscreen = ref(false);

const {onDrag, videoStyles} = useZoom(videoElement)

const resize = () => {
  if (isFullscreen.value) return;
  containerStyles.value = player.value?.getSize();
};

const onFullscreenChange = () => {
  isFullscreen.value = !!videoContainer.value && document.fullscreenElement === videoContainer.value;
  if (isFullscreen.value) {
    containerStyles.value = undefined;
  } else {
    resize();
  }
};

const toggleFullscreen = async () => {
  if (!videoContainer.value) return;
  try {
    if (document.fullscreenElement === videoContainer.value) {
      await document.exitFullscreen();
    } else {
      await videoContainer.value.requestFullscreen();
    }
  } catch (error: any) {
    console.warn(error.message);
  }
};

const onCanPlay = () => {
  player.value?.calculateAspectRatio();
  resize();
  isLoading.value = false;
};

const playPause = () => {
  if (!onDrag.value) videoElement.value?.paused ? player.value?.play() : player.value?.pause();
}

watch(currentRange, () => {
  isLoading.value = true;
  player.value?.generateStream(
      currentRange.value?.from,
      currentRange.value?.duration
  );
  player.value?.initializeVideoStream()
  isOpenInfo.value = false
});

const createPlayer = (cam: Camera) => {
  if (!videoElement.value)
    return
  const _camera = {...cam}
  if (!_camera.serverType)
    _camera['serverType'] = 'flussonic'
  player.value = PlayerFactory.createPlayer({
    camera: _camera,
    videoElement: videoElement.value,
    previewElement: previewElement.value,
    autoplay: true,
  });
  resize();
}

const onKeydown = (event: KeyboardEvent) => {
  if (event.key === "ArrowLeft") prev();
  if (event.key === "ArrowRight") next();
}

watch(currentIndex, () => {
  isLoading.value = true;
  player.value?.onDestroy();
  player.value = undefined;
  currentRange.value = undefined;
  createPlayer(currentCamera.value);
});

onMounted(() => {
  document.body.classList.add("scroll-block");

  if (videoElement.value) {
    createPlayer(currentCamera.value);
    window.addEventListener("resize", resize);
    window.addEventListener("keydown", onKeydown);
  }
  document.addEventListener("fullscreenchange", onFullscreenChange);

});
onUnmounted(() => {
  player.value?.onDestroy();
  document.body.classList.remove("scroll-block");
  window.removeEventListener("resize", resize);
  window.removeEventListener("keydown", onKeydown);
  document.removeEventListener("fullscreenchange", onFullscreenChange);
  if (document.fullscreenElement)
    document.exitFullscreen().catch(() => {});
});
</script>
<template>
  <div class="video-wrap" v-on:mousedown="emit('onClose')">
    <div
        ref="videoContainer"
        class="video-container"
        :style="containerStyles"
        @mousedown.stop
    >
      <video ref="previewElement" class="video-preview"/>

      <video
          ref="videoElement"
          class="video-element"
          :style="videoStyles"
          v-on:canplay="onCanPlay"
          @click="playPause"
      />
      <div v-if="isLoading" class="video-loader">
        <span class="video-loader__spinner"/>
      </div>
      <button
          v-if="hasPrev"
          class="video-nav video-nav--prev"
          :title="$t('favorites.prev')"
          @mousedown.stop
          @click="prev"
      >
        <ArrowIcon class="video-nav__icon video-nav__icon--prev"/>
      </button>
      <button
          v-if="hasNext"
          class="video-nav video-nav--next"
          :title="$t('favorites.next')"
          @mousedown.stop
          @click="next"
      >
        <ArrowIcon class="video-nav__icon"/>
      </button>
      <button
          class="video-close"
          :title="$t('favorites.close')"
          @mousedown.stop
          @click="emit('onClose')"
      >
        <CloseIcon/>
      </button>
      <CustomControls
          v-if="videoElement && currentRange"
          :player="player"
          :videoElement="videoElement"
          :range="currentRange"
          :camera="currentCamera"
          @pause="playPause"
      />
      <SpeedControl v-if="videoElement" :videoElement="videoElement"/>
      <button
          class="archive-toggle"
          :class="{ open: isOpenInfo }"
          :title="currentCamera.name"
          @click="isOpenInfo = !isOpenInfo"
      >
        <ArrowIcon/>
        <span>архив</span>
      </button>
      <div class="info" :class="{ open: isOpenInfo }">
        <button class="toggle-info" @click="isOpenInfo = !isOpenInfo">
          <ArrowIcon/>
        </button>
        <div class="info__label">{{ currentCamera.name }}</div>
        <RangeSelect :camera="currentCamera" v-model:modelValue="currentRange"/>
      </div>
      <div class="video-index">
        <span class="video-index__number">{{ currentIndex + 1 }}</span>
        <span v-if="currentCamera.name" class="video-index__name">{{ currentCamera.name }}</span>
      </div>
      <button
          class="video-fullscreen"
          :title="isFullscreen ? 'Выйти из полноэкранного режима' : 'Полноэкранный режим'"
          @mousedown.stop
          @click.stop="toggleFullscreen"
      >
        <svg v-if="!isFullscreen" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/>
        </svg>
        <svg v-else viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3"/>
        </svg>
      </button>
    </div>
  </div>
</template>
<style scoped lang="scss">
.video {
  &-wrap {
    position: fixed;
    top: 0;
    bottom: 0;
    left: 0;
    right: 0;
    z-index: 200;
    background-color: transparentize($color: #000000, $amount: 0.7);
    display: flex;
    align-items: center;
    justify-content: center;
  }

  &-container {
    position: absolute;
    background-color: var(--color-background);
    overflow: hidden;
    border-radius: 24px;
    // display: flex;
    // align-items: center;
    // justify-content: center;
  }

  &-element {
    position: relative;
    // z-index: 2;
    display: block;
    width: 100%;
    height: 100%;
    object-fit: contain;
  }

  &-preview {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    z-index: 0;
  }
}

.video-container:fullscreen {
  width: 100% !important;
  height: 100% !important;
  border-radius: 0;
  background-color: #000000;
}

.video-container :deep(.custom-controls) {
  padding-right: 64px;
}

.video-loader {
  position: absolute;
  inset: 0;
  z-index: 6;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;

  &__spinner {
    width: 40px;
    height: 40px;
    border: 3px solid rgba(255, 255, 255, 0.3);
    border-top-color: #ffffff;
    border-radius: 50%;
    animation: video-loader-spin 0.8s linear infinite;
  }
}

@keyframes video-loader-spin {
  to {
    transform: rotate(360deg);
  }
}

.video-index {
  position: absolute;
  top: 12px;
  left: 12px;
  z-index: 20;
  min-width: 40px;
  max-width: calc(100% - 80px);
  padding: 8px 12px;
  display: flex;
  align-items: center;
  gap: 12px;
  border-radius: 8px;
  background: rgba(0, 0, 0, 0.75);
  color: #ffffff;
  font-size: 20px;
  pointer-events: none;

  &__number {
    flex: none;
  }

  &__name {
    font-size: 15px;
    line-height: 1.3;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
}

.video-close {
  position: absolute;
  top: 12px;
  right: 12px;
  z-index: 20;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  padding: 0;
  border: 0;
  border-radius: 8px;
  cursor: pointer;
  background: rgba(0, 0, 0, 0.45);
  transition: background 0.2s;

  :deep(svg) {
    display: block;
    width: 12px;
    height: 12px;
  }

  :deep(path) {
    fill: #ffffff;
  }

  &:hover {
    background: rgba(0, 0, 0, 0.7);
  }
}

.video-fullscreen {
  position: absolute;
  bottom: 12px;
  right: 12px;
  z-index: 20;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  padding: 0;
  border: 0;
  border-radius: 8px;
  cursor: pointer;
  background: rgba(0, 0, 0, 0.45);
  transition: background 0.2s;

  svg {
    display: block;
  }

  &:hover {
    background: rgba(0, 0, 0, 0.7);
  }
}

.video-nav {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  z-index: 15;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  padding: 0;
  border: 0;
  border-radius: 8px;
  cursor: pointer;
  background: rgba(0, 0, 0, 0.45);
  transition: background 0.2s;

  :deep(svg) {
    display: block;
    width: 8px;
    height: 13px;
  }

  :deep(path) {
    fill: #ffffff;
  }

  &:hover {
    background: rgba(0, 0, 0, 0.7);
  }

  &--prev {
    left: 12px;
  }

  &--next {
    right: 12px;
  }

  :deep(.video-nav__icon--prev) {
    transform: scaleX(-1);
  }
}

.archive-toggle {
  display: none;
}

.toggle-info {
  background-color: var(--color-background);
  border: 0;
  box-shadow: none;
  padding: 12px;
  border-radius: 6px 0 0 6px;
  position: absolute;
  right: 100%;
  top: 25%;
  cursor: pointer;

  svg {
    transition: 0.5s ease-out;
    transform: rotateY(180deg);
  }
}

.info {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  width: min-content;
  padding: 12px;
  background-color: var(--color-background);
  transform: translateX(100%);
  transition: 0.5s;
  z-index: 10;

  &.open {
    transform: translateX(0);

    .toggle-info {
      svg {
        transform: rotateY(0);
      }
    }
  }

  &:not(.open) {
    &:hover {
      transform: translate(calc(100% - 12px));
    }
  }

  &__label {
    font-size: 20px;
    margin-bottom: 12px;
  }
}

@media (max-width: 480px) {
  .video-container {
    border-radius: 12px;
  }

  .video-index {
    top: 8px;
    left: 8px;
    min-width: 28px;
    height: 28px;
    padding: 0 8px;
    gap: 8px;
    font-size: 14px;

    &__name {
      font-size: 12px;
    }
  }

  .video-close {
    display: none;
  }

  .video-fullscreen {
    bottom: 8px;
    right: 8px;
    width: 32px;
    height: 32px;

    svg {
      width: 14px;
      height: 14px;
    }
  }

  .video-container :deep(.custom-controls) {
    padding-right: 52px;
  }

  .video-nav {
    width: 32px;
    height: 32px;

    &--prev {
      left: 8px;
    }

    &--next {
      right: 8px;
    }
  }

  .toggle-info {
    padding: 8px;
    display: none;
  }

  .archive-toggle {
    display: flex;
    position: absolute;
    left: 8px;
    bottom: 8px;
    z-index: 20;
    align-items: center;
    gap: 4px;
    padding: 6px 10px;
    border: 0;
    border-radius: 8px;
    background: rgba(0, 0, 0, 0.45);
    color: #ffffff;
    font-size: 13px;
    cursor: pointer;

    :deep(svg) {
      display: block;
      width: 6px;
      height: 10px;
    }

    :deep(path) {
      fill: #ffffff;
    }

    &.open {
      background: rgba(41, 139, 255, 0.85);
    }
  }

  .info {
    max-height: 100%;
    overflow-y: auto;
    padding: 8px;

    &__label {
      font-size: 16px;
      margin-bottom: 8px;
    }
  }
}
</style>
