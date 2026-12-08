// components/protocol-agree-row/index.js — 协议勾选行
// 剥离项：
//   1. 页面内 isAgreeProtocol/toggleProtocol 自持状态 → checked 受控 + triggerEvent('change')，显隐/勾选态交调用方
//   2. 硬编码《广云家服务平台服务协议》单条文案 → protocols 数组注入 + prefix/separator 中性化
//   3. 页面内 base-popup 协议全文弹窗（会员服务协议正文）→ 不内嵌，点链接抛 triggerEvent('linktap')，
//      由页面自行决定用 rule-dialog 打开哪份协议正文（去业务化：正文属业务内容，不进模板组件）
//   4. checked 状态的对勾从 svg data-uri 背景改用 x-icon，颜色走 var(--color-bg-card) 不写死 #fff
Component({
  options: {
    // 允许 tokens.wxss 的 page 级变量透入
    addGlobalClass: true,
  },

  properties: {
    // 受控勾选态
    checked: {
      type: Boolean,
      value: false,
    },
    // 协议列表：支持字符串数组 ['xxx协议'] 或对象数组 [{ name: 'xxx协议' }]
    protocols: {
      type: Array,
      value: [],
      observer(val) {
        this._normalize(val)
      },
    },
    // 勾选行前缀文案（中性默认，调用方可覆盖）
    prefix: {
      type: String,
      value: '我已阅读并同意',
    },
    // 多份协议之间的连接符
    separator: {
      type: String,
      value: '和',
    },
  },

  data: {
    // protocols 归一化后的内部渲染列表：[{ name }]
    items: [],
  },

  lifetimes: {
    attached() {
      this._normalize(this.properties.protocols)
    },
  },

  methods: {
    _normalize(list) {
      const items = (list || []).map((it) => {
        const obj = typeof it === 'string' ? { name: it } : Object.assign({}, it)
        const raw = obj.name ? String(obj.name).trim() : ''
        // 剥离调用方自带的《》避免模板拼出双层书名号《《...》》
        obj.displayName = raw.replace(/^[《]+|[》]+$/g, '')
        return obj
      })
      this.setData({ items })
    },

    // 点 checkbox：抛出目标勾选态，受控由调用方回写 checked
    onToggle() {
      this.triggerEvent('change', { checked: !this.properties.checked })
    },

    // 点协议链接：抛出被点协议，调用方决定是否打开全文
    onLinkTap(e) {
      const index = e.currentTarget.dataset.index
      const item = this.data.items[index] || {}
      this.triggerEvent('linktap', { index, name: item.name, protocol: item })
    },
  },
})
