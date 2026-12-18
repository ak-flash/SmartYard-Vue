# Smartyard Web

Smartyard Web - это веб-версия приложения "Теледом"

## Отличия от оригинала

Данный форк развивает веб-версию Smartyard по сравнению с оригинальным репозиторием `rosteleset/SmartYard-Vue`:

- **Мульти-провайдерная авторизация.** Выбор сервера (провайдера) на экране входа из `public/providers.json`; при заданном `VITE_SERVER_URL` выбор отключается. Состояния токена (valid/invalid/error) вместо простого статуса.
- **Избранное.** Страница `Favorites`, избранные камеры и двери с сохранением в `localStorage`, добавление и удаление.
- **Видеоплеер.** Полноэкранный режим, индекс и имя камеры в списке, улучшенные контролы.
- **Состояния дверей.** Отображение состояний открытия двери.
- **Мобильный интерфейс.** Адаптивная вёрстка, оптимизация под Android, отдельный компонент ввода телефона `PhoneInput`, тёмная тема.
- **Стартовая страница.** Настройка начального экрана (адреса, городские камеры, избранное, чат).
- **Тесты.** Unit-тесты компонентов и хуков.

### Избранное
![screenshot_1](/screenshots/screenshot_5_favorites.png?raw=true)
### Главный экран
![screenshot_1](/screenshots/screenshot_1.png?raw=true)
![screenshot_1](/screenshots/screenshot_2.png?raw=true)
### Камеры
![screenshot_1](/screenshots/screenshot_3.png?raw=true)
![screenshot_1](/screenshots/screenshot_4.png?raw=true)

## Установка

Чтобы установить Smartyard Web, выполните следующие шаги:

1. Склонируйте репозиторий форка:

   ```
   git clone https://github.com/ak-flash/SmartYard-Vue.git
   ```

2. Перейдите в директорию проекта:

   ```
   cd SmartYard-Vue
   ```

3. Установите зависимости, используя npm или yarn:

   ```
   npm install
   ```

   или
   
   ```
   yarn
   ```

## Использование

После установки вы можете запустить сервер разработки, выполнив:

```
npm run dev
```


Это запустит сервер разработки, предоставленный Vite.

## Разворачивание на сервере

### 1. Сборка проекта

Для подготовки сборки выполните команду:

```
npm run build
```

После этого в папке `dist` появится готовая версия приложения для продакшена.

### 2. Загрузка файлов на сервер

Скопируйте содержимое папки `dist` на ваш сервер. Например, с помощью `scp`:

```
scp -r dist/* user@your_server:/var/www/smartyard
```

#### 3. Настройка Nginx

Пример конфигурации для домена:

```
server {
    listen 80;
    server_name your_domain.com;

    root /var/www/smartyard;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }
}

```
Если приложение разворачивается в поддиректории,  используйте переменную окружения `VITE_BASE_PATH`.

Пример конфигурации для вложенной директории:

```
location /smart {
    root /var/www;
    try_files $uri $uri/ /smart/index.html;
}
```

## Скрипты

Smartyard Web поставляется с несколькими полезными скриптами:

- `dev`: Запускает сервер разработки.
- `build`: Проверяет типы и собирает проект для продакшена.
- `preview`: Собирает и запускает локальный предпросмотр собранного проекта.
- `preview:fast`: Запускает предпросмотр без пересборки.
- `preview:watch`: Собирает проект в режиме наблюдения и запускает предпросмотр (требуется `concurrently`).
- `test`: Запускает тесты в UI-режиме Vitest.
- `storybook`: Запускает Storybook.
- `build-storybook`: Собирает Storybook.

Вы можете запускать эти скрипты с помощью npm или yarn. Например:

```
npm run dev
```

## Переменные окружения

Для конфигурации проекта используются переменные окружения, которые хранятся в файле default.env. В этом файле определены следующие переменные:
- `VITE_BASE_PATH`: Базовый путь, который используется для префикса всех маршрутов. 
- `VITE_SERVER_URL`: URL сервера для выполнения API запросов.
- `VITE_TMP_TOKEN`: Временный токен для аутентификации.
- `VITE_CRS`: Система координат.
- `VITE_DEFAULT_LOCALE`: Язык по умолчанию для приложения.
- `VITE_AUTH_TYPE` : Тип авторизации (`outgoingCall`, `sms` или `token`)
- `VITE_DEV_PROXY_TARGET`: полный url для проксирования запросов в dev моде 
- `VITE_DEV_PROXY_PREFIX`: префикс для проксирования запросов в dev моде

Чтобы настроить переменные окружения для вашего проекта, выполните следующие шаги:

1. Скопируйте файл default.env и переименуйте его в .env, используя следующую команду:

    ```
    cp default.env .env
    ```

    В Windows команда будет выглядеть так:

    ```
    copy default.env .env
    ```

2. Заполните переменные окружения в файле .env значениями, соответствующими вашей среде разработки.

## Push-уведомления (Firebase Cloud Messaging)

В проекте используется Firebase Cloud Messaging (FCM) для Web Push.

### 1) Добавь Web App
- Project settings → General → Your apps → Add app → Web (</>).
- Скопируй конфиг Firebase (apiKey, authDomain, projectId, messagingSenderId, appId и т.д.).

### 2) Сгенерируй VAPID ключ (обязательно для Web Push)
- Project settings → Cloud Messaging → Web configuration.
- Web Push certificates → **Generate key pair**.
- Сохрани Public key (VAPID).

### 3) Переменные окружения
Добавь в `.env`:

- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`
- `VITE_FIREBASE_VAPID_KEY`


## Зависимости

Smartyard Web использует следующие зависимости:

- `@vue-leaflet/vue-leaflet`: Интеграция Leaflet для Vue.js.
- `@vuepic/vue-datepicker`: Компонент выбора даты, для отображения календаря с доступными записями.
- `@vueuse/core`: Vue.js хуки и функции.
- `axios`: HTTP-клиент для выполнения запросов.
- `dayjs`: Библиотека для манипуляции с датами. Добавляет поддержку мультиязычности дат.
- `rbt-player`: Плеер Shaka для потокового воспроизведения видео.
- `leaflet`: Библиотека Leaflet, для отображения карт.
- `pinia`: Управление состоянием для Vue.js.
- `sass`: Компилятор Sass.
- `vue`: Фреймворк Vue.js.
- `vue-i18n`: Плагин для интернационализации Vue.js.
- `vue-router`: Маршрутизатор Vue.js.

## Dev Зависимости

Проект использует следующие dev зависимости:

- `@chromatic-com/storybook`: Инструмент для разработки UI компонентов.
- `@pinia/testing`: Утилиты для тестирования Pinia.
- `@storybook/addon-essentials`: Основные дополнения для Storybook.
- `@storybook/addon-interactions`: Дополнение для добавления действий в Storybook.
- `@storybook/addon-links`: Дополнение для добавления ссылок в Storybook.
- `@storybook/blocks`: Готовые блоки для Storybook.
- `@storybook/test`: Инструменты для тестирования компонентов в Storybook.
- `@storybook/vue3`: Поддержка Vue.js 3 для Storybook.
- `@storybook/vue3-vite`: Плагин для поддержки Vue.js 3 в Vite для Storybook.
- `@types/leaflet`: Типы TypeScript для Leaflet.
- `@types/node`: Типы TypeScript для Node.js.
- `@vitejs/plugin-vue`: Плагин Vue.js для Vite.
- `@vitest/ui`: Интерфейс пользователя для Vitest.
- `@vue/test-utils`: Утилиты для тестирования Vue.js компонентов.
- `happy-dom`: Модуль для симуляции DOM для тестирования.
- `storybook`: Инструмент для разработки и тестирования компонентов.
- `storybook-addon-mock`: Дополнение для мокирования данных в Storybook.
- `typescript`: Компилятор TypeScript.
- `vite`: Инструмент сборки для современной веб-разработки.
- `vite-plugin-env-compatible`: Плагин переменных окружения для Vite.
- `vite-svg-loader`: Загрузчик SVG для Vite.
- `vitest`: Инструмент для тестирования Vue.js.

## Лицензия

Данный проект опубликован под стандартной общественной лицензией [GNU GPLv3](LICENSE).