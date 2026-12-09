const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')

function loadScrollLock(wxMock) {
  const src = fs
    .readFileSync(path.join(__dirname, '..', 'utils', 'scrollLock.js'), 'utf8')
    .replace(/export\s+default\s+/, 'module.exports = ')
  const sandbox = { module: { exports: null }, wx: wxMock }
  vm.runInNewContext(src, sandbox)
  return sandbox.module.exports
}

test('引用计数：多层嵌套弹窗只有全部关闭时才解锁', () => {
  const calls = []
  const lock = loadScrollLock({
    setPageStyle: (arg) => calls.push(arg.style.overflow),
  })

  lock.lock()
  assert.equal(lock.locked, true)
  assert.deepEqual(calls, ['hidden'])

  // 第二层弹窗打开不重复调 setPageStyle
  lock.lock()
  assert.equal(lock.locked, true)
  assert.deepEqual(calls, ['hidden'])

  // 关闭第二层弹窗仍保持锁定
  lock.unlock()
  assert.equal(lock.locked, true)
  assert.deepEqual(calls, ['hidden'])

  // 关闭第一层弹窗后真正解锁
  lock.unlock()
  assert.equal(lock.locked, false)
  assert.deepEqual(calls, ['hidden', 'auto'])

  // 多余 unlock 幂等安全
  lock.unlock()
  assert.equal(lock.locked, false)
  assert.deepEqual(calls, ['hidden', 'auto'])
})

test('reset() 强制清空嵌套计数并恢复滚动', () => {
  const calls = []
  const lock = loadScrollLock({
    setPageStyle: (arg) => calls.push(arg.style.overflow),
  })
  lock.lock()
  lock.lock()
  lock.reset()
  assert.equal(lock.locked, false)
  assert.deepEqual(calls, ['hidden', 'auto'])
})

test('subscribe 仅在锁定态边界变化时通知订阅者（联动 custom-tab-bar 避让）', () => {
  const events = []
  const lock = loadScrollLock({ setPageStyle: () => {} })
  const unsub = lock.subscribe((locked) => events.push(locked))

  lock.lock()
  lock.lock()
  lock.unlock()
  lock.unlock()
  unsub()
  lock.lock()

  assert.deepEqual(events, [true, false])
})

test('bindScrollContext 联动 Skyline ScrollViewContext.scrollEnabled', () => {
  const lock = loadScrollLock({})
  const ctx = { scrollEnabled: true }
  const unbind = lock.bindScrollContext(ctx)

  assert.equal(ctx.scrollEnabled, true)
  lock.lock()
  assert.equal(ctx.scrollEnabled, false)
  lock.unlock()
  assert.equal(ctx.scrollEnabled, true)

  unbind()
  lock.lock()
  assert.equal(ctx.scrollEnabled, true)
})
