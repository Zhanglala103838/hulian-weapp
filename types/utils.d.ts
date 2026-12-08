/* eslint-disable */
// types/utils.d.ts — 核心网络层、全局状态、Behaviors 与 Utils 模块类型声明

export interface NormalizedResponse<T = any> {
  ok: boolean;
  data: T | null;
  msg: string;
  raw?: any;
}

export interface HttpRequestOptions {
  header?: Record<string, string>;
  timeout?: number;
  skipAuth?: boolean;
  bustCache?: boolean;
}

export interface HttpClient {
  request<T = any>(method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH', url: string, data?: any, opts?: HttpRequestOptions): Promise<T>;
  get<T = any>(url: string, params?: Record<string, any>, opts?: HttpRequestOptions): Promise<T>;
  post<T = any>(url: string, data?: any, opts?: HttpRequestOptions): Promise<T>;
  put<T = any>(url: string, data?: any, opts?: HttpRequestOptions): Promise<T>;
  del<T = any>(url: string, data?: any, opts?: HttpRequestOptions): Promise<T>;
}

export interface CreateHttpOptions {
  getToken?: () => string;
  onUnauthorized?: (res: any) => void;
  timeout?: number;
  defaultHeaders?: Record<string, string>;
  onMetric?: (metric: { url: string; method: string; statusCode: number; durationMs: number; ok: boolean }) => void;
}

export declare function createHttp(baseUrl: string, options?: CreateHttpOptions): HttpClient;

export declare function handleRes<T = any>(res: any, cfg?: { mainOkErr?: number; subOkCodes?: number[] }): NormalizedResponse<T>;
export declare function safeCall<T = any>(promise: Promise<any>, cfg?: { mainOkErr?: number; subOkCodes?: number[] }): Promise<NormalizedResponse<T>>;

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
  }

  // utils/safeNav.js
  function createSafeNavigator(options?: { tabPages?: string[]; dedupMs?: number; maxDepth?: number; homeTab?: string }): {
    go(url: string): void;
    goBackOrHome(delta?: number): void;
    createGuard(loginUrl: string, checkFn: () => boolean): (targetUrl: string) => boolean;
  };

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
