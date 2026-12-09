/* eslint-disable */
// types/utils.d.ts — 核心网络层、全局状态、Behaviors 与 Utils 模块类型声明

export interface NormalizeConfig {
  errField?: string;
  errOkValues?: Array<number | string>;
  codeField?: string;
  codeOkValues?: Array<number | string>;
  needLoginCodes?: Array<number | string>;
  msgFields?: string[];
  dataField?: string;
}

export interface NormalizedResponse<T = any> {
  ok: boolean;
  data: T | null;
  msg: string;
  raw?: any;
  err?: any;
  needLogin: boolean;
}

export interface SafeCallOptions {
  config?: NormalizeConfig;
  onToast?: (title: string) => void;
  silent?: boolean;
  errorMsg?: string;
}

export interface HttpRequestConfig {
  url: string;
  data?: any;
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  header?: Record<string, string>;
  skipAuth?: boolean;
  timeout?: number;
  silent?: boolean;
}

export interface HttpRequestOptions {
  header?: Record<string, string>;
  timeout?: number;
  skipAuth?: boolean;
  silent?: boolean;
}

export interface HttpClient {
  request<T = any>(config: HttpRequestConfig): Promise<T>;
  get<T = any>(url: string, params?: Record<string, any>, opts?: HttpRequestOptions): Promise<T>;
  post<T = any>(url: string, data?: any, opts?: HttpRequestOptions): Promise<T>;
  put<T = any>(url: string, data?: any, opts?: HttpRequestOptions): Promise<T>;
  del<T = any>(url: string, data?: any, opts?: HttpRequestOptions): Promise<T>;
}

export interface CreateHttpOptions {
  tokenHeader?: string;
  getToken?: () => string;
  baseHeader?: Record<string, string>;
  onUnauthorized?: () => void;
  isUnauthorizedBody?: (data: any) => boolean;
  onError?: (msg?: string) => void;
  onMetrics?: (metric: {
    url: string;
    method: string;
    statusCode: number;
    durMs: number;
    ok: boolean;
    unauthorizedBody?: boolean;
    networkFail?: boolean;
    skipAuth?: boolean;
    errMsg?: string;
  }) => void;
  timeout?: number;
  noCache?: boolean;
  silentStatuses?: number[];
}

export declare function createHttp(baseUrl: string, options?: CreateHttpOptions): HttpClient;

export declare function isNeedLogin(res: any, config?: NormalizeConfig): boolean;
export declare function handleRes<T = any>(res: any, config?: NormalizeConfig): NormalizedResponse<T>;
export declare function safeCall<T = any>(promise: Promise<any>, options?: SafeCallOptions): Promise<NormalizedResponse<T>>;

export interface TokenManager {
  getToken(): string;
  setToken(token: string): void;
  clearToken(): void;
  hasToken(): boolean;
  whenReady(timeoutMs?: number): Promise<string>;
  ensureToken(loginFn: () => Promise<string>): Promise<string>;
}
export declare function createTokenManager(options?: { storageKey?: string }): TokenManager;

export type HulianThemeKey = 'default' | 'champagne' | 'forest' | 'terracotta';
export type HulianColorMode = 'light' | 'dark';

export interface HulianStore {
  openid: string;
  token: string;
  isBindMobile: boolean;
  isPerfectInfo: boolean;
  userInfo: Record<string, any>;
  readonly isLogin: boolean;
  theme: HulianThemeKey;
  colorMode: HulianColorMode;
  readonly isDark: boolean;
  readonly themePrimary: string;
  readonly themeClass: string;
  tabbarSelected: number;
  bottomLiftHeight: number;
  setAuth(payload: Partial<{ openid: string; token: string; isBindMobile: boolean; isPerfectInfo: boolean; userInfo: Record<string, any> }>): void;
  clearAuth(): void;
  setTheme(themeKey: HulianThemeKey): void;
  setColorMode(mode: HulianColorMode): void;
  toggleColorMode(): void;
  setTabbarSelected(index: number): void;
  setDevice(info: Record<string, any>): void;
  setEnv(info: Record<string, any>): void;
}

export interface TimerBag {
  set(name: string, fn: () => void, ms: number): any;
  interval(name: string, fn: () => void, ms: number): any;
  clear(name: string): void;
  clearAll(): void;
  readonly size: number;
}

export interface FontDescriptorInput {
  family: string;
  file?: string;
  url?: string;
  weight?: string;
  style?: string;
}

export declare namespace HulianUtils {
  // utils/util.js
  function padZero(n: number | string): string;
  function formatTime(date?: Date | number | string, fmt?: string): string;
  function uuid(): string;
  function isPhone(str: string): boolean;
  function trimInvisible(val: any): any;
  function debounce<T extends (...args: any[]) => any>(fn: T, wait?: number): (...args: Parameters<T>) => void;
  function throttle<T extends (...args: any[]) => any>(fn: T, wait?: number): (...args: Parameters<T>) => void;
  function rpx2px(rpx: number, windowWidth?: number): number;

  // utils/url.js
  function absUrl(url: string, serverUrl?: string): string;

  // utils/fontLoader.js
  function normalizeFontBase(baseUrl: string, subPath?: string): string;
  function buildFontSources(
    fonts: FontDescriptorInput[],
    baseUrl: string,
    subPath?: string
  ): Array<{ family: string; weight: string; style: string; source: string }>;
  function loadFontFaces(
    fonts: FontDescriptorInput[],
    options?: { baseUrl?: string; subPath?: string; global?: boolean; wxApi?: any }
  ): Promise<boolean>;

  // utils/qrcode.js
  function createQrMatrix(text: string, correctLevel?: number): boolean[][];
  function qrToSvgDataUri(
    text: string,
    options?: { correctLevel?: 'L' | 'M' | 'Q' | 'H' | number; margin?: number; colorDark?: string; colorLight?: string }
  ): string;

  // utils/asyncGuards.js
  type UnwrapPromise<T> = T extends PromiseLike<infer U> ? U : T;
  function withTimeout<T>(promise: Promise<T>, ms: number, fallback?: T): Promise<T>;
  function withLock<T extends (...args: any[]) => Promise<any>>(fn: T): (...args: Parameters<T>) => Promise<UnwrapPromise<ReturnType<T>> | undefined>;
  function createDelayedLoading(options?: { title?: string; delayMs?: number; mask?: boolean }): { start(): void; dispose(): void };
  function createTimerBag(): TimerBag;

  // utils/singleFlight.js & waitFor.js
  function singleFlight<T extends (...args: any[]) => Promise<any>>(fn: T): T;
  function waitFor(predicate: () => boolean, opts?: { interval?: number; timeout?: number }): Promise<void>;

  // utils/memCache.js
  function createMemCache<T = any>(options?: { ttlMs?: number; maxEntries?: number }): {
    get(key: string): T | undefined;
    set(key: string, value: T, ttlMs?: number): T;
    getOrFetch(key: string, fetcher: () => Promise<T>, opts?: { ttlMs?: number; shouldCache?: (val: T) => boolean }): Promise<T>;
    invalidate(prefix?: string): void;
    clear(): void;
    readonly size: number;
  };

  // utils/scrollLock.js
  interface ScrollLockController {
    lockCount: number;
    readonly locked: boolean;
    lock(): void;
    unlock(): void;
    reset(): void;
    subscribe(listener: (locked: boolean) => void): () => void;
    bindScrollContext(ctx: { scrollEnabled?: boolean; [key: string]: any }): () => void;
  }

  // utils/safeNav.js
  function createSafeNavigator(options?: { tabPages?: string[]; dedupMs?: number; maxDepth?: number; homeTab?: string }): {
    go(url: string): void;
    goBackOrHome(delta?: number): void;
    createGuard(loginUrl: string, checkFn: () => boolean): (targetUrl: string) => boolean;
  };

  // utils/matchRoute.js
  interface MatchRouteDynamicRule {
    re: RegExp;
    page: (match: RegExpExecArray) => string;
    query?: (match: RegExpExecArray) => string;
  }
  interface MatchRouteConfig {
    rootTab?: string;
    tabRouteToPage?: Record<string, string>;
    registeredPages?: string[] | Set<string>;
    dynamicRoutes?: MatchRouteDynamicRule[];
    routeAlias?: Record<string, string>;
  }
  interface ResolvedAppRoute {
    url: string;
    tab: boolean;
  }
  function resolveAppRoute(route: string, config?: MatchRouteConfig): ResolvedAppRoute | null;
  function navByRoute(route: string, config?: MatchRouteConfig): void;
  function pageUrl(key: string, query?: string): string;

  // utils/serverTime.js
  function createServerTime(options?: { probeUrl?: string; skewThresholdMs?: number; maxRttMs?: number }): {
    check(): Promise<{ status: 'ok' | 'skewed' | 'unknown'; offsetMs: number }>;
    now(): number;
    getOffsetMs(): number;
    isSkewed(): boolean;
    hasChecked(): boolean;
    reset(): void;
  };
}
