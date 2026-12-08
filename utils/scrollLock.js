// utils/scrollLock.js — 全局弹窗滚动锁（引用计数防多层弹窗互相覆盖解锁，同步执行 + 状态订阅联动 custom-tab-bar 避让）
class ScrollLock {
  constructor() {
    this.lockCount = 0
    this._listeners = new Set()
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
    if (typeof wx === 'undefined' || typeof wx.setPageStyle !== 'function') return
    try {
      wx.setPageStyle({
        style: {
          overflow: 'hidden',
        },
      })
    } catch (e) {}
  }

  // 解锁背景页面滚动（仅当所有弹窗都关闭时真正恢复）
  unlock() {
    if (this.lockCount <= 0) return
    this.lockCount -= 1
    if (this.lockCount > 0) return
    this._notify()
    if (typeof wx === 'undefined' || typeof wx.setPageStyle !== 'function') return
    try {
      wx.setPageStyle({
        style: {
          overflow: 'auto',
        },
      })
    } catch (e) {}
  }

  // 异常兜底：强制重置锁计数（页面卸载/重置用）
  reset() {
    if (this.lockCount === 0) return
    this.lockCount = 0
    this._notify()
    if (typeof wx === 'undefined' || typeof wx.setPageStyle !== 'function') return
    try {
      wx.setPageStyle({
        style: {
          overflow: 'auto',
        },
      })
    } catch (e) {}
  }
}

export default new ScrollLock()
