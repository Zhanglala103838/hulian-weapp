// components/goods-action/index.js — 商品详情底部操作导航栏（图标角标组 + 双色胶囊按钮）
Component({
  properties: {
    // [{ key, label, icon, badge?, dot?, openType? }]
    icons: { type: Array, value: [] },
    // [{ key, text, tone?: 'soft'|'primary'|'danger', disabled? }]
    buttons: { type: Array, value: [] },
    fixed: { type: Boolean, value: false },
    safeArea: { type: Boolean, value: true },
  },
  methods: {
    onIconTap(e) {
      const idx = Number(e.currentTarget.dataset.index)
      const item = (this.properties.icons || [])[idx]
      if (!item) return
      this.triggerEvent('icon-tap', { key: item.key || String(idx), item, index: idx })
    },
    onBtnTap(e) {
      const idx = Number(e.currentTarget.dataset.index)
      const item = (this.properties.buttons || [])[idx]
      if (!item || item.disabled) return
      this.triggerEvent('button-tap', { key: item.key || String(idx), item, index: idx })
    },
  },
})
