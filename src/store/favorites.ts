import {defineStore} from "pinia";
import {ref, watch} from "vue";

const CAMERAS_KEY = "favorites";
const DOORS_KEY = "favorites-doors";

const loadNumbers = (key: string): number[] => {
    try {
        const parsed = JSON.parse(localStorage.getItem(key) || "[]");
        return Array.isArray(parsed) ? parsed.filter((id) => typeof id === "number") : [];
    } catch {
        return [];
    }
};

const loadStrings = (key: string): string[] => {
    try {
        const parsed = JSON.parse(localStorage.getItem(key) || "[]");
        return Array.isArray(parsed) ? parsed.filter((id) => typeof id === "string") : [];
    } catch {
        return [];
    }
};

export const doorKey = (domophoneId: number, doorId?: number) =>
    doorId ? `${domophoneId}:${doorId}` : `${domophoneId}`;

export const useFavoritesStore = defineStore("favorites", () => {
    const ids = ref<number[]>(loadNumbers(CAMERAS_KEY));
    const doorKeys = ref<string[]>(loadStrings(DOORS_KEY));

    const isFavorite = (id: number) => ids.value.includes(id);

    const toggle = (id: number) => {
        ids.value = isFavorite(id)
            ? ids.value.filter((item) => item !== id)
            : [...ids.value, id];
    };

    const isFavoriteDoor = (key: string) => doorKeys.value.includes(key);

    const toggleDoor = (key: string) => {
        doorKeys.value = isFavoriteDoor(key)
            ? doorKeys.value.filter((item) => item !== key)
            : [...doorKeys.value, key];
    };

    watch(ids, (value) => {
        localStorage.setItem(CAMERAS_KEY, JSON.stringify(value));
    }, {deep: true});

    watch(doorKeys, (value) => {
        localStorage.setItem(DOORS_KEY, JSON.stringify(value));
    }, {deep: true});

    return {
        ids,
        doorKeys,
        isFavorite,
        toggle,
        isFavoriteDoor,
        toggleDoor,
    };
});
