import {defineStore} from "pinia";
import {computed, getCurrentInstance, onMounted, ref} from "vue";
import {isProviderSelectionEnabled, PROVIDERS_URL, SERVER_URL} from "@/lib/const";

// Провайдер — сервер, к API которого подключается приложение
export interface Provider {
    id: string;
    name: string;
    baseUrl: string;
}

const LOCAL_STORAGE_PROVIDER_KEY = "provider";

// Чтение выбранного провайдера из локального хранилища
const getStoredProvider = (): Provider | null => {
    const stored = localStorage.getItem(LOCAL_STORAGE_PROVIDER_KEY);
    if (!stored)
        return null;
    try {
        return JSON.parse(stored) as Provider;
    } catch {
        return null;
    }
};

export const useProvidersStore = defineStore("providers", () => {
    const providers = ref<Provider[]>([]);
    const selectedProvider = ref<Provider | null>(getStoredProvider());
    const isLoaded = ref(false);
    const error = ref<string | null>(null);

    // Сервер для запросов: из окружения либо выбранный провайдер
    const baseUrl = computed<string | undefined>(() =>
        isProviderSelectionEnabled ? selectedProvider.value?.baseUrl : SERVER_URL
    );

    // Сохранение выбранного провайдера
    const selectProvider = (provider: Provider | null) => {
        selectedProvider.value = provider;
        if (provider) {
            localStorage.setItem(LOCAL_STORAGE_PROVIDER_KEY, JSON.stringify(provider));
        } else {
            localStorage.removeItem(LOCAL_STORAGE_PROVIDER_KEY);
        }
    };

    // Загрузка списка провайдеров
    const load = async () => {
        try {
            const response = await fetch(PROVIDERS_URL);
            const body = await response.json();
            providers.value = body.data ?? [];
        } catch (e: any) {
            error.value = e?.message ?? "Failed to load providers";
        } finally {
            isLoaded.value = true;
        }
    };

    // Загрузка списка провайдеров (выполняется один раз)
    let initPromise: Promise<void> | null = null;
    const init = () => {
        if (!isProviderSelectionEnabled)
            return Promise.resolve();
        if (!initPromise) {
            initPromise = load();
        }
        return initPromise;
    };

    if (getCurrentInstance()) {
        onMounted(init);
    }

    return {
        providers,
        selectedProvider,
        isLoaded,
        error,
        baseUrl,
        load,
        init,
        selectProvider,
    };
});
