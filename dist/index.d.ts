/**
 * TypeScript Definitions for Config Studio Plugin SDK
 * Config Studio v2.3.6+
 *
 * Use in your plugin development for autocompletion and type checking:
 * /// <reference path="./types/config-studio.d.ts" />
 */

export type PermissionType =
  | 'fs'
  | 'fs.read'
  | 'fs.write'
  | 'shell.exec'
  | 'terminal.exec'
  | 'remote.exec'
  | 'network'
  | 'network.bind'
  | 'secrets'
  | 'secrets.access'
  | 'contextmenu'
  | 'toolbar'
  | 'ui.panels'
  | `ui.${string}`
  | `service:${string}`
  | `service.${string}`
  | 'service:*'
  | '*';

export interface PluginSettingField {
  id: string;
  label: string;
  description?: string;
  type: 'boolean' | 'string' | 'number' | 'select';
  default?: any;
  options?: Array<{ label: string; value: any }>;
}

export interface PluginAgentBinary {
  path: string;
  sha256?: string;
}

export interface PluginAgentDef {
  version: string;
  commit?: string;
  binaries: {
    'linux-amd64'?: PluginAgentBinary;
    'linux-arm64'?: PluginAgentBinary;
    [arch: string]: PluginAgentBinary | undefined;
  };
}

export interface LanguagePackDef {
  code: string;
  name: string;
  flag?: string;
  /**
   * Core UI translations dictionary.
   * In Config Studio v2.3.6+, can also be externalized into local.json or localization.json.
   */
  translations?: Record<string, string>;
}

export interface PluginManifest {
  id: string;
  name: string;
  version: string;
  description: string;
  author?: string;
  homepage?: string;
  icon?: string; // Lucide icon name or SVG
  entry: string; // e.g. "main.js"
  css?: string; // e.g. "style.css"
  styles?: string[]; // list of stylesheets to inject
  capabilities?: string[]; // alias for permissions
  permissions?: (PermissionType | string)[];
  fileMatches?: string[];
  dependencies?: Record<string, string>;
  optionalDependencies?: Record<string, string>;
  providesServices?: string[];
  settings?: PluginSettingField[];
  /**
   * Per-language dictionary for plugin's own UI strings.
   * Can also be externalized into local.json or localization.json (v2.3.6+).
   */
  locales?: Record<string, Record<string, string>>;
  /**
   * For Core UI language pack plugins.
   * In v2.3.6+, can be declared here or discovered from local.json / localization.json.
   */
  localization?: LanguagePackDef;
  actionToolbar?: {
    primaryAction?: string;
    targets?: Array<{ id: string; label: string; command?: string }>;
    hotkey?: string;
  };
  agent?: PluginAgentDef;
  minAppVersion?: string;
}

export interface OpenFileOptions {
  line?: number;
  column?: number;
  highlight?: boolean;
}

export interface OpenFile {
  name: string;
  path: string;
  content: string;
  ext?: string;
  isDirty?: boolean;
}

export interface CustomTabDef {
  path: string;
  name: string;
  content: string;
  language?: string;
  readOnly?: boolean;
  badge?: string;
  onSave?: (content: string) => Promise<void>;
}

export interface BatchReadOptions {
  root?: string;
  paths?: string[];
  patterns?: string[];
  pattern?: string;
  maxFiles?: number;
  maxSizeBytes?: number;
}

export interface BatchReadResult {
  root: string;
  files: Record<string, string>;
  errors?: Record<string, string>;
  count: number;
  truncated: boolean;
}

export interface SFTPBatchReadOptions {
  host: string;
  port?: number;
  user?: string;
  authType?: string;
  password?: string;
  privateKey?: string;
  passphrase?: string;
  identityId?: string;
  jumpHost?: any;
  paths?: string[];
  patterns?: string[];
  pattern?: string;
  baseDir?: string;
  maxFiles?: number;
  maxSizeBytes?: number;
}

export interface SFTPBatchReadResult {
  files: Record<string, string>;
  errors?: Record<string, string>;
  count: number;
  truncated: boolean;
}

export interface FsAPI {
  batchRead(options: BatchReadOptions): Promise<BatchReadResult>;
  readFile?(path: string, root?: string): Promise<string>;
}

export interface SplitActionOption {
  id: string;
  label: string;
  icon?: string;
  shortcut?: string;
  isDefault?: boolean;
  onClick?: () => void;
}

export interface ToolbarButtonDef {
  id: string;
  pluginId: string;
  label: string;
  title?: string;
  icon?: string; // Lucide icon name, e.g. 'globe', 'play', 'terminal', 'server'
  shortcut?: string;
  fileMatches?: string[];
  options?: SplitActionOption[];
  activeOptionId?: string;
  visible?: (file?: OpenFile | null) => boolean;
  onSelectOption?: (optionId: string) => void;
  visible?: (file?: OpenFile | null) => boolean;
  onClick: (selectedOptionId?: string) => void | Promise<void>;
}

export type ContextMenuGroup = 'open' | 'clipboard' | 'tools' | 'edit' | 'danger';

export interface ContextMenuTarget {
  type: 'file' | 'folder' | 'empty' | 'any';
  path?: string;
  name?: string;
  ext?: string;
  isDir?: boolean;
  currentDir?: string;
  root?: string;
  rootId?: string;
  isRoot?: boolean;
  selectedPaths?: string[];
  selectedItems?: Array<{ path: string; name: string; isDir: boolean; root?: string }>;
}

export interface ContextMenuItemDef {
  id: string;
  pluginId?: string;
  label: string;
  icon?: string; // Lucide icon name
  group?: ContextMenuGroup;
  order?: number;
  shortcut?: string;
  fileMatches?: string[]; // e.g. ['.yaml', '.json']
  targetType?: 'file' | 'folder' | 'empty' | 'any';
  onClick: (target: ContextMenuTarget | string, isDir?: boolean) => void | Promise<void>;
  isVisible?: (target: ContextMenuTarget | string, isDir?: boolean) => boolean;
  isEnabled?: (target: ContextMenuTarget | string, isDir?: boolean) => boolean;
}

export interface ContextMenuAPI {
  register(item: ContextMenuItemDef): () => void;
  unregister(id: string): void;
  getItemsForTarget(target: ContextMenuTarget): ContextMenuItemDef[];
}

export interface SplitPanelDef {
  id: string;
  pluginId: string;
  title: string;
  icon?: string;
  port?: number;
  url?: string;
  refreshOnSave?: boolean;
  onReload?: () => void;
  open: boolean;
  render: (container: HTMLElement) => void;
}

export interface SplitWebviewDef {
  id: string;
  pluginId: string;
  title: string;
  url: string;
  icon?: string;
  port?: number;
  refreshOnSave?: boolean;
  open?: boolean;
}

export interface BottomPanelDef {
  id: string;
  pluginId: string;
  title: string;
  icon?: string;
  badge?: string | number;
  open: boolean;
  render: (container: HTMLElement) => void;
  onShow?: () => void;
  onHide?: () => void;
  onResize?: (width: number, height: number) => void;
}

export interface HeaderItemDef {
  id: string;
  pluginId: string;
  order?: number;
  render: (container: HTMLElement) => void;
}

export interface OutlineNode {
  id?: string;
  name?: string;
  label?: string;
  kind?: 'object' | 'list' | 'string' | 'number' | 'boolean' | 'section' | 'function' | 'class' | string;
  type?: 'object' | 'list' | 'string' | 'number' | 'boolean' | 'section' | 'function' | 'class' | string;
  line?: number;
  column?: number;
  value?: string;
  children?: OutlineNode[];
}

export interface OutlineProvider {
  language: string; // e.g. 'html', 'php', 'rust', 'go', 'nginx', 'conf'
  parse: (content: string, filename: string) => OutlineNode[];
}

export interface ExecRequest {
  pluginId: string;
  command: string;
  args?: string[];
  cwd?: string;
}

export interface ExecResponse {
  exitCode: number;
  stdout: string;
  stderr: string;
  durationMs: number;
  requiresConfirm?: boolean;
  warning?: string;
  error?: string;
}

export interface ExecTarget {
  mode: 'local' | 'ssh' | 'agent';
  label: string;
  hostId?: string;
  agentUrl?: string;
}

export interface TargetExecOutput {
  exitCode: number;
  stdout: string;
  stderr: string;
  durationMs?: number;
  error?: string;
}

export interface TargetsAPI {
  list(pluginId?: string, opts?: { localLabel?: string }): Promise<ExecTarget[]>;
  exec(
    pluginId: string,
    target: ExecTarget,
    command: string,
    opts?: { timeoutSec?: number; cwd?: string }
  ): Promise<TargetExecOutput>;
}

export interface ProcessInfo {
  id: string;
  pluginId: string;
  command: string;
  args: string[];
  pid: number;
  port?: number;
  startedAt: string;
  status: 'running' | 'stopped' | 'failed';
}

export interface StartProcessRequest {
  pluginId: string;
  command: string;
  args?: string[];
  cwd?: string;
  port?: number;
}

export interface InterPluginServicesAPI {
  /**
   * Register an inter-plugin service provider.
   * Requires plugin to declare service name in manifest `providesServices`.
   */
  register(serviceName: string, implementation: any, providerPluginId: string): void;

  /**
   * Access a service provided by another plugin.
   * Requires plugin to declare dependency in `dependencies` or `optionalDependencies` and permission `service:<name>`.
   * Throws an error if service is not registered.
   */
  get<T = any>(serviceName: string, consumerPluginId: string): Promise<T>;

  /**
   * Safely retrieve a service if it is active, or null if the optional plugin is not installed/disabled.
   * Does not throw if service is missing or uninstalled.
   * Available in Config Studio v2.0.0+.
   */
  getOptional<T = any>(serviceName: string, consumerPluginId: string): Promise<T | null>;

  /**
   * Check if a service is registered and active in the service bus.
   */
  has(serviceName: string): boolean;

  /**
   * List all registered active service names.
   */
  list(): string[];
}

export type SecretCategory =
  | 'agent_credentials'
  | 'password'
  | 'ssh_key'
  | 'token'
  | 'certificate'
  | 'env'
  | 'shared'
  | 'other';

export interface SecretItem {
  id: string;
  label: string;
  category?: SecretCategory;
  value?: string;
  updatedAt?: string;
}

export interface SecretsStatus {
  backend: string;
  isAvailable: boolean;
  count: number;
  authEnabled: boolean;
  privilegedActive: boolean;
}

export interface SecretsAPI {
  /**
   * Retrieve a secret value by key from the secure OS Keychain / Vault.
   * Requires 'secrets' or 'secrets.access' permission.
   */
  get(id: string, scope?: string): Promise<string | null>;

  /**
   * Save or update a secret in Core Vault.
   */
  set(item: SecretItem): Promise<void>;

  /**
   * Delete a secret by id.
   */
  delete(id: string): Promise<void>;

  /**
   * List names of shared fleet secrets available for plugins.
   */
  listShared(): Promise<string[]>;

  /**
   * List secret metadata items filtered optionally by category.
   */
  list(category?: SecretCategory | string): Promise<SecretItem[]>;

  /**
   * Get Core Vault status.
   */
  getStatus(): Promise<SecretsStatus>;

  /**
   * Unlock secrets storage with password.
   */
  unlock(password: string): Promise<boolean>;
}

export interface I18nAPI {
  /**
   * Translate a key using current application locale with optional parameters.
   */
  t(pluginId: string, key: string, fallback?: string, params?: Record<string, any>): string;

  /**
   * Create a scoped translator helper for a specific plugin.
   */
  scoped(pluginId: string): {
    (key: string, fallback?: string, params?: Record<string, any>): string;
    t: (key: string, fallback?: string, params?: Record<string, any>) => string;
    getLanguage: () => string;
    onLanguageChange: (callback: (lang: string) => void) => () => void;
  };

  /**
   * Get current active language code ('ru', 'en', etc.).
   */
  getLanguage(): string;

  /**
   * Subscribe to language change events.
   */
  onLanguageChange(callback: (lang: string) => void): () => void;

  /**
   * Register translation dictionaries for a plugin.
   */
  registerLocales(pluginId: string, locales: Record<string, Record<string, string>>): void;

  /**
   * Register a full core UI language pack.
   */
  registerLanguagePack(pack: LanguagePackDef): void;
}

export interface SysInfoData {
  hostId: string;
  hostName: string;
  os: string;
  platform: string;
  arch: string;
  uptimeSeconds: number;
  cpu: {
    cores: number;
    usagePercent: number;
    model?: string;
  };
  memory: {
    totalBytes: number;
    usedBytes: number;
    freeBytes: number;
    usedPercent: number;
  };
  disks: Array<{
    mountPoint: string;
    totalBytes: number;
    freeBytes: number;
    usedBytes: number;
    usedPercent: number;
  }>;
  collectedAt: string;
}

export interface SysInfoState {
  activeNodeId: string;
  activeNodeName: string;
  metrics: SysInfoData | null;
  history: SysInfoData[];
  error: string | null;
  loading: boolean;
  lastUpdated: number;
}

export interface SysInfoAPI {
  get(serverId?: string): SysInfoData | null;
  getState(): SysInfoState;
  refresh(): Promise<SysInfoData>;
  setActiveNode(id: string, name: string): void;
  subscribe(callback: (state: SysInfoState) => void): () => void;
  formatBytes(bytes: number, decimals?: number): string;
  formatUptime(seconds: number): string;
}

export interface TelemetryAPI {
  captureError(err: Error, context?: Record<string, any>): void;
  log(action: string, details?: Record<string, any>, severity?: 'info' | 'warn' | 'critical'): void;
}

export interface SSHHost {
  id: string;
  name: string;
  host: string;
  port: number;
  user: string;
  authType: 'password' | 'private_key' | 'vault';
  identityId?: string;
  password?: string;
  privateKey?: string;
  passphrase?: string;
  jumpHostId?: string;
  defaultPath?: string;
  tags?: string[];
  createdAt?: string;
}

export interface SSHHostService {
  list(): SSHHost[];
  get(id: string): SSHHost | undefined;
  save(host: SSHHost): Promise<void>;
  delete(id: string): Promise<void>;
  fetchFromServer(): Promise<SSHHost[]>;
  reload(): Promise<SSHHost[]>;
  getLastActiveHostId(): string | null;
  setLastActiveHostId(id: string): void;
  getLastSftpPath(hostId: string): string;
  setLastSftpPath(hostId: string, path: string): void;
  subscribe(listener: (hosts: SSHHost[]) => void): () => void;
  exportOpenSSH(): Promise<string>;
  importOpenSSH(content: string): Promise<any>;
  exportPortableSecrets(passphrase: string): Promise<Blob>;
  importPortableSecrets(file: Blob, passphrase: string): Promise<any>;
}

export interface VanillaDropdownOption {
  value: string | number;
  label: string;
  subtitle?: string;
  group?: string;
  icon?: any;
  badge?: string;
  badgeColor?: 'default' | 'green' | 'blue' | 'purple' | 'amber' | 'rose' | string;
  badgeVariant?: 'default' | 'success' | 'warning' | 'danger' | 'info';
  statusDot?: VanillaStatusDotType;
  secondaryText?: string;
  disabled?: boolean;
}

export interface VanillaDropdownConfig {
  options: VanillaDropdownOption[];
  value?: string | number | null;
  onChange?: (val: any, opt?: VanillaDropdownOption) => void;
  placeholder?: string;
  accentColor?: string;
  searchable?: boolean;
  searchPlaceholder?: string;
  label?: string;
  description?: string;
  error?: string;
  disabled?: boolean;
  size?: 'sm' | 'md';
  className?: string;
  menuClassName?: string;
  clearable?: boolean;
  accentColor?: string;
}

export interface VanillaDropdownController {
  getValue: () => string | number | null | undefined;
  setValue: (value: string | number | null) => void;
  setOptions: (options: VanillaDropdownOption[]) => void;
  setError: (error: string | undefined) => void;
  setDisabled: (disabled: boolean) => void;
  destroy: () => void;
}

export interface VanillaCheckboxConfig {
  checked?: boolean;
  indeterminate?: boolean;
  onChange?: (checked: boolean) => void;
  label?: string;
  description?: string;
  size?: 'sm' | 'md';
  disabled?: boolean;
  className?: string;
  id?: string;
}

export interface VanillaCheckboxController {
  getChecked: () => boolean;
  setChecked: (checked: boolean) => void;
  setIndeterminate: (indeterminate: boolean) => void;
  setDisabled: (disabled: boolean) => void;
  destroy: () => void;
}

export interface VanillaToggleConfig {
  checked?: boolean;
  onChange?: (checked: boolean) => void;
  label?: string;
  description?: string;
  size?: 'sm' | 'md';
  disabled?: boolean;
  className?: string;
}

export interface VanillaToggleController {
  getChecked: () => boolean;
  setChecked: (checked: boolean) => void;
  setDisabled: (disabled: boolean) => void;
  destroy: () => void;
}

export interface VanillaScrollAreaConfig {
  orientation?: 'vertical' | 'horizontal' | 'both';
  maxHeight?: string | number;
  minHeight?: string | number;
  height?: string | number;
  horizontalWheel?: boolean;
  fillHeight?: boolean;
  className?: string;
  contentClassName?: string;
}

export interface VanillaScrollAreaController {
  contentEl: HTMLElement;
  destroy: () => void;
}

export interface VanillaModalConfig {
  id?: string;
  title?: string;
  subtitle?: string;
  badgeText?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'xxl' | 'fullscreen';
  height?: 'auto' | 'fixed' | 'full';
  allowMaximize?: boolean;
  defaultMaximized?: boolean;
  closeOnBackdrop?: boolean;
  closeOnEscape?: boolean;
  scrollable?: boolean;
  orientation?: 'vertical' | 'horizontal' | 'both';
  bodyClassName?: string;
  footerJustify?: 'between' | 'end' | 'start';
  showFooter?: boolean;
  onClose?: () => void;
}

export interface VanillaModalController {
  bodyEl: HTMLElement;
  subHeaderEl: HTMLElement;
  headerActionsEl: HTMLElement;
  footerEl: HTMLElement;
  setTitle: (title: string) => void;
  setSubtitle: (subtitle?: string) => void;
  setShowFooter: (show: boolean) => void;
  close: () => void;
  destroy: () => void;
}

export interface VanillaActionButton {
  id?: string;
  label?: string;
  html?: string;
  title?: string;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'xs' | 'sm' | 'md' | 'lg';
  disabled?: boolean;
  className?: string;
  onClick?: () => void;
}

export interface VanillaBadgeSpec {
  text: string;
  variant?: 'success' | 'warning' | 'error' | 'info' | 'accent' | 'neutral';
  size?: 'xs' | 'sm' | 'md';
  className?: string;
}

export interface VanillaRichCell {
  text?: string;
  html?: string;
  badge?: VanillaBadgeSpec;
  statusDot?: {
    status:
      | 'online'
      | 'connected'
      | 'offline'
      | 'disconnected'
      | 'warning'
      | 'warn'
      | 'connecting'
      | 'error'
      | 'idle'
      | 'neutral'
      | 'green'
      | 'amber'
      | 'red'
      | 'gray';
    title?: string;
    pulse?: boolean;
    size?: 'xs' | 'sm' | 'md';
  };
  actions?: VanillaActionButton[];
}

export type VanillaCellValue = string | number | boolean | null | undefined | HTMLElement | VanillaRichCell;

export interface VanillaTableSortState {
  key: string;
  direction: 'asc' | 'desc';
}

export interface VanillaTableColumn<T = any> {
  key: string;
  label: string;
  labelHtml?: string;
  align?: 'left' | 'center' | 'right';
  width?: string | number;
  hideBelow?: 'sm' | 'md' | 'lg';
  sortable?: boolean;
  sortValue?: (row: T) => string | number | null | undefined;
  headerClassName?: string;
  cellClassName?: string;
  render?: (row: T, index: number) => VanillaCellValue;
}

export interface VanillaTableConfig<T = any> {
  columns: VanillaTableColumn<T>[];
  data: T[];
  rowKey?: string | ((row: T, index: number) => string | number);
  loading?: boolean;
  loadingText?: string;
  emptyTitle?: string;
  emptyDescription?: string;
  stickyHeader?: boolean;
  dense?: boolean;
  striped?: boolean;
  bordered?: boolean;
  maxHeight?: string | number;
  minHeight?: string | number;
  height?: string | number;
  fillHeight?: boolean;
  orientation?: 'vertical' | 'horizontal' | 'both';
  horizontalWheel?: boolean;
  selectable?: boolean;
  selectedKeys?: Array<string | number>;
  onSelectionChange?: (keys: Array<string | number>) => void;
  isRowSelectable?: (row: T, index: number) => boolean;
  defaultSort?: VanillaTableSortState | null;
  onSortChange?: (sort: VanillaTableSortState | null) => void;
  activeRowKey?: string | number | null;
  highlightRow?: (row: T, index: number) => boolean;
  rowClassName?: string | ((row: T, index: number) => string);
  onRowClick?: (row: T, index: number) => void;
  onRowDoubleClick?: (row: T, index: number) => void;
  afterRender?: (rootEl: HTMLElement) => void;
  className?: string;
}

export interface VanillaTableController<T = any> {
  update: (partial: Partial<VanillaTableConfig<T>>) => void;
  setRows: (data: T[]) => void;
  setLoading: (loading: boolean) => void;
  getSelectedKeys: () => Array<string | number>;
  setSelectedKeys: (keys: Array<string | number>) => void;
  getElement: () => HTMLElement;
  destroy: () => void;
}

export interface VanillaListItem {
  id?: string | number;
  leading?: VanillaCellValue;
  title?: string;
  titleHtml?: string;
  subtitle?: string;
  subtitleHtml?: string;
  meta?: string;
  metaHtml?: string;
  badges?: VanillaBadgeSpec[];
  actions?: Array<Omit<VanillaActionButton, 'onClick'> & { onClick?: (item: VanillaListItem) => void }>;
  footer?: string | HTMLElement | { html: string };
  tone?: 'default' | 'accent' | 'success' | 'warning' | 'error';
  active?: boolean;
  interactive?: boolean;
  disabled?: boolean;
  className?: string;
  onClick?: (item: VanillaListItem) => void;
}

export interface VanillaListConfig {
  items: VanillaListItem[];
  variant?: 'rows' | 'cards';
  dense?: boolean;
  bordered?: boolean;
  scrollable?: boolean;
  maxHeight?: string | number;
  minHeight?: string | number;
  height?: string | number;
  fillHeight?: boolean;
  orientation?: 'vertical' | 'horizontal' | 'both';
  horizontalWheel?: boolean;
  loading?: boolean;
  loadingText?: string;
  emptyTitle?: string;
  emptyDescription?: string;
  afterRender?: (rootEl: HTMLElement) => void;
  className?: string;
}

export interface VanillaListController {
  update: (partial: Partial<VanillaListConfig>) => void;
  setItems: (items: VanillaListItem[]) => void;
  setLoading: (loading: boolean) => void;
  getElement: () => HTMLElement;
  destroy: () => void;
}

export interface VanillaConfirmConfig {
  title?: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: 'danger' | 'warning' | 'primary';
}

export interface VanillaPromptConfig {
  title?: string;
  message?: string;
  label?: string;
  placeholder?: string;
  defaultValue?: string;
  multiline?: boolean;
  rows?: number;
  type?: 'text' | 'password' | 'email' | 'url' | 'number';
  required?: boolean;
  requiredMessage?: string;
  validate?: (value: string) => string | undefined | null | Promise<string | undefined | null>;
  confirmText?: string;
  cancelText?: string;
  variant?: 'primary' | 'danger' | 'warning';
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'xxl' | 'fullscreen';
}

export interface VanillaInputConfig {
  id?: string;
  value?: string;
  label?: string;
  description?: string;
  error?: string;
  placeholder?: string;
  type?: 'text' | 'password' | 'email' | 'url' | 'number' | 'search';
  peekable?: boolean;
  copyable?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  className?: string;
  onChange?: (value: string) => void;
  onEnter?: (value: string) => void;
}

export interface VanillaInputController {
  getValue: () => string;
  setValue: (value: string) => void;
  setError: (error?: string) => void;
  setDisabled: (disabled: boolean) => void;
  focus: () => void;
  destroy: () => void;
}

export interface VanillaTextareaConfig {
  id?: string;
  value?: string;
  label?: string;
  description?: string;
  error?: string;
  placeholder?: string;
  rows?: number;
  disabled?: boolean;
  readOnly?: boolean;
  className?: string;
  onChange?: (value: string) => void;
}

export interface VanillaTextareaController {
  getValue: () => string;
  setValue: (value: string) => void;
  setError: (error?: string) => void;
  setDisabled: (disabled: boolean) => void;
  focus: () => void;
  destroy: () => void;
}

export interface VanillaSearchInputConfig {
  value?: string;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  inputClassName?: string;
  onChange?: (value: string) => void;
  onClear?: () => void;
}

export interface VanillaSearchInputController {
  getValue: () => string;
  setValue: (value: string) => void;
  setDisabled: (disabled: boolean) => void;
  focus: () => void;
  destroy: () => void;
}

export interface VanillaButtonConfig {
  label?: string;
  html?: string;
  iconHtml?: string;
  rightIconHtml?: string;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'xs' | 'sm' | 'md' | 'lg';
  loading?: boolean;
  disabled?: boolean;
  title?: string;
  type?: 'button' | 'submit' | 'reset';
  className?: string;
  onClick?: () => void;
}

export interface VanillaButtonController {
  setLabel: (label: string) => void;
  setLoading: (loading: boolean) => void;
  setDisabled: (disabled: boolean) => void;
  setVariant: (variant: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger') => void;
  destroy: () => void;
}

export interface VanillaCopyButtonConfig {
  value: string | (() => string);
  label?: string;
  copiedLabel?: string;
  title?: string;
  copiedTitle?: string;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'icon';
  size?: 'xs' | 'sm' | 'md' | 'lg';
  disabled?: boolean;
  className?: string;
  onCopied?: (text: string) => void;
}

export interface VanillaCopyButtonController {
  setValue: (value: string | (() => string)) => void;
  setDisabled: (disabled: boolean) => void;
  destroy: () => void;
}

export interface VanillaFormFieldConfig {
  label?: string;
  required?: boolean;
  hint?: string;
  description?: string;
  error?: string;
  rightSlotHtml?: string;
  htmlFor?: string;
  className?: string;
}

export interface VanillaFormFieldController {
  contentEl: HTMLElement;
  setLabel: (label?: string) => void;
  setError: (error?: string) => void;
  setHint: (hint?: string) => void;
  destroy: () => void;
}

export type VanillaStatusBadgeVariant = 'success' | 'warning' | 'error' | 'critical' | 'info' | 'accent' | 'neutral';
export type VanillaStatusDotType =
  | 'online'
  | 'connected'
  | 'offline'
  | 'disconnected'
  | 'warning'
  | 'warn'
  | 'connecting'
  | 'error'
  | 'idle'
  | 'neutral'
  | 'green'
  | 'amber'
  | 'red'
  | 'gray';

export interface VanillaStatusBadgeConfig {
  text: string;
  status?: VanillaStatusBadgeVariant;
  size?: 'xs' | 'sm' | 'md';
  dot?: boolean | VanillaStatusDotType;
  count?: number | string;
  iconHtml?: string;
  className?: string;
}

export interface VanillaStatusBadgeController {
  update: (partial: Partial<VanillaStatusBadgeConfig>) => void;
  setStatus: (status: VanillaStatusBadgeVariant, text?: string) => void;
  destroy: () => void;
}

export interface VanillaStatusDotConfig {
  status?: VanillaStatusDotType;
  size?: 'xs' | 'sm' | 'md';
  pulse?: boolean;
  ping?: boolean;
  title?: string;
  className?: string;
}

export interface VanillaStatusDotController {
  setStatus: (status: VanillaStatusDotType, title?: string) => void;
  update: (partial: Partial<VanillaStatusDotConfig>) => void;
  destroy: () => void;
}

export interface VanillaPillTabItem {
  id: string;
  label: string;
  iconHtml?: string;
  badge?: string | number;
  badgeColor?: 'accent' | 'red' | 'amber' | 'emerald' | 'gray';
  statusDot?: VanillaStatusDotType;
  disabled?: boolean;
}

export interface VanillaPillTabsConfig {
  items: VanillaPillTabItem[];
  activeId: string;
  variant?: 'files' | 'filters' | 'dock' | 'segmented';
  size?: 'sm' | 'md';
  className?: string;
  onChange?: (id: string) => void;
}

export interface VanillaPillTabsController {
  setActiveId: (id: string) => void;
  setItems: (items: VanillaPillTabItem[]) => void;
  destroy: () => void;
}

export interface VanillaCalloutConfig {
  variant?: 'info' | 'success' | 'warning' | 'error' | 'critical' | 'accent' | 'neutral';
  title?: string;
  message?: string;
  html?: string;
  actions?: VanillaActionButton[];
  closable?: boolean;
  onClose?: () => void;
  className?: string;
}

export interface VanillaCalloutController {
  update: (partial: Partial<VanillaCalloutConfig>) => void;
  destroy: () => void;
}

export interface VanillaEmptyStateConfig {
  title?: string;
  description?: string;
  iconHtml?: string;
  loading?: boolean;
  loadingText?: string;
  bordered?: boolean;
  actions?: VanillaActionButton[];
  className?: string;
}

export interface VanillaEmptyStateController {
  update: (partial: Partial<VanillaEmptyStateConfig>) => void;
  setLoading: (loading: boolean) => void;
  destroy: () => void;
}

export type VanillaProgressBarVariant = 'accent' | 'success' | 'warning' | 'error' | 'info' | 'auto';
export type VanillaStatCardTone = 'neutral' | 'accent' | 'success' | 'warning' | 'error' | 'info';

export interface VanillaProgressBarConfig {
  value: number;
  max?: number;
  label?: string;
  valueLabel?: string;
  showValue?: boolean;
  variant?: VanillaProgressBarVariant;
  size?: 'xs' | 'sm' | 'md';
  warnThreshold?: number;
  criticalThreshold?: number;
  className?: string;
}

export interface VanillaProgressBarController {
  setValue: (value: number, valueLabel?: string) => void;
  update: (partial: Partial<VanillaProgressBarConfig>) => void;
  destroy: () => void;
}

export interface VanillaStatCardConfig {
  label: string;
  value: string | number;
  iconHtml?: string;
  subtitle?: string;
  metaLeft?: string;
  metaRight?: string;
  tone?: VanillaStatCardTone;
  progress?: number;
  progressVariant?: VanillaProgressBarVariant;
  dense?: boolean;
  interactive?: boolean;
  onClick?: () => void;
  className?: string;
}

export interface VanillaStatCardController {
  update: (partial: Partial<VanillaStatCardConfig>) => void;
  destroy: () => void;
}

export interface VanillaFilterBarConfig {
  searchValue?: string;
  searchPlaceholder?: string;
  onSearchChange?: (value: string) => void;
  tabs?: VanillaPillTabItem[];
  activeTabId?: string;
  onTabChange?: (id: string) => void;
  countText?: string;
  actions?: VanillaActionButton[];
  className?: string;
}

export interface VanillaFilterBarController {
  setSearchValue: (value: string) => void;
  setActiveTabId: (id: string) => void;
  setCountText: (text: string) => void;
  update: (partial: Partial<VanillaFilterBarConfig>) => void;
  destroy: () => void;
}

export interface VanillaCodeBlockConfig {
  code: string;
  title?: string;
  language?: string;
  copyable?: boolean;
  wrap?: boolean;
  maxHeight?: string | number;
  showLineNumbers?: boolean;
  highlightPrefix?: string;
  variant?: 'default' | 'error' | 'warning';
  className?: string;
}

export interface VanillaCodeBlockController {
  setCode: (code: string) => void;
  update: (partial: Partial<VanillaCodeBlockConfig>) => void;
  destroy: () => void;
}

export interface VanillaCollapsibleConfig {
  title: string;
  subtitle?: string;
  badgeText?: string;
  iconHtml?: string;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  variant?: 'card' | 'subtle' | 'ghost';
  dense?: boolean;
  className?: string;
  bodyClassName?: string;
}

export interface VanillaCollapsibleController {
  contentEl: HTMLElement;
  setOpen: (open: boolean) => void;
  isOpen: () => boolean;
  update: (partial: Partial<VanillaCollapsibleConfig>) => void;
  destroy: () => void;
}

export interface FleetServerNode {
  id: string;
  name: string;
  group?: string;
  tags?: string[];
  connection?: {
    ssh?: { enabled?: boolean; host?: string; port?: number; user?: string; identity?: string };
    agent?: { enabled?: boolean; url?: string; vaultSecret?: string };
  };
}

export interface FleetManagerService {
  getServers(): FleetServerNode[];
  getActiveServer(): FleetServerNode;
  switchServer(id: string): void;
  pingServer(id: string): Promise<{ status: string; ms: number | null; error?: string }>;
  openBatchInstall(serverIds?: string[]): void;
}

export interface UIAPI {
  toast(message: string, type?: 'info' | 'success' | 'error' | 'warning', title?: string): void;
  confirm(config: VanillaConfirmConfig): Promise<boolean>;
  prompt(config: VanillaPromptConfig): Promise<string | null>;
  renderDropdown(container: HTMLElement, config: VanillaDropdownConfig): VanillaDropdownController;
  renderCheckbox(container: HTMLElement, config: VanillaCheckboxConfig): VanillaCheckboxController;
  renderToggle(container: HTMLElement, config: VanillaToggleConfig): VanillaToggleController;
  renderScrollArea(container: HTMLElement, config?: VanillaScrollAreaConfig): VanillaScrollAreaController;
  renderModal(config: VanillaModalConfig): VanillaModalController;
  renderTable<T = any>(container: HTMLElement, config: VanillaTableConfig<T>): VanillaTableController<T>;
  renderList(container: HTMLElement, config: VanillaListConfig): VanillaListController;
  renderInput(container: HTMLElement, config?: VanillaInputConfig): VanillaInputController;
  renderTextarea(container: HTMLElement, config?: VanillaTextareaConfig): VanillaTextareaController;
  renderSearchInput(container: HTMLElement, config?: VanillaSearchInputConfig): VanillaSearchInputController;
  renderButton(container: HTMLElement, config?: VanillaButtonConfig): VanillaButtonController;
  renderCopyButton(container: HTMLElement, config: VanillaCopyButtonConfig): VanillaCopyButtonController;
  renderFormField(container: HTMLElement, config?: VanillaFormFieldConfig): VanillaFormFieldController;
  renderStatusBadge(container: HTMLElement, config: VanillaStatusBadgeConfig): VanillaStatusBadgeController;
  renderStatusDot(container: HTMLElement, config?: VanillaStatusDotConfig): VanillaStatusDotController;
  renderPillTabs(container: HTMLElement, config: VanillaPillTabsConfig): VanillaPillTabsController;
  renderCallout(container: HTMLElement, config: VanillaCalloutConfig): VanillaCalloutController;
  renderEmptyState(container: HTMLElement, config?: VanillaEmptyStateConfig): VanillaEmptyStateController;
  renderProgressBar(container: HTMLElement, config: VanillaProgressBarConfig): VanillaProgressBarController;
  renderStatCard(container: HTMLElement, config: VanillaStatCardConfig): VanillaStatCardController;
  renderFilterBar(container: HTMLElement, config?: VanillaFilterBarConfig): VanillaFilterBarController;
  renderCodeBlock(container: HTMLElement, config: VanillaCodeBlockConfig): VanillaCodeBlockController;
  renderCollapsible(container: HTMLElement, config: VanillaCollapsibleConfig): VanillaCollapsibleController;
}

export interface LogEntryItem {
  id: string;
  timestamp: string;
  level: 'crit' | 'error' | 'warn' | 'info' | 'debug' | string;
  source: string;
  message: string;
  raw?: string;
  stream?: 'stdout' | 'stderr';
}

export interface OpenLogStreamOptions {
  id?: string;
  title?: string;
  source?: string;
  cmd: string;
  hostId?: string;
  sudo?: boolean;
  tail?: number;
}

export interface LogStreamSession {
  id: string;
  title: string;
  source: string;
  cmd: string;
  hostId?: string;
  sudo?: boolean;
  tail?: number;
  status: 'connecting' | 'connected' | 'paused' | 'error' | 'closed';
  errorMessage?: string;
  entries: LogEntryItem[];
}

export interface LogsAPI {
  openStream(options: OpenLogStreamOptions): string;
  closeStream(id: string): void;
  getSessions(): LogStreamSession[];
  clear(id: string): void;
  reconnect(id: string): void;
  subscribe(callback: (sessions: LogStreamSession[], activeId: string) => void): () => void;
}

export interface ConfigStudioAPI {
  // UI Panels & Customization
  registerToolbarButton(btn: ToolbarButtonDef): void;
  registerContextMenu(item: ContextMenuItemDef): () => void;
  contextMenu: ContextMenuAPI;
  registerSplitPanel(panel: SplitPanelDef): void;
  toggleSplitPanel(panelDef: Partial<SplitPanelDef> & { id: string }): void;
  registerSplitWebview(def: SplitWebviewDef): void;
  toggleSplitWebview(id: string, updates?: Partial<SplitWebviewDef>): void;
  closeSplitWebview(id?: string): void;
  reloadSplitWebview(id?: string): void;
  setActiveSplitPanel(panelId: string): void;
  registerBottomPanel(panel: BottomPanelDef): void;
  toggleBottomPanel(panelDef: Partial<BottomPanelDef> & { id: string }): void;
  registerHeaderItem(item: HeaderItemDef): void;

  // Editor & Document Access
  getActiveFile(): OpenFile | null;
  getActiveContent(): string;
  setActiveContent(content: string): void;
  openFile(path: string, options?: OpenFileOptions): Promise<void>;
  createFile(path: string, content?: string): Promise<void>;
  refreshFiles(): Promise<void>;
  openCustomTab(tab: CustomTabDef): Promise<void>;

  // File System & Batch Operations
  fs: FsAPI;
  batchReadFiles(options: BatchReadOptions): Promise<BatchReadResult>;
  sftpBatchRead(options: SFTPBatchReadOptions): Promise<SFTPBatchReadResult>;

  // Native SSH / SFTP Integration
  openTerminal(host?: SSHHost | any): void;
  openSftp(host?: SSHHost | any): void;
  ssh: SSHHostService;

  // Monaco Editor & Language Extensions
  getMonaco(): any;
  getEditor(): any;
  registerCompletionProvider(language: string, provider: any): any;
  registerOutlineProvider(provider: OutlineProvider): void;

  // Host Commands & Background Processes
  exec(req: ExecRequest): Promise<ExecResponse>;
  targets: TargetsAPI;
  startProcess(req: StartProcessRequest): Promise<ProcessInfo>;
  stopProcess(processId: string): Promise<void>;

  // Inter-Plugin RPC & Services
  services: InterPluginServicesAPI;

  // Secure OS Keychain & Secrets Vault
  secrets: SecretsAPI;

  // Localization & Translations
  i18n: I18nAPI;
  getLanguage(): string;

  // Hardware Telemetry & Monitoring (Core v2.1+)
  sysinfo: SysInfoAPI;

  // Observability & Telemetry
  telemetry: TelemetryAPI;

  // Structured Log Streaming Service (Core v2.3.5+)
  logs: LogsAPI;

  // Plugin Settings & Configuration
  registerPluginSettings(pluginId: string, def: { render: (container: HTMLElement) => void } | ((container: HTMLElement) => void)): void;
  getPluginSettings(pluginId: string): Promise<Record<string, any>>;
  savePluginSettings(pluginId: string, settings: Record<string, any>): Promise<void>;

  // UI & Design System (@config-studio/ui)
  ui: UIAPI;

  // System & Helpers
  showNotification(message: string, type?: 'info' | 'success' | 'error' | 'warning'): void;
  showToast(message: string, type?: 'info' | 'success' | 'error' | 'warning'): void;
  setRemoteEndpoint(url: string | null, token?: string): void;
  onFileOpen(callback: (file: OpenFile) => void): void;
  onFileSave(callback: (file: OpenFile) => void): void;
}

declare global {
  interface Window {
    ConfigStudio?: ConfigStudioAPI;
  }
}

/** Return the active ConfigStudio runtime bridge when running inside the Core sandbox or Node tests. */
export declare function getCS(): ConfigStudioAPI | undefined;
/** Return the ConfigStudio runtime bridge or throw when accessed outside Core. */
export declare function requireCS(): ConfigStudioAPI;
/** Escape HTML special characters for safe interpolation into template fragments. */
export declare function escapeHtml(value: unknown): string;
/** Wrap a string safely in POSIX single quotes for remote or local shell commands. */
export declare function shellQuote(value: unknown): string;
/** Encode a UTF-8 string into Base64 across both browser and Node environments. */
export declare function encodeUtf8Base64(text: string): string;
/** Decode a Base64 string back into UTF-8 across both browser and Node environments. */
export declare function decodeUtf8Base64(base64: string): string;
