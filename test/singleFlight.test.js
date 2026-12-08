// test/singleFlight.test.js — 单飞包装单测（node:test，零依赖）
// 验证：并发共用一次调用、settle 后清空、失败不钉死、同步抛错也转成 rejection。
const { test } = require('node:test')
const assert = require('node:assert')

const { singleFlight } = require('../utils/singleFlight.js')

function deferred() {
  let resolve, reject
  const promise = new Promise((res, rej) => { resolve = res; reject = rej })
  return { promise, resolve, reject }
}

test('在途期间并发调用共用同一个 promise，只执行一次', async () => {
  let calls = 0
  const d = deferred()
  const run = singleFlight(() => { calls++; return d.promise })
  const a = run()
  const b = run()
  assert.strictEqual(a, b)
  d.resolve('ok')
  assert.deepStrictEqual(await Promise.all([a, b]), ['ok', 'ok'])
  await run()
  assert.strictEqual(calls, 2, 'settle 后再调用会重新发起')
})

test('失败后清空，下一次调用可以重试成功', async () => {
  let calls = 0
  const run = singleFlight(() => {
    calls++
    return calls === 1 ? Promise.reject(new Error('boom')) : Promise.resolve('second')
  })
  await assert.rejects(run(), /boom/)
  assert.strictEqual(await run(), 'second')
  assert.strictEqual(calls, 2)
})

test('同步抛错转为 rejection，且不会卡住后续调用', async () => {
  let calls = 0
  const run = singleFlight(() => {
    calls++
    if (calls === 1) throw new Error('sync')
    return 'fine'
  })
  await assert.rejects(run(), /sync/)
  assert.strictEqual(await run(), 'fine')
})

test('透传 this 与参数', async () => {
  const obj = {
    base: 10,
    add: singleFlight(function (n) { return this.base + n }),
  }
  assert.strictEqual(await obj.add(5), 15)
})
