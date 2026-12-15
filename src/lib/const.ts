// URL сервера из окружения (может быть не задан — тогда провайдер выбирается вручную)
export const ENV_SERVER_URL = import.meta.env.VITE_SERVER_URL;

// Получение URL сервера и временного токена из окружения
export const SERVER_URL =
    ENV_SERVER_URL &&
    import.meta.env.VITE_DEV_PROXY_PREFIX &&
    !ENV_SERVER_URL.includes("http")
        ? import.meta.env.VITE_DEV_PROXY_PREFIX + ENV_SERVER_URL
        : ENV_SERVER_URL;

// Список провайдеров для выбора на экране авторизации.
// Отдаётся со своего origin (public/providers.json), так как внешний источник
// https://isdn.sesameware.com/providers.json не разрешает cross-origin запросы (CORS).
export const PROVIDERS_URL = `${import.meta.env.BASE_URL}providers.json`;

// Выбор провайдера доступен только если сервер не задан в окружении
export const isProviderSelectionEnabled = !ENV_SERVER_URL;
