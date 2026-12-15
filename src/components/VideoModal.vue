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
const styles = ref<StyleValue>();

const {onDrag, videoStyles} = useZoom(videoElement)

const resize = () => {
  styles.value = player.value?.getSize();
};

const onCanPlay = () => {
  player.value?.calculateAspectRatio();
  resize();
};

const playPause = () => {
  if (!onDrag.value) videoElement.value?.paused ? player.value?.play() : player.value?.pause();
}

watch(currentRange, () => {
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
}

const onKeydown = (event: KeyboardEvent) => {
  if (event.key === "ArrowLeft") prev();
  if (event.key === "ArrowRight") next();
}

watch(currentIndex, () => {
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

});
onUnmounted(() => {
  player.value?.onDestroy();
  document.body.classList.remove("scroll-block");
  window.removeEventListener("resize", resize);
  window.removeEventListener("keydown", onKeydown);
});
</script>
<template>
  <div class="video-wrap" v-on:mousedown="emit('onClose')">
    <div
        ref="videoContainer"
        class="video-container"
        :style="styles"
        @mousedown.stop
    >
      <video ref="previewElement" class="video-preview" v-on:canplay="onCanPlay"/>

      <video
          ref="videoElement"
          class="video-element"
          :style="videoStyles"
          v-on:canplay="onCanPlay"
          @click="playPause"
      />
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
      <div class="info" :class="{ open: isOpenInfo }">
        <button class="toggle-info" @click="isOpenInfo = !isOpenInfo">
          <ArrowIcon/>
        </button>
        <div class="info__label">{{ currentCamera.name }}</div>
        <RangeSelect :camera="currentCamera" v-model:modelValue="currentRange"/>
      </div>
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
    transition: 0.3s;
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
</style>
