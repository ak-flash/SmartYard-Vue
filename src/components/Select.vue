<script setup lang="ts" generic="T extends OptionProps">
import { onClickOutside } from "@vueuse/core";
import { computed, nextTick, ref } from "vue";

export type OptionProps = {
  id: string | number;
  name: string;
};

const props = defineProps<{
  options: T[];
  allowUndefined?: boolean;
  undefinedText?: string;
  searchable?: boolean;
  id?: string;
  ariaLabel?: string;
  placeholder?: string;
}>();

const model = defineModel<T>();
const dropdown = ref<HTMLElement | null>(null);
const dropdownOpen = ref(false);
const searchInput = ref<HTMLInputElement | null>(null);
const searchQuery = ref("");
onClickOutside(dropdown, () => closeDropdown());

const filteredOptions = computed(() => {
  const query = searchQuery.value.trim().toLowerCase();
  if (!props.searchable || !query) return props.options;
  return props.options.filter((option) =>
    option.name.toLowerCase().includes(query)
  );
});

const closeDropdown = () => {
  dropdownOpen.value = false;
  searchQuery.value = "";
};

// На Android v-model ждёт compositionend (предиктивный ввод),
// поэтому читаем значение сразу из события input
const onSearchInput = (event: Event) => {
  searchQuery.value = (event.target as HTMLInputElement).value;
};

const toggleDropdown = async () => {
  dropdownOpen.value = !dropdownOpen.value;
  if (dropdownOpen.value && props.searchable) {
    await nextTick();
    searchInput.value?.focus();
  }
};

const selectOption = (option?: T) => {
  model.value = option;
  closeDropdown();
};
</script>

<template>
  <div class="warp">
    <div
      @click="toggleDropdown"
      class="select-box"
      :class="{ open: dropdownOpen }"
      :id="id"
      role="button"
      tabindex="0"
      aria-haspopup="listbox"
      :aria-expanded="dropdownOpen"
      :aria-label="ariaLabel"
      @keydown.enter.prevent="toggleDropdown"
      @keydown.space.prevent="toggleDropdown"
      @keydown.esc="closeDropdown"
    >
      <span :class="{ placeholder: !model && placeholder }">{{ model ? model.name : placeholder || `${$t("select.all")} ${undefinedText || ""}` }}</span>
    </div>
    <Transition name="dropdown">
      <div
        v-if="dropdownOpen"
        class="dropdown"
        :class="{ searchable }"
        ref="dropdown"
        role="listbox"
      >
        <input
          v-if="searchable"
          ref="searchInput"
          :value="searchQuery"
          @input="onSearchInput"
          type="search"
          enterkeyhint="search"
          class="search"
          :placeholder="$t('select.search')"
        />
        <div v-if="allowUndefined" @click="selectOption()">
          <input type="radio" :id="'dropdown-option'" :value="null" />
          <label :for="'dropdown-option'"
            >{{ $t("select.all") }} {{ undefinedText }}</label
          >
        </div>
        <div
          v-for="(option, index) in filteredOptions"
          :key="index"
          @click="selectOption(option)"
        >
          <input
            type="radio"
            :id="'dropdown-option-' + index"
            :value="option"
            v-model="model"
          />
          <label
            :for="'dropdown-option-' + index"
            :class="{ active: model?.id === option.id }"
            >{{ option.name }}</label
          >
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped lang="scss">
@use "@/style/variables" as *;
.warp {
  position: relative;
  min-width: min-content;
  flex: 1;
}
.select-box {
  border: 1px solid #f0f0f1;
  border-radius: 12px;
  padding: 12px;
  cursor: pointer;
  transition: border-color 0.15s ease, border-radius 0.15s ease, box-shadow 0.15s ease;
  margin: 0;
  /* width: max-content; */

  &:focus-visible {
    outline: none;
    border-color: #298bff;
    box-shadow: 0 0 0 3px rgba(41, 139, 255, 0.3);
  }

  &.open {
    border-color: #298bff;
    border-radius: 12px 12px 0 0;
    border-bottom-color: #f0f0f1;
  }

  .placeholder {
    opacity: 0.5;
  }
}

.dropdown {
  transition: border-color 0.15s ease;
  position: absolute;
  top: 100%;
  z-index: 10;
  background-color: var(--color-background);
  border: 1px solid #298bff;
  border-radius: 0 0 12px 12px;
  border-top-color: $lightGray;
  margin: 0;
  width: 100%;
  overflow: hidden;
  &.searchable {
    max-height: 320px;
    overflow-y: auto;
  }
  .search {
    display: block;
    position: sticky;
    top: 0;
    z-index: 1;
    width: 100%;
    box-sizing: border-box;
    margin: 0;
    border: none;
    border-bottom: 1px solid $lightGray;
    padding: 12px;
    outline: none;
    font: inherit;
    color: inherit;
    background-color: var(--color-background);
  }
  input {
    display: none;
  }
  label {
    display: block;
    padding: 12px;
    transition: background-color 0.15s ease, color 0.15s ease;
    &.active {
      background-color: var(--color-accent);
      color: var(--color-text);
    }
    &:hover {
      background-color: #298bff;
      color: #ffffff;
    }
  }
}

.dropdown-enter-active,
.dropdown-leave-active {
  transition: opacity 0.15s ease;
}

.dropdown-enter-from,
.dropdown-leave-to {
  opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
  .select-box,
  .dropdown,
  .dropdown label {
    transition: none;
  }

  .dropdown-enter-active,
  .dropdown-leave-active {
    transition: none;
  }
}
</style>
