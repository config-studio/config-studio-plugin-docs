# Справочник JavaScript API (`window.ConfigStudio`) 🛠️

Каждый плагин получает доступ к глобальному объекту `window.ConfigStudio`. Это мощный фасад, предоставляющий методы для управления интерфейсом, Monaco Editor, вкладками редактора, нативным SSH/SFTP, терминалом, фоновыми процессами, межплагинными сервисами, хранилищем секретов, мониторингом системы и локализацией.

---

## 📑 Содержание

1. [Точки расширения UI (Панели, Тулбар, Меню, Шапка, Webview)](#1-точки-расширения-ui)
2. [Пользовательские вкладки в редакторе (`openCustomTab`)](#2-пользовательские-вкладки-в-редакторе-opencustomtab)
3. [Нативный SSH и SFTP менеджер хостов](#3-нативный-ssh-и-sftp-менеджер-хостов)
4. [Контекстное меню проводника файлов](#4-контекстное-меню-проводника-файлов)
5. [Шина межплагинных сервисов (RPC / Proxy Bridge)](#5-шина-межплагинных-сервисов-rpc--proxy-bridge)
6. [Безопасное хранилище секретов (OS Keychain / Vault)](#6-безопасное-хранилище-секретов-os-keychain--vault)
7. [Аппаратный мониторинг и телеметрия серверов (`sysinfo`)](#7-аппаратный-мониторинг-и-телеметрия-серверов-sysinfo)
8. [Компоненты UI и Дизайн-система (`ui.renderDropdown`, `ui.toast`)](#8-компоненты-ui-и-дизайн-система)
9. [Встроенная мультиязычность и переводы (`i18n`)](#9-встроенная-мультиязычность-и-переводы-i18n)
10. [Работа с открытыми файлами, хуки и пакетное чтение](#10-работа-с-открытыми-файлами-и-редактором)
11. [Интеграция с Monaco Editor и AST-картой](#11-интеграция-с-monaco-editor-и-ast-картой)
12. [Выполнение системных команд на хосте](#12-выполнение-системных-команд-на-хосте)
13. [Параметры и настройки плагина (`registerPluginSettings`)](#13-параметры-и-настройки-плагина)
14. [Аудит, логирование и телеметрия ошибок](#14-аудит-логирование-и-телеметрия-ошибок)
15. [Потоковое логирование и терминальные стримы (`logs`, v2.3.5+)](#15-потоковое-логирование-и-терминальные-стримы-logs)

---

## 1. Точки расширения UI

### `registerToolbarButton(buttonDef)`
Регистрирует кнопку в верхней панели инструментов над редактором:

```javascript
window.ConfigStudio.registerToolbarButton({
  id: 'my-build-btn',
  pluginId: 'my-plugin',
  label: 'Собрать',
  title: 'Запустить сборку проекта (F5)',
  icon: 'play', // Lucide icon
  shortcut: 'F5',
  fileMatches: ['Makefile', 'docker-compose*.yml'], // Если не указано, наследуется из манифеста
  visible: (file) => !!file,
  onClick: async () => {
    window.ConfigStudio.showNotification('Сборка запущена...', 'info');
  }
});
```

### `toggleSplitPanel(panelDef)`
Открывает или закрывает правую сплит-панель (Split Screen) рядом с Monaco Editor (для Live Preview, графических форм, документации):

```javascript
window.ConfigStudio.toggleSplitPanel({
  id: 'my-preview',
  pluginId: 'my-plugin',
  title: 'Живой предпросмотр',
  open: true,
  render: (container) => {
    container.innerHTML = '<div class="p-4 text-xs text-teal-300">Превью активно!</div>';
  }
});
```

### `toggleBottomPanel(panelDef)`
Открывает или закрывает нижнюю панель (Bottom Dock) под Monaco Editor (для логов, терминалов, результатов сборки):

```javascript
window.ConfigStudio.toggleBottomPanel({
  id: 'build-logs',
  pluginId: 'my-plugin',
  title: 'Логи сборки',
  open: true,
  render: (container) => {
    container.innerHTML = '<div class="p-3 bg-black/60 font-mono text-xs text-emerald-400">Готово!</div>';
  }
});
```

### `registerHeaderItem(itemDef)`
Встраивает компактный бейдж, кнопку или селектор прямо в верхнюю навигационную строку (Header):

```javascript
window.ConfigStudio.registerHeaderItem({
  id: 'env-indicator',
  pluginId: 'my-plugin',
  order: 10,
  render: (container) => {
    container.innerHTML = `
      <span class="px-2 py-0.5 text-xs rounded-lg bg-teal-500/10 text-teal-300 border border-teal-500/20 font-mono">
        STAGING
      </span>
    `;
  }
});
```

### `registerSplitWebview(def)` / `toggleSplitWebview(id, updates)`
Регистрирует или переключает изолированную веб-панель предпросмотра (Webview / IFrame) справа от редактора:

```javascript
// Регистрация сплит-панели с веб-сайтом или локальным сервером
window.ConfigStudio.registerSplitWebview({
  id: 'dev-server-preview',
  pluginId: 'my-plugin',
  title: 'Локальный сайт (:8085)',
  url: 'http://localhost:8085',
  refreshOnSave: true, // Автоперезагрузка IFrame при сохранении файла
  open: true
});

// Управление отображением и перезагрузкой
window.ConfigStudio.toggleSplitWebview('dev-server-preview');
window.ConfigStudio.reloadSplitWebview('dev-server-preview');
window.ConfigStudio.closeSplitWebview('dev-server-preview');
```

---

## 2. Пользовательские вкладки в редакторе (`openCustomTab`)

*(Доступно в v2.2.0+)*

Метод `openCustomTab(tab)` позволяет плагину открыть полноценную вкладку прямо в главной области вкладок редактора. Это незаменимо для отображения Diff-сравнений, дашбордов, удаленных файлов по SFTP или виртуальных документов:

```javascript
await window.ConfigStudio.openCustomTab({
  path: 'virtual://servers/cluster-status',
  name: 'Статус кластера',
  language: 'yaml', // Monaco language для подсветки синтаксиса
  readOnly: false,
  badge: 'REMOTE',
  content: 'cluster:\n  nodes: 5\n  status: healthy\n',
  onSave: async (newContent) => {
    console.log('Пользователь нажал Ctrl+S на кастомной вкладке:', newContent);
    window.ConfigStudio.showNotification('Изменения сохранены!', 'success');
  }
});
```

---

## 3. Нативный SSH и SFTP менеджер хостов

Config Studio включает встроенный SSH-клиент, эмулятор терминала (xterm.js) и двухпанельный SFTP-менеджер файлов. Плагины могут напрямую взаимодействовать с ними:

### Открытие терминала и SFTP:
```javascript
// Открыть вкладку SSH-терминала для сервера
window.ConfigStudio.openTerminal({
  id: 'srv-prod',
  name: 'Production Node',
  host: '192.168.1.100',
  port: 22,
  user: 'root'
});

// Открыть SFTP-браузер файлов для сервера
window.ConfigStudio.openSftp({
  id: 'srv-prod',
  name: 'Production Node',
  host: '192.168.1.100',
  port: 22,
  user: 'root'
});
```

### Сервис хостов `window.ConfigStudio.ssh`:
Предоставляет полный доступ к базе сохраненных серверов:
- `ssh.list()` — получить массив всех сконфигурированных SSH-узлов.
- `ssh.get(id)` — получить данные сервера по ID.
- `ssh.save(host)` — сохранить новый или отредактированный узел в Core Host Storage.
- `ssh.delete(id)` — удалить сервер из инвентаря.
- `ssh.subscribe(listener)` — реактивная подписка на изменения списка серверов.
- `ssh.getLastActiveHostId()` / `ssh.setLastActiveHostId(id)` — получить/установить последний активный хост.
- `ssh.exportOpenSSH()` — экспорт базы хостов в формат `~/.ssh/config`.

```javascript
// Пример получения списка хостов
const hosts = window.ConfigStudio.ssh.list();
hosts.forEach(h => console.log(`Узел: ${h.name} (${h.host}:${h.port})`));
```

---

## 4. Контекстное меню проводника файлов

> ⚠️ Требует разрешения `"contextmenu"` в манифесте.

Позволяет плагину добавлять собственные пункты в меню по правому клику мыши на файлы, папки или пустую область дерева файлов:

```javascript
window.ConfigStudio.registerContextMenu({
  id: 'duplicate-config',
  label: 'Создать резервную копию (.bak)',
  icon: 'copy', // Lucide icon name
  group: 'tools', // 'open' | 'clipboard' | 'tools' | 'edit' | 'danger'
  order: 10,
  shortcut: 'Ctrl+Shift+B',
  fileMatches: ['.yaml', '.yml', '.conf', '.env'],
  targetType: 'file', // 'file' | 'folder' | 'empty' | 'any'
  onClick: async (target) => {
    const targetPath = typeof target === 'string' ? target : target?.path;
    if (!targetPath) return;
    try {
      const content = window.ConfigStudio.getActiveContent();
      await window.ConfigStudio.createFile(`${targetPath}.bak`, content);
      window.ConfigStudio.showNotification(`Резервная копия создана: ${targetPath}.bak`, 'success');
      await window.ConfigStudio.refreshFiles();
    } catch (e) {
      window.ConfigStudio.showNotification(`Ошибка: ${e.message}`, 'error');
    }
  },
  isVisible: (target) => !!(typeof target === 'string' ? target : target?.path),
  isEnabled: () => true
});
```

---

## 5. Шина межплагинных сервисов (RPC / Proxy Bridge)

Config Studio включает высокопроизводительную и безопасную шину для прямого взаимодействия между плагинами.

### Для провайдера: `services.register(name, implementation, providerId)`
Объявите имя сервиса в `providesServices` в `plugin.json` и зарегистрируйте его API:

```javascript
// Плагин "ssh-client"
window.ConfigStudio.services.register('ssh', {
  exec: async (host, cmd) => {
    return { exitCode: 0, stdout: 'ok' };
  },
  upload: async (host, localPath, remotePath) => {
    return true;
  }
}, 'ssh-client');
```

### Для потребителя (Обязательный сервис): `services.get(name, consumerId)`
Объявите зависимость в `dependencies` и разрешение `service:<name>` в `plugin.json`:

```javascript
// Плагин "quick-deploy"
const ssh = await window.ConfigStudio.services.get('ssh', 'quick-deploy');
const result = await ssh.exec('192.168.1.10', 'docker compose pull');
window.ConfigStudio.showNotification('Команда выполнена!', 'success');
```
*Примечание: Если сервис не зарегистрирован или плагин-провайдер отключен, `services.get` выбрасывает исключение.*

### Для потребителя (Опциональный сервис): `services.getOptional(name, consumerId)` *(v2.0.0+)*
Используется для мягких зависимостей (`optionalDependencies`), когда плагин может продолжать работать даже без стороннего модуля:

```javascript
const formatter = await window.ConfigStudio.services.getOptional('yaml-formatter', 'quick-deploy');

if (formatter) {
  const formatted = await formatter.format(activeContent);
  window.ConfigStudio.setActiveContent(formatted);
} else {
  console.log('[quick-deploy] YAML Formatter не установлен, используется базовый режим');
}
```
*Метод **никогда не выбрасывает ошибку** — если плагин не установлен или отключен, он возвращает `null`.*

---

## 6. Безопасное хранилище секретов (OS Keychain / Vault)

> ⚠️ Требует разрешения `"secrets"` или `"secrets.access"` в манифесте.

Позволяет плагинам безопасно сохранять и считывать токены, пароли, приватные SSH-ключи и учетные данные агентов, хранящиеся в системном Keychain ОС или зашифрованном AES-256-GCM Vault.

### Методы `window.ConfigStudio.secrets`:
- `secrets.get(id, scope?)` — получить значение секрета по ID.
- `secrets.set({ id, label, category, value })` — сохранить или обновить секрет.
- `secrets.delete(id)` — удалить секрет по ID.
- `secrets.list(category?)` — получить список метаданных секретов (без значений).
- `secrets.listShared()` — список названий общих секретов флота.
- `secrets.getStatus()` — статус хранилища (`backend`, `isAvailable`, `count`, `authEnabled`, `privilegedActive`).
- `secrets.unlock(password)` — разблокировать хранилище мастер-паролем.

### Категории секретов:
- `agent_credentials` — учетные данные удаленных демонов (`config-studio-agent`).
- `ssh_key` — приватные ключи OpenSSH.
- `token` — токены доступа API (GitHub, GitLab, Docker Hub).
- `password` — пароли баз данных и узлов.
- `shared` — общие строковые секреты флота.

```javascript
// Пример сохранения и чтения секрета
await window.ConfigStudio.secrets.set({
  id: 'agent:node-01',
  label: 'Node 01 Agent Secret',
  category: 'agent_credentials',
  value: 'SUPER_SECRET_TOKEN_123'
});

const token = await window.ConfigStudio.secrets.get('agent:node-01');
```

---

## 7. Аппаратный мониторинг и телеметрия серверов (`sysinfo`)

*(Доступно в v2.1.0+)*

Предоставляет плагинам аппаратные метрики CPU, RAM, дисков и аптайма как для локальной машины, так и для удаленных узлов с установленным агентом:

```javascript
// 1. Получить текущее состояние телеметрии
const state = window.ConfigStudio.sysinfo.getState();
console.log('Активный узел:', state.activeNodeName);

// 2. Получить текущие метрики
const metrics = window.ConfigStudio.sysinfo.get();
if (metrics) {
  console.log(`CPU: ${metrics.cpu.usagePercent.toFixed(1)}% (${metrics.cpu.cores} cores)`);
  console.log(`RAM: ${window.ConfigStudio.sysinfo.formatBytes(metrics.memory.usedBytes)} / ${window.ConfigStudio.sysinfo.formatBytes(metrics.memory.totalBytes)}`);
  console.log(`Uptime: ${window.ConfigStudio.sysinfo.formatUptime(metrics.uptimeSeconds)}`);
}

// 3. Подписка на реактивное обновление метрик
const unsubscribe = window.ConfigStudio.sysinfo.subscribe((newState) => {
  if (newState.metrics) {
    updateHardwareWidget(newState.metrics);
  }
});

// 4. Переключение узла для мониторинга
window.ConfigStudio.sysinfo.setActiveNode('node-02', 'Debian Production');
```

---

## 8. Компоненты UI и Дизайн-система

### Фирменный Dropdown-компонент (`ui.renderDropdown`)
Вместо стандартного браузерного `<select>` плагины могут монтировать канонический выпадающий список дизайн-системы Config Studio с поддержкой поиска, статусов и бейджей:

```javascript
const container = document.getElementById('dropdown-mount');

const controller = window.ConfigStudio.ui.renderDropdown(container, {
  options: [
    { value: 'srv-1', label: 'srv-1 (Debian 12)', statusDot: 'online', badge: 'PROD', badgeVariant: 'success' },
    { value: 'srv-2', label: 'srv-2 (Ubuntu 24)', statusDot: 'offline', badge: 'DEV', badgeVariant: 'warning' }
  ],
  value: 'srv-1',
  searchable: true,
  searchPlaceholder: 'Поиск сервера...',
  placeholder: 'Выберите сервер',
  size: 'md',
  onChange: (selectedVal, option) => {
    console.log('Выбран сервер:', selectedVal, option);
  }
});

// Управление контроллером программно:
controller.setValue('srv-2');
console.log('Текущее значение:', controller.getValue());
// controller.destroy(); // При размонтировании
```

### Фирменные контролы (`ui.renderCheckbox`, `ui.renderToggle`, `ui.renderScrollArea`, `ui.renderModal`)
Запрещено использовать браузерные `<input type="checkbox">` и самописные оверлеи/скроллбары — вместо них плагины монтируют компоненты дизайн-системы `@config-studio/ui`:

```javascript
// Чекбокс и тумблер
const chk = window.ConfigStudio.ui.renderCheckbox(chkContainer, {
  checked: true,
  label: 'Автоматический TLS',
  size: 'sm',
  onChange: (checked) => console.log(checked)
});

const sw = window.ConfigStudio.ui.renderToggle(toggleContainer, {
  checked: false,
  label: 'sudo',
  size: 'sm',
  onChange: (checked) => console.log(checked)
});

// Каноническое модальное окно (size: sm | md | lg | xl | xxl | fullscreen)
const modal = window.ConfigStudio.ui.renderModal({
  id: 'my-modal',
  title: 'Матрица служб',
  size: 'xxl',
  height: 'full',
  allowMaximize: true
});
modal.bodyEl.innerHTML = '<div id="table-host"></div>';

// Скролл-область (<ScrollArea>)
const scroller = window.ConfigStudio.ui.renderScrollArea(scrollHost, { orientation: 'both' });
scroller.contentEl.innerHTML = '<pre>...</pre>';

// Унифицированная таблица (<Table> со ScrollArea, сортировкой, выбором строк и EmptyState)
const tableCtrl = window.ConfigStudio.ui.renderTable(tableHost, {
  columns: [
    { key: 'name', label: 'Сервис', sortable: true },
    { key: 'status', label: 'Статус', render: (r) => ({ badge: { text: r.status, variant: 'success' } }) },
    { key: 'actions', label: 'Действия', align: 'right', render: (r) => ({ actions: [{ label: 'Рестарт', onClick: () => restart(r.id) }] }) }
  ],
  data: rows,
  dense: true,
  maxHeight: '55vh'
});

// Унифицированный список (<List variant="cards" | "rows">)
const listCtrl = window.ConfigStudio.ui.renderList(listHost, {
  variant: 'cards',
  scrollable: true,
  maxHeight: '45vh',
  items: items.map((item) => ({
    id: item.id,
    leading: { statusDot: { status: 'online' } },
    title: item.name,
    subtitle: item.desc,
    badges: [{ text: item.env, variant: 'accent' }],
    actions: [{ label: 'Открыть', variant: 'secondary', onClick: () => openItem(item.id) }]
  }))
});
```

### Всплывающие тосты и диалоги (`ui.toast`, `ui.confirm`, `ui.prompt`)
```javascript
window.ConfigStudio.ui.toast('Настройки успешно сохранены', 'success', 'Синхронизация');

// Замена window.confirm() — неблокирующая Promise-модалка ConfirmModal
const ok = await window.ConfigStudio.ui.confirm({
  title: 'Удалить сервис?',
  message: 'Юнит будет остановлен и удалён из конфигурации.',
  confirmText: 'Удалить',
  variant: 'danger',
});
if (!ok) return;

// Замена window.prompt() — PromptModal с поддержкой multiline и validate
const widgetName = await window.ConfigStudio.ui.prompt({
  title: 'Новый виджет',
  label: 'Имя файла (без .yml)',
  defaultValue: 'system-stats',
  required: true,
  validate: (val) => (/^[a-z0-9_-]+$/i.test(val) ? null : 'Допустимы только буквы, цифры, - и _'),
});
if (!widgetName) return;
```

### Поля ввода, формы, кнопки и копирование (`renderInput`, `renderTextarea`, `renderSearchInput`, `renderButton`, `renderCopyButton`, `renderFormField`)
```javascript
const search = window.ConfigStudio.ui.renderSearchInput(searchHost, {
  placeholder: 'Поиск контейнеров...',
  onChange: (q) => filterItems(q),
});

const tokenInput = window.ConfigStudio.ui.renderInput(inputHost, {
  label: 'API Токен',
  type: 'password',
  peekable: true,
  copyable: true,
  onEnter: () => submitForm(),
});

const field = window.ConfigStudio.ui.renderFormField(fieldHost, {
  label: 'Целевой сервер',
  required: true,
  hint: 'Выберите узел из инвентаря',
});
const dropdown = window.ConfigStudio.ui.renderDropdown(field.contentEl, { /* ... */ });

const copyBtn = window.ConfigStudio.ui.renderCopyButton(copyHost, {
  value: () => commandText,
  label: 'Копировать',
  variant: 'secondary',
  size: 'sm',
});
```

### Отображение, метрики и структура *(v2.3.17+)*
`renderStatusBadge`, `renderStatusDot`, `renderPillTabs`, `renderCallout`, `renderEmptyState`, `renderProgressBar`, `renderStatCard`, `renderFilterBar`, `renderCodeBlock`, `renderCollapsible`:

```javascript
const filterBar = window.ConfigStudio.ui.renderFilterBar(barHost, {
  searchPlaceholder: 'Фильтр юнитов...',
  tabs: [
    { id: 'all', label: 'Все', badge: 24 },
    { id: 'failed', label: 'С ошибкой', badge: 2, badgeColor: 'red' },
  ],
  activeTabId: 'all',
  countText: '24 юнита',
  onSearchChange: (q) => reload(q),
  onTabChange: (tab) => setFilter(tab),
});

const cpuCard = window.ConfigStudio.ui.renderStatCard(statHost, {
  label: 'CPU Load',
  value: '42.5%',
  progress: 42.5,
  progressVariant: 'auto',
  metaLeft: 'Load Avg:',
  metaRight: '0.42, 0.38, 0.31',
});

const yamlBlock = window.ConfigStudio.ui.renderCodeBlock(codeHost, {
  title: 'Предпросмотр YAML',
  language: 'yaml',
  code: yamlText,
  copyable: true,
  showLineNumbers: true,
  maxHeight: '260px',
});

const extra = window.ConfigStudio.ui.renderCollapsible(sectionHost, {
  title: 'Расширенные параметры SSH',
  badgeText: '3 опции',
  variant: 'subtle',
});
extra.contentEl.appendChild(customFormEl);
```

---

## 9. Встроенная мультиязычность и переводы (`i18n`)

Плагины могут использовать встроенный движок локализации Config Studio для автоматического перевода интерфейса на язык пользователя:

```javascript
const pluginId = 'my-tool';

// Создаем скоуп-переводчик для своего плагина
const { t } = window.ConfigStudio.i18n.scoped(pluginId);

// Использование переводов с запасным вариантом (fallback)
const buttonLabel = t('run_deploy', 'Запустить деплой');
const statusText = t('deploy_success', 'Деплой на {count} серверов завершен!', { count: 5 });

// Получение текущего языка приложения ('ru', 'en', 'de' и т.д.)
const currentLang = window.ConfigStudio.i18n.getLanguage();

// Подписка на реактивную смену языка без перезагрузки
window.ConfigStudio.i18n.onLanguageChange((newLang) => {
  console.log('Язык интерфейса изменен на:', newLang);
  updateUI();
});
```

---

## 10. Работа с открытыми файлами, хуки и пакетное чтение

### `onFileOpen(callback)` / `onFileSave(callback)` *(v2.3.6+)*
Реактивные хуки жизненного цикла файлов редактора. Позволяют плагину выполнять линтинг, валидацию или автосинхронизацию:

```javascript
// Перехват открытия любого файла в редакторе
window.ConfigStudio.onFileOpen((file) => {
  console.log(`Открыт файл: ${file.name}, путь: ${file.path}`);
});

// Перехват сохранения файла пользователем (Ctrl+S / автосейв)
window.ConfigStudio.onFileSave((file) => {
  console.log(`Файл сохранен: ${file.name}`);
  if (file.name.endsWith('.conf')) {
    window.ConfigStudio.showNotification('Конфигурация обновлена', 'info');
  }
});
```

### `getActiveFile()`
Возвращает объект активного файла: `{ name, path, content, ext, isDirty }` или `null`.

### `getActiveContent()` / `setActiveContent(content)`
Чтение и синхронная замена содержимого активного редактора:
```javascript
const text = window.ConfigStudio.getActiveContent();
window.ConfigStudio.setActiveContent(text.trim());
```

### `createFile(path, content?)`
Создает файл на диске в рабочей директории проекта:
```javascript
await window.ConfigStudio.createFile('docker-compose.prod.yml', 'version: "3.8"...');
```

### `openFile(path, options?)`
Открывает файл по пути с возможностью перехода на конкретную строку:
```javascript
await window.ConfigStudio.openFile('configs/nginx.conf', { line: 42, highlight: true });
```

### `refreshFiles()`
Принудительно обновляет дерево проводника файлов на клиенте.

### `fs.batchRead(options)` / `batchReadFiles(options)`
Высокоскоростное пакетное чтение нескольких файлов за один HTTP-запрос (предотвращает эффект N+1 запросов):
```javascript
const result = await window.ConfigStudio.fs.batchRead({
  paths: ['docker-compose.yml', 'nginx.conf', '.env'],
  maxSizeBytes: 1024 * 1024
});

console.log('Прочитано файлов:', result.count);
for (const [path, content] of Object.entries(result.files)) {
  console.log(`Файл ${path}: ${content.length} байт`);
}
```

### `sftpBatchRead(options)`
Пакетное чтение файлов с удаленного сервера по SFTP за одну сессию без множественных реконнектов:
```javascript
const sftpResult = await window.ConfigStudio.sftpBatchRead({
  host: '192.168.1.10',
  port: 22,
  user: 'root',
  patterns: ['/etc/nginx/*.conf', '/etc/docker/daemon.json']
});
```

---

## 11. Интеграция с Monaco Editor и AST-картой

### `getMonaco()` / `getEditor()`
Возвращает оригинальные объекты `monaco` и инстанс Monaco Editor для тонкой настройки (курсоры, выделения, маркеры).

### `registerCompletionProvider(language, provider)`
Регистрирует подсказки IntelliSense и сниппеты для указанного языка.

### `registerOutlineProvider(provider)`
Регистрирует кастомный парсер структуры документа для построения AST-карты и Quick Jump тегов:

```javascript
window.ConfigStudio.registerOutlineProvider({
  language: 'nginx',
  parse: (content, filename) => {
    const nodes = [];
    content.split('\n').forEach((line, idx) => {
      const match = line.match(/^\s*(server|location)\s*(.*)\{/);
      if (match) {
        nodes.push({
          id: `block-${idx}`,
          label: `${match[1]} ${match[2]}`.trim(),
          type: 'section',
          line: idx + 1
        });
      }
    });
    return nodes;
  }
});
```
*Примечание: Встроенный нормализатор автоматически принимает как `label`, так и `name`; как `type`, так и `kind`.*

---

## 12. Выполнение системных команд на хосте

> ⚠️ Требует разрешения `"shell.exec"` или `"terminal.exec"`.

### `exec(request)`
Запуск системной команды на хосте с получением кода возврата и stdout/stderr:

```javascript
try {
  const result = await window.ConfigStudio.exec({
    pluginId: 'my-plugin',
    command: 'docker',
    args: ['compose', 'up', '-d'],
    cwd: './deploy'
  });

  if (result.exitCode === 0) {
    window.ConfigStudio.showNotification('Контейнеры запущены!', 'success');
  } else {
    window.ConfigStudio.showNotification(`Ошибка: ${result.stderr}`, 'error');
  }
} catch (e) {
  console.error('Команда заблокирована или отклонена:', e.message);
}
```

### `startProcess(request)` / `stopProcess(processId)`
Управление фоновыми демонами и серверами разработки:

```javascript
const proc = await window.ConfigStudio.startProcess({
  pluginId: 'my-plugin',
  command: 'python',
  args: ['-m', 'http.server', '8085'],
  port: 8085
});

  // Завершение процесса
await window.ConfigStudio.stopProcess(proc.id);
```

### Единое исполнение по целям (`targets.list` / `targets.exec`, Core `v2.3.18+`)
Для плагинов, работающих одновременно с локальной машиной, SSH-хостами и удалёнными агентами флота:

```typescript
import { getCS, shellQuote, type ExecTarget } from '@config-studio/plugin-sdk';

const cs = getCS();
if (cs) {
  const targets: ExecTarget[] = await cs.targets.list('my-plugin', {
    localLabel: 'Локальная машина (Local)',
  });
  const res = await cs.targets.exec('my-plugin', targets[0], `systemctl status ${shellQuote('nginx')}`);
  if (res.exitCode === 0) console.log(res.stdout);
}
```

---

## 13. Параметры и настройки плагина

Плагины могут предоставлять настройки для пользователей в окне настроек редактора:

```javascript
// Регистрация кастомного рендерера страницы настроек плагина
window.ConfigStudio.registerPluginSettings('my-plugin', {
  render: (container) => {
    container.innerHTML = `
      <div class="space-y-4">
        <h4 class="text-sm font-semibold">Параметры My Plugin</h4>
        <label class="flex items-center gap-2 text-xs">
          <input type="checkbox" id="auto-sync-opt" class="rounded border-base">
          Автосинхронизация при сохранении
        </label>
      </div>
    `;
  }
});

// Чтение и сохранение настроек
const config = await window.ConfigStudio.getPluginSettings('my-plugin');
await window.ConfigStudio.savePluginSettings('my-plugin', { autoSync: true });
```

---

## 14. Аудит, логирование и телеметрия ошибок

Плагины могут фиксировать события в системном журнале и отправлять отчеты об ошибках:

```javascript
// Запись события в системный журнал Config Studio
window.ConfigStudio.telemetry.log('plugin_action', { action: 'deploy_started', host: 'node-01' }, 'info');

// Перехват и логирование ошибок
try {
  // критическая операция
} catch (err) {
  window.ConfigStudio.telemetry.captureError(err, { context: 'deployment_phase' });
}
```

---

## 15. Потоковое логирование и терминальные стримы (`logs`)

*(Доступно в Config Studio v2.3.5+)*

Сервис `window.ConfigStudio.logs` позволяет плагинам открывать постоянные стримы журналов (systemd, Docker Compose, Tailscale, веб-сервера) и направлять структурированные логи напрямую во встроенный консольный просмотрщик нижней панели.

### Методы API `logs`:
- `logs.openStream(options)` — запускает или подключается к потоку логов команды и возвращает `sessionId`.
- `logs.closeStream(id)` — завершает сессию стриминга.
- `logs.getSessions()` — возвращает список всех активных сессий логов.
- `logs.clear(id)` — очищает буфер строк для указанной сессии.
- `logs.reconnect(id)` — выполняет реконнект к прерванному потоку.
- `logs.subscribe(callback)` — реактивная подписка на изменения состояния стримов `(sessions, activeId) => void`.

### Пример запуска стрима логов Docker Compose:
```javascript
// Запуск непрерывного чтения логов docker compose с открытием в доке
const streamId = window.ConfigStudio.logs.openStream({
  title: 'Traefik Proxy Logs',
  source: 'traefik',
  cmd: 'docker compose logs -f --tail=100 traefik',
  sudo: false,
  tail: 100
});

console.log('Сессия стриминга открыта:', streamId);

// Подписка на обновление строк
const unsubscribe = window.ConfigStudio.logs.subscribe((sessions, activeId) => {
  const current = sessions.find(s => s.id === streamId);
  if (current && current.status === 'error') {
    console.error('Ошибка стриминга:', current.errorMessage);
  }
});
```
