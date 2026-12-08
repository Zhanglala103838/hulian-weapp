// pages/demo/decoration/index.js — 类目：装饰与微交互（12 个纯 CSS 轻量组件活示例）
import { themeBehavior } from '../../../behaviors/theme'
import { demoFocusBehavior } from '../../../behaviors/demoFocus'
const { syncNavCompact } = require('../../../utils/pageScaffold')

Page({
  behaviors: [themeBehavior, demoFocusBehavior],
  data: {
    navCompact: false,
    auroraVariant: 'primary',
    auroraAnimated: true,
    beamActive: true,
    confettiActive: true,
    confettiCount: 1,
    orbitItems: ['AI', '令牌', '轻动效', '原生'],
    fadeTags: ['极速启动', '零第三方依赖', 'Skyline 就绪', '三层语义令牌', '纯 CSS 动效', '按压反馈'],
  },

  onPageScroll(e) {
    syncNavCompact(this, e)
  },

  onUnload() {
    if (this._confettiTimer) {
      clearTimeout(this._confettiTimer)
      this._confettiTimer = null
    }
  },

  onSelectAurora(e) {
    const variant = e.currentTarget.dataset.variant
    if (variant) {
      this.setData({ auroraVariant: variant })
    }
  },

  onToggleAuroraAnim() {
    this.setData({ auroraAnimated: !this.data.auroraAnimated })
  },

  onToggleBeam() {
    this.setData({ beamActive: !this.data.beamActive })
  },

  onTriggerConfetti() {
    this.setData({ confettiActive: false })
    if (this._confettiTimer) clearTimeout(this._confettiTimer)
    this._confettiTimer = setTimeout(() => {
      this.setData({
        confettiActive: true,
        confettiCount: this.data.confettiCount + 1,
      })
      this._confettiTimer = null
    }, 60)
  },

  onConfettiReplay() {
    this.setData({ confettiCount: this.data.confettiCount + 1 })
  },
})
