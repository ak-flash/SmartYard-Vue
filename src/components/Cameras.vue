<script setup lang="ts">
import {ref} from "vue";
import CameraIcon from "@/assets/camera.svg?component";
import useCameras from "@/hooks/useCameras";
import {useAddressesStore} from "@/store/addresses";
import Label from "@/components/Label.vue";
import Map from "@/components/Map.vue";
import CamerasList from "@/components/CamerasList.vue";
import NotFound from "@/components/NotFound.vue";

const {houseId} = defineProps<{
  houseId?: string;
}>();

const {getAddressByHouseId} = useAddressesStore();

const invalidHouseId = houseId && getAddressByHouseId(houseId) === undefined; //проверка на наличие дома если в роутрере указан houseId
// Состояния открытости в компактном режиме
const isOpen = ref(false);

const {cameras} = useCameras({houseId});

const handleToggle = (open: boolean) => {
  isOpen.value = open;
};
</script>

<template>
  <template v-if="invalidHouseId">
    <NotFound/>
  </template>
  <template v-else-if="cameras.length > 0">
    <Label
        :icon="CameraIcon"
        :text="$t('addresses.cameras')"
        @toggle="handleToggle"
    />
    <Transition name="cameras">
      <div v-if="isOpen">
        <CamerasList :cameras="cameras"/>
        <Map :cameras="cameras"/>
      </div>
    </Transition>
  </template>
</template>

<style scoped lang="scss">
.cameras-enter-active,
.cameras-leave-active {
  transition: 0.5s ease;
}

.cameras-enter-from,
.cameras-leave-to {
  opacity: 0;
}
</style>
