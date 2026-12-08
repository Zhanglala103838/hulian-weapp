// components/kbd/index.js — 快捷键按键徽章（支持单键 text 或组合键 keys，拟物立体边框）
Component({
  options: {
    virtualHost: true,
    styleIsolation: 'apply-shared',
  },
  properties: {
    // 单个按键文案
    text: { type: String, value: '' },
    // 组合键数组，如 ['⌘', 'K']
    keys: { type: Array, value: [] },
    // 组合键分隔符，传空字符串则只留间距
    separator: { type: String, value: '+' },
    // default | primary
    tone: { type: String, value: 'default' },
    // sm | md
    size: { type: String, value: 'md' },
    customStyle: { type: String, value: '' },
  },
  data: {
    keyList: [],
  },
  observers: {
    'keys, text'(keys, text) {
      this._syncKeys(keys, text)
    },
  },
  lifetimes: {
    attached() {
      this._syncKeys(this.data.keys, this.data.text)
    },
  },
  methods: {
    _syncKeys(keys, text) {
      if (Array.isArray(keys) && keys.length > 0) {
        this.setData({ keyList: keys })
      } else if (text) {
        this.setData({ keyList: [text] })
      } else {
        this.setData({ keyList: [] })
      }
    },
  },
})
