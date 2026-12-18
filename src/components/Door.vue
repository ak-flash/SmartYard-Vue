<script setup lang="ts">
import { FunctionalComponent, computed, ref } from "vue";
import openDoor from "@/lib/openDoor";
import barrierIcon from "@/assets/barrier.svg?component";
import entranceIcon from "@/assets/entrance.svg?component";
import gateIcon from "@/assets/gate.svg?component";
import { Domophone } from "@/types/domophone";
import { doorKey, useFavoritesStore } from "@/store/favorites";

const props = defineProps<{ data: Domophone }>();

const favorites = useFavoritesStore();
const key = computed(() => doorKey(props.data.domophoneId, props.data.doorId));

const iconMap: Record<Domophone["icon"], FunctionalComponent> = {
  entrance: entranceIcon,
  wicket: gateIcon,
  gate: gateIcon,
  barrier: barrierIcon,
};

const Icon = computed(() => iconMap[props.data.icon]);

const isOpening = ref(false);

const handlerOpen = async () => {
  if (isOpening.value) return;
  isOpening.value = true;
  try {
    await openDoor(props.data.domophoneId, props.data.doorId);
  } catch (error) {
    console.warn(error);
  } finally {
    isOpening.value = false;
  }
};
</script>

<template>
  <div class="door">
    <button
        class="door__favorite"
        :class="{ 'is-favorite': favorites.isFavoriteDoor(key) }"
        :title="favorites.isFavoriteDoor(key) ? $t('favorites.remove') : $t('favorites.toggle')"
        @click="favorites.toggleDoor(key)"
    >
      <svg viewBox="0 0 24 24" width="20" height="20">
        <path d="M12 2.5l2.9 5.9 6.5.95-4.7 4.58 1.11 6.47L12 17.9l-5.81 3.05L7.3 14.5 2.6 9.92l6.5-.95z"/>
      </svg>
    </button>
    <div class="door__icon">
      <Icon class="icon" />
    </div>
    <div class="door__label">{{ props.data.name }}</div>
    <button class="door__open" :disabled="isOpening" @click="handlerOpen">
      {{ isOpening ? $t("addresses.opening") : $t("addresses.open") }}
    </button>
  </div>
</template>

<style scoped lang="scss">
.door {
  position: relative;
  display: grid;
  grid-template-areas: "icon label" "button button";
  grid-template-columns: auto 1fr;
  grid-template-rows: 1fr auto;
  row-gap: 24px;
  column-gap: 12px;
  border: solid 1px #f0f0f1;
  border-radius: 12px;
  padding: 24px;

  @media (max-width: 480px) {
    padding: 12px;
    row-gap: 12px;
  }

  &__icon {
    grid-area: icon;
  }

  &__label {
    grid-area: label;
    font-size: 18px;
    text-align: left;

    @media (max-width: 480px) {
      font-size: 15px;
    }
  }

  &__open {
    grid-area: button;
    width: 100%;
    font-size: 15px;
    color: #298bff;
    background-color: transparent;
    border: 1px solid #298bff;
    border-radius: 8px;
    padding: 8px;
    margin-left: auto;
    transition: 0.3s;
    cursor: pointer;

    &:disabled {
      cursor: wait;
      opacity: 0.7;
    }

    @media (hover: hover) {
      &:hover:not(:disabled) {
        background-color: #298bff;
        color: #ffffff;
      }
    }
  }
}

.icon {
  fill: var(--color-text);
  width: 26px;
  height: 26px;
  display: block;
}

.door__favorite {
  position: absolute;
  top: 8px;
  right: 8px;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  cursor: pointer;
  background: transparent;
  transition: background 0.2s;

  svg {
    fill: transparent;
    stroke: var(--color-text);
    stroke-width: 2;
    transition: fill 0.2s, stroke 0.2s;
  }

  &.is-favorite svg {
    fill: #ffd400;
    stroke: #ffd400;
  }
}

.door:hover .door__favorite {
  background: var(--color-second-background, #f0f0f1);
}
</style>
