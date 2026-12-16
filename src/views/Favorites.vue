<script setup lang="ts">
import {computed, onMounted, ref} from "vue";
import useApi from "@/hooks/useApi";
import {Camera} from "@/types/camera";
import {Domophone} from "@/types/domophone";
import {doorKey, useFavoritesStore} from "@/store/favorites";
import {useAddressesStore} from "@/store/addresses";
import CamerasList from "@/components/CamerasList.vue";
import Door from "@/components/Door.vue";
import {useConfigStore} from "@/store/config";

const {get} = useApi();
const favorites = useFavoritesStore();
const addressesStore = useAddressesStore();
const configStore = useConfigStore();
const allCameras = ref<Camera[]>([]);

const mobileColumns = computed(() => {
  const count = Number(configStore.config?.columnsCount);
  return count >= 1 && count <= 4 ? count : 1;
});

onMounted(() => {
  addressesStore.load();
  get<Camera[]>("cctv/all", {}).then((r) => (allCameras.value = r || []));
});

const cameras = computed<Camera[]>(() =>
    favorites.ids
        .map((id) => allCameras.value.find((camera) => camera.id === id))
        .filter((camera): camera is Camera => !!camera)
);

const doors = computed<Domophone[]>(() => {
  const map = new Map<string, Domophone>();
  for (const building of addressesStore.addresses)
    for (const door of building.doors || [])
      map.set(doorKey(door.domophoneId, door.doorId), door);
  return favorites.doorKeys
      .map((key) => map.get(key))
      .filter((door): door is Domophone => !!door);
});

const isEmpty = computed(() => !cameras.value.length && !doors.value.length);
</script>

<template>
  <div v-if="isEmpty" class="favorites__empty">{{ $t("favorites.empty") }}</div>
  <template v-else>
    <template v-if="doors.length">
      <div class="favorites__title">{{ $t("favorites.doors") }}</div>
      <div class="favorites__doors">
        <Door v-for="door in doors" :key="doorKey(door.domophoneId, door.doorId)" :data="door"/>
      </div>
    </template>
    <template v-if="cameras.length">
      <div class="favorites__title">{{ $t("favorites.cameras") }}</div>
      <div class="favorites__cameras">
        <CamerasList :cameras="cameras" navigable show-names/>
      </div>
    </template>
  </template>
</template>

<style scoped lang="scss">
@use "@/style/variables" as *;

.favorites__empty {
  padding: 48px 24px;
  text-align: center;
  font-size: 20px;
  opacity: 0.7;

  @media (max-width: 480px) {
    padding: 24px 12px;
    font-size: 16px;
  }
}

.favorites__title {
  font-size: 20px;
  padding: 16px 0 8px;

  @media (max-width: 480px) {
    font-size: 16px;
    padding: 8px 0 4px;
  }
}

.favorites__doors {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: $size;
  padding: 16px 0 $size * 2;

  @media (max-width: 1024px) {
    grid-template-columns: repeat(2, 1fr);
  }

  @media (max-width: 480px) {
    grid-template-columns: repeat(v-bind(mobileColumns), 1fr);
    padding: 8px 8px $size;
  }
}

.favorites__cameras {
  @media (max-width: 480px) {
    padding: 0 8px;
  }
}

.favorites__cameras :deep(.cameras__list) {
  padding-left: 0;
  padding-right: 0;
}
</style>
