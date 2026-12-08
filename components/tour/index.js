// components/tour/index.js — 分步功能漫游引导（支持步骤徽章、指示点、上/下一步与跳过）
import scrollLock from '../../utils/scrollLock'

Component({
  properties: {
    visible: {
      type: Boolean,
      value: false,
      observer(val) {
        this._toggle(!!val)
      },
    },
    // [{ title, description, badge? }]
    steps: {
      type: Array,
      value: [],
      observer() {
        this._syncStep()
      },
    },
    current: {
      type: Number,
      value: 0,
      observer(val) {
        this._setIndex(val)
      },
    },
  },

  data: {
    rendered: false,
    shown: false,
    activeIndex: 0,
    activeStep: null,
    total: 0,
    isLast: false,
  },

  lifetimes: {
    attached() {
      this._attached = true
      this._setIndex(this.properties.current)
      if (this.properties.visible) this._toggle(true)
    },
    detached() {
      this._attached = false
      if (this._timer) {
        clearTimeout(this._timer)
        this._timer = null
      }
      this._unlockScroll()
    },
  },

  methods: {
    _lockScroll() {
      if (this._scrollLocked) return
      this._scrollLocked = true
      scrollLock.lock()
    },

    _unlockScroll() {
      if (!this._scrollLocked) return
      this._scrollLocked = false
      scrollLock.unlock()
    },

    _setIndex(idx) {
      const steps = this.properties.steps || []
      const total = steps.length
      const safe = total > 0 ? Math.max(0, Math.min(total - 1, Number(idx) || 0)) : 0
      this.setData({
        activeIndex: safe,
        activeStep: steps[safe] || null,
        total,
        isLast: total > 0 && safe === total - 1,
      })
    },

    _syncStep() {
      this._setIndex(this.data.activeIndex)
    },

    _toggle(open) {
      if (this._timer) {
        clearTimeout(this._timer)
        this._timer = null
      }
      if (open) {
        this._lockScroll()
        this._setIndex(this.properties.current)
        this.setData({ rendered: true, shown: false })
        this._timer = setTimeout(() => {
          this._timer = null
          if (!this._attached || !this.properties.visible) return
          this.setData({ shown: true })
        }, 20)
      } else if (this.data.rendered) {
        this.setData({ shown: false })
        this._timer = setTimeout(() => {
          this._timer = null
          if (!this._attached || this.properties.visible) return
          this._unlockScroll()
          this.setData({ rendered: false })
        }, 240)
      } else {
        this._unlockScroll()
      }
    },

    onPrev() {
      if (this.data.activeIndex <= 0) return
      const next = this.data.activeIndex - 1
      this._setIndex(next)
      this.triggerEvent('change', { current: next, step: this.data.activeStep })
    },

    onNext() {
      if (this.data.isLast) {
        this.triggerEvent('finish')
        this.triggerEvent('close')
        return
      }
      const next = this.data.activeIndex + 1
      this._setIndex(next)
      this.triggerEvent('change', { current: next, step: this.data.activeStep })
    },

    onSkip() {
      this.triggerEvent('close')
    },

    noop() {},
  },
})
