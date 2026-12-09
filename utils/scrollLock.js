// utils/scrollLock.js — 全局弹窗滚动锁（引用计数防多层弹窗互相覆盖解锁，同步执行 + 状态订阅联动 custom-tab-bar 与 Skyline ScrollViewContext）
class ScrollLock {
  constructor() {
    this.lockCount = 0
    this._listeners = new Set()
    this._scrollContexts = new Set()
  }

  get locked() {
    return this.lockCount > 0
  }

  subscribe(listener) {
    if (typeof listener !== 'function') return () => {}
    this._listeners.add(listener)
    return () => {
      this._listeners.delete(listener)
    }
  }

  // Skyline 根 scroll-view 绑定：Skyline 无页面级滚动（wx.setPageStyle 不生效），
  // 传入 ScrollViewContext（如 query.select('#root-scroll').node() 拿到的 node）即可自动随锁切换 scrollEnabled。
  bindScrollContext(ctx) {
    if (!ctx || typeof ctx !== 'object') return () => {}
    this._scrollContexts.add(ctx)
    try {
      ctx.scrollEnabled = !this.locked
    } catch (e) {}
    return () => {
      this._scrollContexts.delete(ctx)
    }
  }

  _syncPlatformScroll(isLocked) {
    this._scrollContexts.forEach((ctx) => {
      try {
        ctx.scrollEnabled = !isLocked
      } catch (e) {}
    })
    if (typeof wx === 'undefined' || typeof wx.setPageStyle !== 'function') return
    try {
      wx.setPageStyle({
        style: {
          overflow: isLocked ? 'hidden' : 'auto',
        },
      })
    } catch (e) {}
  }

  _notify() {
    const isLocked = this.locked
    this._listeners.forEach((fn) => {
      try {
        fn(isLocked)
      } catch (e) {}
    })
  }

  // 锁定背景页面滚动（支持嵌套弹窗引用计数）
  lock() {
    this.lockCount += 1
    if (this.lockCount > 1) return
    this._notify()
    this._syncPlatformScroll(true)
  }

  // 解锁背景页面滚动（仅当所有弹窗都关闭时真正恢复）
  unlock() {
    if (this.lockCount <= 0) return
    this.lockCount -= 1
    if (this.lockCount > 0) return
    this._notify()
    this._syncPlatformScroll(false)
  }

  // 异常兜底：强制重置锁计数（页面卸载/重置用）
  reset() {
    if (this.lockCount === 0) return
    this.lockCount = 0
    this._notify()
    this._syncPlatformScroll(false)
  }
}

export default new ScrollLock()
