// test/helpers/componentHarness.js — 零依赖微信小程序 Component() Node 模拟测试底座
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')

const REPO_ROOT = path.resolve(__dirname, '..', '..')

function cloneValue(val) {
  if (val === undefined || val === null || typeof val !== 'object') return val
  if (Array.isArray(val)) return Array.from(val, cloneValue)
  const out = {}
  for (const k of Object.keys(val)) out[k] = cloneValue(val[k])
  return out
}

function defaultForType(typeCtor) {
  if (typeCtor === String) return ''
  if (typeCtor === Number) return 0
  if (typeCtor === Boolean) return false
  if (typeCtor === Array) return []
  if (typeCtor === Object) return null
  return null
}

function transformEsmToCjs(code) {
  let out = code
  // import { a, b as c } from 'mod'
  out = out.replace(
    /^[ \t]*import[ \t]*\{([^}]+)\}[ \t]*from[ \t]*['"]([^'"]+)['"][ \t]*;?/gm,
    (_, specs, mod) => {
      const mapped = specs
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .map((s) => s.replace(/\s+as\s+/, ': '))
        .join(', ')
      return `const { ${mapped} } = require('${mod}');`
    }
  )
  // import * as ns from 'mod'
  out = out.replace(
    /^[ \t]*import[ \t]*\*[ \t]*as[ \t]+([A-Za-z0-9_$]+)[ \t]+from[ \t]*['"]([^'"]+)['"][ \t]*;?/gm,
    (_, alias, mod) => `const ${alias} = require('${mod}');`
  )
  // import def from 'mod'
  out = out.replace(
    /^[ \t]*import[ \t]+([A-Za-z0-9_$]+)[ \t]+from[ \t]*['"]([^'"]+)['"][ \t]*;?/gm,
    (_, alias, mod) => `const __m_${alias} = require('${mod}'); const ${alias} = (__m_${alias} && __m_${alias}.__esModule && 'default' in __m_${alias}) ? __m_${alias}.default : (__m_${alias} && __m_${alias}.default ? __m_${alias}.default : __m_${alias});`
  )
  // import 'mod'
  out = out.replace(/^[ \t]*import[ \t]*['"]([^'"]+)['"][ \t]*;?/gm, (_, mod) => `require('${mod}');`)
  // export default ...
  out = out.replace(/^[ \t]*export[ \t]+default[ \t]+/gm, 'module.exports = ')
  // export const/let/var name = ...
  out = out.replace(
    /^[ \t]*export[ \t]+(const|let|var)[ \t]+([A-Za-z0-9_$]+)[ \t]*=/gm,
    (_, kw, name) => `${kw} ${name} = exports.${name} =`
  )
  // export function name(...)
  out = out.replace(
    /^[ \t]*export[ \t]+function[ \t]+([A-Za-z0-9_$]+)[ \t]*\(/gm,
    (_, name) => `exports.${name} = ${name}; function ${name}(`
  )
  // export { a, b as c }
  out = out.replace(/^[ \t]*export[ \t]*\{([^}]+)\}[ \t]*;?/gm, (_, specs) => {
    return specs
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .map((s) => {
        const parts = s.split(/\s+as\s+/)
        const local = parts[0].trim()
        const exported = (parts[1] || parts[0]).trim()
        return `exports.${exported} = ${local};`
      })
      .join(' ')
  })
  return out
}

function createScrollLockMock() {
  const listeners = new Set()
  const notify = (locked) => {
    listeners.forEach((fn) => fn(locked))
  }
  return {
    lockCount: 0,
    get locked() {
      return this.lockCount > 0
    },
    lock() {
      this.lockCount += 1
      if (this.lockCount === 1) notify(true)
    },
    unlock() {
      if (this.lockCount <= 0) return
      this.lockCount -= 1
      if (this.lockCount === 0) notify(false)
    },
    reset() {
      if (this.lockCount === 0) return
      this.lockCount = 0
      notify(false)
    },
    subscribe(fn) {
      if (typeof fn !== 'function') return () => {}
      listeners.add(fn)
      return () => {
        listeners.delete(fn)
      }
    },
  }
}

function createWxMock(overrides = {}) {
  const createQuery = () => {
    const stub = {
      in: () => stub,
      select: () => ({
        boundingClientRect: (cb) => {
          const rect = { left: 0, top: 0, right: 100, bottom: 40, width: 100, height: 40 }
          if (typeof cb === 'function') cb(rect)
          return stub
        },
        scrollOffset: (cb) => {
          const off = { scrollLeft: 0, scrollTop: 0 }
          if (typeof cb === 'function') cb(off)
          return stub
        },
        fields: (_, cb) => {
          if (typeof cb === 'function') cb({ width: 100, height: 40, node: null })
          return stub
        },
        node: (cb) => {
          if (typeof cb === 'function') cb({ node: null })
          return stub
        },
      }),
      selectAll: () => ({
        boundingClientRect: (cb) => {
          const rects = [
            { left: 0, top: 0, width: 80, height: 36 },
            { left: 88, top: 0, width: 80, height: 36 },
            { left: 176, top: 0, width: 80, height: 36 },
          ]
          if (typeof cb === 'function') cb(rects)
          return stub
        },
      }),
      selectViewport: () => ({
        scrollOffset: () => stub,
        boundingClientRect: () => stub,
      }),
      exec: (cb) => {
        if (typeof cb === 'function') {
          cb([
            { left: 0, top: 0, width: 320, height: 40 },
            [
              { left: 0, top: 0, width: 80, height: 36 },
              { left: 88, top: 0, width: 80, height: 36 },
              { left: 176, top: 0, width: 80, height: 36 },
            ],
          ])
        }
      },
    }
    return stub
  }

  return Object.assign(
    {
      getWindowInfo: () => ({
        windowWidth: 375,
        windowHeight: 812,
        statusBarHeight: 44,
        pixelRatio: 2,
        safeArea: { top: 44, bottom: 778, left: 0, right: 375, width: 375, height: 734 },
      }),
      getDeviceInfo: () => ({ platform: 'ios', system: 'iOS 17.0', model: 'iPhone 15' }),
      getAppBaseInfo: () => ({ SDKVersion: '3.4.0', theme: 'light' }),
      getMenuButtonBoundingClientRect: () => ({ top: 48, bottom: 80, left: 278, right: 365, width: 87, height: 32 }),
      createSelectorQuery: createQuery,
      createIntersectionObserver: () => ({
        relativeTo: function () { return this },
        relativeToViewport: function () { return this },
        observe: function () { return this },
        disconnect: function () {},
      }),
      setPageStyle: () => {},
      vibrateShort: () => {},
      showToast: () => {},
      hideToast: () => {},
      showLoading: () => {},
      hideLoading: () => {},
      setClipboardData: ({ success } = {}) => { if (success) success() },
      getStorage: ({ fail } = {}) => { if (fail) fail() },
      getStorageSync: () => null,
      setStorage: ({ success } = {}) => { if (success) success() },
      setStorageSync: () => {},
      getFileSystemManager: () => ({
        access: ({ fail } = {}) => { if (fail) fail() },
        getFileInfo: ({ fail } = {}) => { if (fail) fail() },
        unlink: () => {},
      }),
      env: { USER_DATA_PATH: '/tmp' },
      nextTick: (fn) => { if (typeof fn === 'function') fn() },
      navigateTo: () => {},
      navigateBack: () => {},
      switchTab: () => {},
      redirectTo: () => {},
    },
    overrides,
    { __createQuery: createQuery }
  )
}

function applyPathPatch(target, keyPath, val) {
  if (!keyPath.includes('.') && !keyPath.includes('[')) {
    target[keyPath] = val
    return keyPath
  }
  const parts = keyPath
    .replace(/\[(\d+)\]/g, '.$1')
    .split('.')
    .filter(Boolean)
  let cur = target
  for (let i = 0; i < parts.length - 1; i++) {
    const p = parts[i]
    if (cur[p] === undefined || cur[p] === null || typeof cur[p] !== 'object') {
      cur[p] = /^\d+$/.test(parts[i + 1]) ? [] : {}
    }
    cur = cur[p]
  }
  cur[parts[parts.length - 1]] = val
  return parts[0]
}

function createSandboxRequire(baseDir, sharedMocks) {
  const moduleCache = new Map()

  function resolveFile(fromDir, spec) {
    if (spec === 'mobx-miniprogram-bindings') {
      return {
        mock: {
          createStoreBindings: (ctx, cfg = {}) => ({
            updateStoreBindings: () => {
              for (const f of cfg.fields || []) {
                if (cfg.store && f in cfg.store) ctx.data[f] = cfg.store[f]
              }
            },
            destroyStoreBindings: () => {},
          }),
        },
      }
    }
    if (spec === 'mobx-miniprogram') {
      return { mock: { observable: (x) => x, action: (fn) => fn } }
    }
    if (!spec.startsWith('.')) {
      return { native: spec }
    }

    const candidate = path.resolve(fromDir, spec)
    const relToRoot = path.relative(REPO_ROOT, candidate).replace(/\\/g, '/')
    if (relToRoot === 'utils/scrollLock' || relToRoot === 'utils/scrollLock.js') {
      return { mock: sharedMocks.scrollLock }
    }
    if (relToRoot === 'store/index' || relToRoot === 'store/index.js') {
      return { mock: { store: sharedMocks.store } }
    }
    if (relToRoot.startsWith('api/modules/')) {
      return { mock: sharedMocks.apiAuth }
    }

    const tries = [candidate, `${candidate}.js`, path.join(candidate, 'index.js')]
    for (const f of tries) {
      if (fs.existsSync(f) && fs.statSync(f).isFile()) {
        return { file: f }
      }
    }
    throw new Error(`Cannot resolve "${spec}" from "${fromDir}"`)
  }

  function loadFile(absFile) {
    if (moduleCache.has(absFile)) return moduleCache.get(absFile).exports
    const mod = { exports: {} }
    moduleCache.set(absFile, mod)
    const raw = fs.readFileSync(absFile, 'utf8')
    const transformed = transformEsmToCjs(raw)
    const childDir = path.dirname(absFile)
    const localRequire = (spec) => {
      const res = resolveFile(childDir, spec)
      if (res.mock !== undefined) return res.mock
      if (res.native) return require(res.native)
      return loadFile(res.file)
    }
    const sandbox = {
      module: mod,
      exports: mod.exports,
      require: localRequire,
      __dirname: childDir,
      __filename: absFile,
      wx: sharedMocks.wx,
      getApp: sharedMocks.getApp,
      getCurrentPages: sharedMocks.getCurrentPages,
      Component: sharedMocks.Component,
      Behavior: sharedMocks.Behavior,
      console,
      setTimeout: sharedMocks.setTimeout,
      clearTimeout: sharedMocks.clearTimeout,
      setInterval: sharedMocks.setInterval,
      clearInterval: sharedMocks.clearInterval,
      Date,
      Math,
      Number,
      String,
      Boolean,
      Array,
      Object,
      RegExp,
      JSON,
      Promise,
      Map,
      Set,
      Error,
      TypeError,
      encodeURIComponent,
      decodeURIComponent,
      parseInt,
      parseFloat,
      isNaN,
      isFinite,
    }
    vm.runInNewContext(transformed, sandbox, { filename: absFile })
    return mod.exports
  }

  return { loadFile }
}

/**
 * 挂载单个小程序组件并返回可交互实例
 */
function mountComponent(compName, initialProps = {}, options = {}) {
  const compFile = path.join(REPO_ROOT, 'components', compName, 'index.js')
  if (!fs.existsSync(compFile)) {
    throw new Error(`Component "${compName}" not found at ${compFile}`)
  }

  const scrollLock = options.scrollLock || createScrollLockMock()
  const wxMock = createWxMock(options.wx)
  const storeMock = Object.assign(
    {
      openid: '',
      token: '',
      isLogin: false,
      isBindMobile: false,
      isPerfectInfo: false,
      userInfo: {},
      theme: 'default',
      colorMode: 'light',
      isDark: false,
      themePrimary: '#2f5ce0',
      themeClass: 'theme-default',
      tabbarSelected: 0,
      bottomLiftHeight: 0,
    },
    options.store
  )

  let capturedSpec = null
  const pendingTimers = new Map()
  let nextTimerId = 1

  const fakeSetTimeout = (fn, ms = 0) => {
    const id = nextTimerId++
    pendingTimers.set(id, { fn, ms, kind: 'timeout' })
    return id
  }
  const fakeClearTimeout = (id) => {
    pendingTimers.delete(id)
  }
  const fakeSetInterval = (fn, ms = 0) => {
    const id = nextTimerId++
    pendingTimers.set(id, { fn, ms, kind: 'interval' })
    return id
  }
  const fakeClearInterval = (id) => {
    pendingTimers.delete(id)
  }

  const sharedMocks = {
    scrollLock,
    wx: wxMock,
    store: storeMock,
    apiAuth: { bindMobile: async () => ({ ok: true }), login: async () => ({ ok: true }) },
    getApp: () => ({ ensureLogin: () => Promise.resolve(), globalData: {} }),
    getCurrentPages: () => [{ route: 'pages/demo/index', options: {} }],
    Behavior: (b) => b,
    Component: (spec) => {
      capturedSpec = spec
      return compName
    },
    setTimeout: fakeSetTimeout,
    clearTimeout: fakeClearTimeout,
    setInterval: fakeSetInterval,
    clearInterval: fakeClearInterval,
  }

  const loader = createSandboxRequire(path.dirname(compFile), sharedMocks)
  loader.loadFile(compFile)

  if (!capturedSpec) {
    throw new Error(`Component "${compName}" did not call Component({...})`)
  }

  const spec = capturedSpec
  const propDefs = spec.properties || {}
  const propObservers = new Map()
  const properties = {}

  for (const [key, def] of Object.entries(propDefs)) {
    if (def && typeof def === 'object' && !Array.isArray(def)) {
      properties[key] = 'value' in def ? cloneValue(def.value) : defaultForType(def.type)
      if (typeof def.observer === 'function') propObservers.set(key, def.observer)
      else if (typeof def.observer === 'string' && spec.methods && typeof spec.methods[def.observer] === 'function') {
        propObservers.set(key, spec.methods[def.observer])
      }
    } else {
      properties[key] = defaultForType(def)
    }
  }

  for (const [k, v] of Object.entries(initialProps)) {
    properties[k] = cloneValue(v)
  }

  const data = Object.assign({}, cloneValue(spec.data || {}), cloneValue(properties))
  const events = []

  const instance = {
    is: `components/${compName}/index`,
    id: '',
    dataset: {},
    data,
    properties,
    events,
    scrollLock,
    wx: wxMock,

    setData(patch, cb) {
      if (!patch || typeof patch !== 'object') return
      const changedKeys = new Set()
      for (const [k, v] of Object.entries(patch)) {
        const cloned = cloneValue(v)
        const rootKey = applyPathPatch(this.data, k, cloned)
        if (rootKey in propDefs) {
          this.properties[rootKey] = this.data[rootKey]
        }
        changedKeys.add(rootKey)
      }
      if (typeof cb === 'function') cb()
    },

    setProps(nextProps = {}) {
      const changed = []
      for (const [k, v] of Object.entries(nextProps)) {
        const oldVal = this.properties[k]
        const newVal = cloneValue(v)
        this.properties[k] = newVal
        this.data[k] = cloneValue(v)
        changed.push({ key: k, newVal, oldVal })
      }
      for (const { key, newVal, oldVal } of changed) {
        const obs = propObservers.get(key)
        if (obs) obs.call(this, newVal, oldVal)
      }
      this._runMultiObservers(changed.map((c) => c.key))
    },

    _runMultiObservers(changedKeys) {
      if (!spec.observers || !changedKeys.length) return
      const changedSet = new Set(changedKeys)
      for (const [pattern, fn] of Object.entries(spec.observers)) {
        if (typeof fn !== 'function') continue
        const fields = pattern.split(',').map((s) => s.trim())
        const hit = fields.some((f) => {
          if (f === '**') return true
          const rootField = f.split('.')[0]
          return changedSet.has(rootField)
        })
        if (hit) {
          const args = fields.map((f) => (f === '**' ? this.data : this.data[f.split('.')[0]]))
          fn.apply(this, args)
        }
      }
    },

    triggerEvent(name, detail, evtOptions) {
      events.push({
        name,
        detail: cloneValue(detail),
        options: cloneValue(evtOptions),
      })
    },

    lastEvent(name) {
      for (let i = events.length - 1; i >= 0; i--) {
        if (!name || events[i].name === name) return events[i]
      }
      return null
    },

    clearEvents() {
      events.length = 0
    },

    createSelectorQuery() {
      return wxMock.__createQuery()
    },

    createIntersectionObserver() {
      return wxMock.createIntersectionObserver()
    },

    selectComponent() {
      return null
    },

    selectAllComponents() {
      return []
    },

    getRelationNodes() {
      return []
    },

    flushTimers() {
      const snapshot = [...pendingTimers.entries()]
      for (const [id, entry] of snapshot) {
        if (entry.kind === 'timeout') {
          pendingTimers.delete(id)
          entry.fn()
        }
      }
    },

    unmount() {
      const detached = (spec.lifetimes && spec.lifetimes.detached) || spec.detached
      if (typeof detached === 'function') detached.call(this)
      pendingTimers.clear()
    },
  }

  // 混入 behaviors 方法与属性（若有）
  if (Array.isArray(spec.behaviors)) {
    for (const beh of spec.behaviors) {
      if (beh && beh.methods) {
        for (const [mName, mFn] of Object.entries(beh.methods)) {
          if (typeof mFn === 'function') instance[mName] = mFn.bind(instance)
        }
      }
    }
  }

  // 挂载 methods 到实例
  if (spec.methods) {
    for (const [mName, mFn] of Object.entries(spec.methods)) {
      if (typeof mFn === 'function') instance[mName] = mFn.bind(instance)
    }
  }

  // 触发 created -> initial observers (if initialProps passed) -> attached -> ready
  const created = (spec.lifetimes && spec.lifetimes.created) || spec.created
  const attached = (spec.lifetimes && spec.lifetimes.attached) || spec.attached
  const ready = (spec.lifetimes && spec.lifetimes.ready) || spec.ready

  if (typeof created === 'function') created.call(instance)
  if (Object.keys(initialProps).length > 0) {
    for (const [k, v] of Object.entries(initialProps)) {
      const obs = propObservers.get(k)
      if (obs) obs.call(instance, v, undefined)
    }
    instance._runMultiObservers(Object.keys(initialProps))
  }
  if (typeof attached === 'function') attached.call(instance)
  if (typeof ready === 'function') ready.call(instance)

  return instance
}

module.exports = {
  mountComponent,
  createScrollLockMock,
  createWxMock,
}
