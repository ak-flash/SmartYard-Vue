<script setup lang="ts">
import VueDatePicker from "@vuepic/vue-datepicker";
import "@vuepic/vue-datepicker/dist/main.css";
import dayjs from "dayjs";
import {computed, ref} from "vue";
import useLocale from "@/hooks/useLocale";
import useRanges from "@/hooks/useRanges";
import {useConfigStore} from "@/store/config.ts";
import {Camera, FormatedRange, Range} from "@/types/camera";

const { camera } = defineProps<{
  camera: Camera;
}>();
const model = defineModel<FormatedRange>();

const { locale, localizedDayjs } = useLocale();
const { getTheme } = useConfigStore();
const theme = getTheme();
const { streams } = useRanges(camera);
const ranges = computed(() =>
  streams.value.flatMap((stream) =>
    stream.ranges.flatMap((range) => splitRangeIntoParts(range, stream.stream))
  )
);

function splitRangeIntoParts(range: Range, stream: string): FormatedRange[] {
  const parts: FormatedRange[] = [];
  const maxDuration = 3 * 60 * 60; // 3 часа в секундах

  let remainingDuration = range.duration;
  let currentFrom = range.from;

  while (remainingDuration > 0) {
    const partDuration = Math.min(remainingDuration, maxDuration);
    parts.push({
      from: currentFrom,
      duration: partDuration,
      date: timestampToDate(currentFrom),
      streamUrl: stream,
    });

    currentFrom += partDuration;
    remainingDuration -= partDuration;
  }

  return parts;
}

function timestampToDate(timestamp: number) {
   // Умножаем на 1000, так как Unix timestamp в секундах
  return new Date(timestamp * 1000);
}

// Получение массива дат из массива данных
const datesArray = computed(() =>
  ranges.value.map((range) => timestampToDate(range.from))
);
const date = ref();
</script>
<template>
  <VueDatePicker
    v-model="date"
    inline
    :locale="locale"
    :allowedDates="datesArray"
    :enableTimePicker="false"
    autoApply
    :dark="theme === 'dark'"
  />
  <ul class="list">
    <li
      v-for="range in ranges.filter(
        (range) => date && dayjs(range.date).isSame(date, 'day')
      )"
      class="range"
      :class="{ active: model?.from === range.from }"
      @click="model = range"
    >
      {{ localizedDayjs(range.from * 1000).format("HH:mm") }} -
      {{
        localizedDayjs(range.from * 1000)
          .add(range.duration, "second")
          .format("HH:mm")
      }}
    </li>
  </ul>
</template>
<style scoped lang="scss">
:deep(.dp__menu) {
  @media (max-width: 480px) {
    --dp-menu-min-width: 168px;
    --dp-cell-height: 22px;
    --dp-cell-size: 22px;
    --dp-common-padding: 4px;
    --dp-button-height: 24px;
    font-size: 12px;
  }
}

:deep(.dp__cell_inner) {
  @media (max-width: 480px) {
    height: 22px;
    min-width: 22px;
    width: 22px;
    padding: 0;
    font-size: 12px;
  }
}

:deep(.dp__calendar_header_item) {
  @media (max-width: 480px) {
    height: 22px;
    width: 22px;
    font-size: 11px;
  }
}

:deep(.dp__month_year_select),
:deep(.dp__action_button),
:deep(.dp__inner_nav),
:deep(.dp__nav_month_year) {
  @media (max-width: 480px) {
    padding: 2px 4px;
    font-size: 12px;
    min-height: 22px;
  }
}

.list {
  list-style: none;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;

  @media (max-width: 480px) {
    gap: 9px;
    margin: 0;
    padding: 0;
  }
}
.range {
  border: solid 1px #f0f0f1;
  padding: 6px;
  cursor: pointer;
  &.active {
    background-color: #298bff;
    color: #ffffff;
  }
}
</style>
