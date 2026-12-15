import L from "leaflet";

// vue-leaflet (опция useGlobalLeaflet) и vue-leaflet-markercluster обращаются к глобальному L,
// причём плагин кластеризации читает его на этапе загрузки модуля. Поэтому глобальный L
// устанавливается здесь, а этот модуль импортируется до плагина кластеризации (см. Map.vue).
(globalThis as typeof globalThis & { L: typeof L }).L = L;
