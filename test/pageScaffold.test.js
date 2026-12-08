// test/pageScaffold.test.js — 骨架状态机时序 + 卸载清理（mock timers，无真实 sleep）
// initNav/goBack 依赖 wx，属薄壳 IO，不在此测；此处锁纯时序决策 + teardown 杜绝 setData-after-unload。
const { test } = require('node:test')
const assert = require('node:assert')
const sc = require('../utils/pageScaffold.js')

function fakePage() {
  return {
    data: { isLoading: true, contentReady: false },
    setData(o) { Object.assign(this.data, o); this.calls = (this.calls || 0) + 1 },
  }
}

test('markDone 满足最短展示时长(600ms)才收骨架', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'] })
  const p = fakePage()
  sc.initSkeleton(p)
  sc.markDone(p) // t=0，done=1，但 remain=600 → 挂 minTimer
  assert.strictEqual(p.data.isLoading, true, '未到 600ms 仍显骨架')
  t.mock.timers.tick(599)
  assert.strictEqual(p.data.isLoading, true, '599ms 仍显骨架')
  t.mock.timers.tick(1) // t=600
  assert.strictEqual(p.data.isLoading, false, '600ms 收骨架')
  assert.strictEqual(p.data.contentReady, false, 'content-gate 尚未揭示')
  t.mock.timers.tick(50)
  assert.strictEqual(p.data.contentReady, true, '+50ms 揭示内容')
})

test('MAX_TIMEOUT 兜底：即使 done=0 也 force 收骨架', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'] })
  const p = fakePage()
  sc.initSkeleton(p) // 从不 markDone（模拟接口挂住）
  t.mock.timers.tick(8000) // MAX_TIMEOUT → force hide（remain 已负 → 立即）
  assert.strictEqual(p.data.isLoading, false, '超时兜底强制收骨架')
})

test('teardown 清理全部 timer → 卸载后不再 setData', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'] })
  const p = fakePage()
  sc.initSkeleton(p)
  sc.markDone(p) // minTimer 挂在 600ms
  const callsBefore = p.calls
  sc.teardown(p) // t≈0 卸载：应清掉 minTimer + maxTimer
  t.mock.timers.tick(10000)
  assert.strictEqual(p.data.isLoading, true, '卸载后骨架回调不再触发')
  assert.strictEqual(p.calls, callsBefore, '卸载后无任何 setData')
})

test('已揭示后再 markDone → 幂等 no-op', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'] })
  const p = fakePage()
  sc.initSkeleton(p)
  sc.markDone(p)
  t.mock.timers.tick(700) // 收骨架
  const calls = p.calls
  sc.markDone(p) // isLoading 已 false → 守卫 no-op
  assert.strictEqual(p.calls, calls, '重复 markDone 不再 setData')
})

test('initSkeleton 重入 → 清掉上一轮 timer，旧回调不再 fire（reload 复位场景）', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'] })
  const p = fakePage()
  sc.initSkeleton(p)
  sc.markDone(p) // 旧 minTimer 挂在 600ms
  t.mock.timers.tick(100) // t=100，未到 600
  sc.initSkeleton(p) // 重入：应先 teardown 旧 min/max timer
  const callsAfterReinit = p.calls || 0
  t.mock.timers.tick(600) // 越过旧 minTimer 原定时刻(t=700)
  assert.strictEqual(p.data.isLoading, true, '旧 minTimer 已被清，未 setData 收骨架')
  assert.strictEqual(p.calls || 0, callsAfterReinit, '重入后旧回调无任何 setData')
})

test('未 initSkeleton 时 markDone/teardown 安全（无 _sk 不抛）', () => {
  const p = fakePage()
  assert.doesNotThrow(() => sc.markDone(p))
  assert.doesNotThrow(() => sc.teardown(p))
})
