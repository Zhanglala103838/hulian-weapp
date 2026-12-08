const test = require('node:test')
const assert = require('node:assert/strict')
const { withTimeout, withLock, createDelayedLoading, createTimerBag } = require('../utils/asyncGuards')

test('withTimeout 快响应返回原值，超时返回 fallback', async () => {
  const fast = await withTimeout(Promise.resolve('ok'), 50, 'timeout')
  assert.equal(fast, 'ok')

  const slow = await withTimeout(new Promise(() => {}), 15, 'fallback')
  assert.equal(slow, 'fallback')
})

test('withLock 并发拦截且抛错后 finally 必释放锁', async () => {
  const ctx = { data: {}, setData(p) { Object.assign(this.data, p) } }
  let ran = 0

  const p1 = withLock(ctx, 'submitting', async () => {
    ran += 1
    await new Promise((r) => setTimeout(r, 15))
    throw new Error('boom')
  }, { syncData: true })

  // 在途并发调用被拦
  const p2 = await withLock(ctx, 'submitting', async () => { ran += 1 })
  assert.deepEqual(p2, { locked: true })
  assert.equal(ctx.data.submitting, true)

  await assert.rejects(p1, /boom/)
  assert.equal(ran, 1)
  assert.equal(ctx.data.submitting, false)

  // 锁已释放，下一次可正常执行
  const res = await withLock(ctx, 'submitting', async () => 'done')
  assert.equal(res, 'done')
})

test('createDelayedLoading 快请求不弹 loading，慢请求弹且 dispose 自动关闭', async () => {
  let shown = 0
  let hidden = 0
  const loader = createDelayedLoading({
    delayMs: 20,
    showLoading: () => { shown += 1 },
    hideLoading: () => { hidden += 1 },
  })

  // 快请求：未到 20ms 就结束，不触发 showLoading
  const s1 = loader.begin()
  loader.end(s1)
  await new Promise((r) => setTimeout(r, 30))
  assert.equal(shown, 0)
  assert.equal(hidden, 0)

  // 慢请求：超过 20ms 后触发 showLoading，dispose 自动关闭
  const s2 = loader.begin()
  await new Promise((r) => setTimeout(r, 30))
  assert.equal(shown, 1)
  assert.equal(loader.isCurrent(s2), true)
  loader.dispose()
  assert.equal(hidden, 1)
  assert.equal(loader.isCurrent(s2), false)
})

test('createTimerBag 覆盖同名 timer 且 clearAll 一键清空', async () => {
  const bag = createTimerBag()
  let count = 0
  bag.setTimeout('a', () => { count += 10 }, 20)
  bag.setTimeout('a', () => { count += 1 }, 20) // 覆盖前一个
  bag.setInterval('b', () => { count += 100 }, 20)
  assert.equal(bag.activeCount(), 2)
  bag.clearAll()
  assert.equal(bag.activeCount(), 0)
  await new Promise((r) => setTimeout(r, 35))
  assert.equal(count, 0)
})
