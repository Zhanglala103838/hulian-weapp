const test = require('node:test')
const assert = require('node:assert/strict')
const { filterValidTemplates, requestSubscribe } = require('../utils/subscribe')

test('filterValidTemplates 过滤空值/占位符/重复并限制最多 3 条', () => {
  const valid = filterValidTemplates([
    '',
    'TODO_ORDER_PAID',
    'PLACEHOLDER_1',
    'tmpl_a',
    'tmpl_a',
    'tmpl_b',
    'tmpl_c',
    'tmpl_d',
  ])
  assert.deepEqual(valid, ['tmpl_a', 'tmpl_b', 'tmpl_c'])
})

test('无有效模板时跳过调用，不触发 errno 20001', async () => {
  let called = false
  const res = await requestSubscribe(['TODO_1', ''], {
    requestApi: () => {
      called = true
    },
  })
  assert.equal(called, false)
  assert.equal(res.skipped, true)
  assert.deepEqual(res.accepted, [])
})

test('用户部分同意时区分 accepted/rejected 并触发 onAccept', async () => {
  let reported = null
  const res = await requestSubscribe(['id1', 'id2'], {
    requestApi: ({ success }) => success({ id1: 'accept', id2: 'reject' }),
    onAccept: (ids) => {
      reported = ids
    },
  })
  assert.deepEqual(res.accepted, ['id1'])
  assert.deepEqual(res.rejected, ['id2'])
  assert.deepEqual(reported, ['id1'])
})

test('API fail 或抛错时永不 reject 阻塞主流程', async () => {
  const res = await requestSubscribe(['id1'], {
    requestApi: ({ fail }) => fail({ errMsg: 'requestSubscribeMessage:fail cancel' }),
  })
  assert.deepEqual(res.accepted, [])
  assert.deepEqual(res.rejected, ['id1'])
  assert.ok(res.error)
})
