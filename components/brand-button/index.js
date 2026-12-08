// components/brand-button/index.js — 品牌按钮
// 源在嵌套 index/ 子目录，扁平化到 components/brand-button/index.*
// 品牌蓝硬编码 rgba(0,103,192,1) → var(--color-primary)；size small/large 归一为 mini/normal
// 保留 open-type=getPhoneNumber 透传：bind:tap 与 bind:getphonenumber 向上抛
Component({
  properties: {
    // 按钮文案
    text: {
      type: String,
      value: '操作按钮',
    },
    // 尺寸：mini（小）/ normal（常规）/ full（占满一行）
    size: {
      type: String,
      value: 'normal',
    },
    // 类型：primary（品牌主色）/ default（描边）
    type: {
      type: String,
      value: 'primary',
    },
    disabled: {
      type: Boolean,
      value: false,
    },
    // 透传原生 button 的 open-type，如 getPhoneNumber
    openType: {
      type: String,
      value: '',
    },
  },

  methods: {
    onTap(e) {
      if (this.properties.disabled) return
      this.triggerEvent('tap', e.detail)
    },
    onGetPhoneNumber(e) {
      this.triggerEvent('getphonenumber', e.detail)
    },
  },
})
