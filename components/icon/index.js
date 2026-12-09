// components/icon/index.js — 零依赖 HulianUI 矢量图标组件（SVG data-URI mask，WebView + Skyline 通用）
const ICONS = require('./icons')

// 常用简写 & 历史图标名兼容映射 → HulianUI / Lucide 标准名
const ALIAS_MAP = {
  home: 'house',
  'home-o': 'house',
  'wap-home': 'house',
  'wap-home-o': 'house',
  close: 'x',
  cross: 'x',
  success: 'check',
  checked: 'circle-check',
  clear: 'circle-x',
  error: 'circle-x',
  arrow: 'chevron-right',
  'arrow-right-s': 'chevron-right',
  'arrow-left-s': 'chevron-left',
  'arrow-up-s': 'chevron-up',
  'arrow-down-s': 'chevron-down',
  'star-o': 'star',
  'heart-o': 'heart',
  like: 'heart',
  'like-o': 'heart',
  shop: 'store',
  'shop-o': 'store',
  cart: 'shopping-cart',
  'shopping-cart-o': 'shopping-cart',
  service: 'headphones',
  'service-o': 'headphones',
  chat: 'message-circle',
  'comment-o': 'message-circle',
  share: 'share-2',
  edit: 'pencil',
  delete: 'trash-2',
  'delete-o': 'trash-2',
  'link-o': 'link',
  'records-o': 'file-text',
  setting: 'settings',
  'setting-o': 'settings',
  filter: 'funnel',
  'info-o': 'info',
  warning: 'triangle-alert',
  'warning-o': 'triangle-alert',
  'question-o': 'circle-help',
  location: 'map-pin',
  'location-o': 'map-pin',
  'phone-o': 'phone',
  'envelop-o': 'mail',
  contact: 'user',
  'user-o': 'user',
  manager: 'user-round',
  'manager-o': 'user-round',
  'friends-o': 'users',
  'photo-o': 'image',
  'calendar-o': 'calendar',
  'clock-o': 'clock',
  'shield-o': 'shield',
  'orders-o': 'file-text',
  'notes-o': 'file-text',
  description: 'file-text',
  records: 'file-text',
  'todo-list-o': 'clipboard-list',
  'coupon-o': 'ticket',
  'apps-o': 'layout-grid',
  'balance-o': 'wallet',
  'browsing-history-o': 'clock',
  'brush-o': 'paintbrush',
  'bulb-o': 'lightbulb',
  'chart-trending-o': 'trending-up',
  'cluster-o': 'network',
  discount: 'percent',
  'flag-o': 'flag',
  'flower-o': 'flower-2',
  'gem-o': 'gem',
  'gift-o': 'gift',
  'gold-coin-o': 'coins',
  'medal-o': 'award',
  qr: 'qr-code',
  'smile-o': 'smile',
  sort: 'arrow-up-down',
  aim: 'target',
  sparkle: 'sparkles',
  logo: 'sparkles',
  loading: 'loader-2',
  more: 'ellipsis',
  'more-o': 'ellipsis',
  passed: 'circle-check',
  exchange: 'arrow-left-right',
  photograph: 'camera',
  replay: 'rotate-ccw',
  'pause-circle': 'circle-pause',
  'pause-circle-o': 'circle-pause',
  'play-circle': 'circle-play',
  'play-circle-o': 'circle-play',
  'stop-circle': 'circle-stop',
  'stop-circle-o': 'circle-stop',
  volume: 'volume-2',
  'volume-o': 'volume-2',
  'balance-list-o': 'wallet',
  'balance-pay': 'wallet',
  'cash-back-record': 'wallet',
  favorite: 'star',
  down: 'chevron-down',
  left: 'chevron-left',
  'good-job': 'thumbs-up',
  'good-job-o': 'thumbs-up',
  scan: 'qr-code',
  'qr-invalid': 'qr-code',
  'award-o': 'award',
  certificate: 'shield-check',
  'underway-o': 'clock',
}

const URL_CACHE = Object.create(null)

function isImageUrl(val) {
  if (!val || typeof val !== 'string') return false
  return /^(https?:\/\/|wxfile:\/\/|\/|data:image\/)/.test(val)
}

function normalizeSize(val) {
  if (val === undefined || val === null || val === '') return '36rpx'
  const str = String(val).trim()
  return /^\d+(\.\d+)?$/.test(str) ? `${str}px` : str
}

function resolveIconName(name) {
  if (!name || typeof name !== 'string') return ''
  const key = name.trim()
  if (!key || key === 'none') return ''
  if (ICONS[key]) return key
  if (ALIAS_MAP[key] && ICONS[ALIAS_MAP[key]]) return ALIAS_MAP[key]
  // 兼容带/不带 -o 后缀的线性/填充双态图标名（如 wap-home <-> wap-home-o、bell-o <-> bell）
  const alt = key.endsWith('-o') ? key.slice(0, -2) : `${key}-o`
  if (ICONS[alt]) return alt
  if (ALIAS_MAP[alt] && ICONS[ALIAS_MAP[alt]]) return ALIAS_MAP[alt]
  return ''
}

const TOKEN_COLOR_MAP = {
  '--color-primary': '#2f5ce0',
  '--color-primary-foreground': '#ffffff',
  '--color-success': '#16a34a',
  '--color-warning': '#d97706',
  '--color-danger': '#dc2626',
  '--color-info': '#2563eb',
  '--color-text': '#1d1d1f',
  '--color-text-secondary': '#6e6e73',
  '--color-text-tertiary': '#86868b',
  '--color-text-disabled': '#c7c7cc',
  '--color-text-inverse': '#ffffff',
  '--color-border': '#d1d5db',
}

function resolveStrokeColor(color) {
  if (!color || typeof color !== 'string') return '#1d1d1f'
  const trimmed = color.trim()
  if (!trimmed) return '#1d1d1f'
  // 支持 var(--token, #hex) 与裸 var(--token) 两种写法
  const varWithFallback = trimmed.match(/var\(\s*(--[a-zA-Z0-9-]+)\s*,\s*([^)]+)\)/)
  if (varWithFallback) {
    const fb = varWithFallback[2].trim()
    return /^rgba?\(/i.test(fb) ? (TOKEN_COLOR_MAP[varWithFallback[1]] || '#6e6e73') : fb
  }
  const bareVar = trimmed.match(/var\(\s*(--[a-zA-Z0-9-]+)\s*\)/)
  if (bareVar) {
    return TOKEN_COLOR_MAP[bareVar[1]] || '#1d1d1f'
  }
  if (/^rgba?\(/i.test(trimmed)) return '#6e6e73'
  return trimmed
}

function escapeSvgAttr(val) {
  return String(val == null ? '' : val).replace(/[&"<>\r\n]/g, '')
}

function buildSvgDataUri(iconName, color, strokeWidth) {
  const sw = Number(strokeWidth) > 0 ? Number(strokeWidth) : 2
  const stroke = escapeSvgAttr(resolveStrokeColor(color)) || '#1d1d1f'
  const cacheKey = `${iconName}:${stroke}:${sw}`
  if (URL_CACHE[cacheKey]) return URL_CACHE[cacheKey]
  const rawInner = ICONS[iconName]
  if (!rawInner) return ''
  const inner = rawInner.replace(/currentColor/g, stroke)
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`
  const url = `data:image/svg+xml,${encodeURIComponent(svg)}`
  URL_CACHE[cacheKey] = url
  return url
}

Component({
  options: {
    virtualHost: true,
    styleIsolation: 'apply-shared',
  },
  externalClasses: ['custom-class'],
  properties: {
    name: {
      type: String,
      value: 'sparkles',
    },
    size: {
      type: String,
      optionalTypes: [Number],
      value: '36rpx',
    },
    color: {
      type: String,
      value: '',
    },
    strokeWidth: {
      type: Number,
      value: 2,
    },
    spin: {
      type: Boolean,
      value: false,
    },
    dot: {
      type: Boolean,
      value: false,
    },
    badge: {
      type: String,
      optionalTypes: [Number],
      value: '',
    },
    // 兼容历史 ui-icon / Vant info 角标字段别名
    info: {
      type: String,
      optionalTypes: [Number],
      value: '',
    },
    // 强制使用 CSS mask-image + currentColor 渲染（WebView 下未显式传字面量色值时自动开启以继承父级 color 与运行时动态主题变量）
    useMask: {
      type: Boolean,
      value: false,
    },
    customStyle: {
      type: String,
      value: '',
    },
  },
  data: {
    isImage: false,
    imageUrl: '',
    maskUrl: '',
    fallbackText: '',
    sizeStr: '36rpx',
    badgeText: '',
  },
  observers: {
    'name, size, color, strokeWidth, useMask, badge, info': function (name, size, color, strokeWidth, useMask, badge, info) {
      this._syncIcon(name, size, color, strokeWidth, useMask, badge, info)
    },
  },
  lifetimes: {
    attached() {
      const p = this.properties
      this._syncIcon(p.name, p.size, p.color, p.strokeWidth, p.useMask, p.badge, p.info)
    },
  },
  methods: {
    _shouldUseCssMask(color, useMask) {
      if (useMask) return true
      const trimmed = typeof color === 'string' ? color.trim() : ''
      if (trimmed === 'currentColor' || trimmed === 'inherit') return true
      if (this.renderer === 'webview') {
        // WebView 下无显式颜色或传裸 var(--token) 时走 CSS mask-image + currentColor，确保按钮反白/动态主题色实时继承
        if (!trimmed || /^var\(\s*--[a-zA-Z0-9-]+\s*\)$/.test(trimmed)) return true
      }
      return false
    },
    _syncIcon(name, size, color, strokeWidth, useMask, badge, info) {
      const sizeStr = normalizeSize(size)
      const rawBadge = badge !== '' && badge !== null && badge !== undefined ? badge : info
      const badgeText = rawBadge !== '' && rawBadge !== null && rawBadge !== undefined ? String(rawBadge) : ''
      const cleanName = typeof name === 'string' ? name.trim() : ''
      if (!cleanName || cleanName === 'none') {
        this.setData({
          isImage: false,
          imageUrl: '',
          maskUrl: '',
          fallbackText: '',
          sizeStr,
          badgeText,
        })
        return
      }
      if (isImageUrl(cleanName)) {
        this.setData({
          isImage: true,
          imageUrl: cleanName,
          maskUrl: '',
          fallbackText: '',
          sizeStr,
          badgeText,
        })
        return
      }
      const resolved = resolveIconName(cleanName)
      if (resolved) {
        if (this._shouldUseCssMask(color, useMask)) {
          const uri = buildSvgDataUri(resolved, '#000000', strokeWidth)
          this.setData({
            isImage: false,
            imageUrl: '',
            maskUrl: `url("${uri}")`,
            fallbackText: '',
            sizeStr,
            badgeText,
          })
          return
        }
        this.setData({
          isImage: true,
          imageUrl: buildSvgDataUri(resolved, color, strokeWidth),
          maskUrl: '',
          fallbackText: '',
          sizeStr,
          badgeText,
        })
        return
      }
      this.setData({
        isImage: false,
        imageUrl: '',
        maskUrl: '',
        fallbackText: cleanName,
        sizeStr,
        badgeText,
      })
    },
    onTap() {
      this.triggerEvent('tap')
    },
  },
})
