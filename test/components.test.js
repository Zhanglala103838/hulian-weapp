const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { mountComponent, createScrollLockMock } = require('./helpers/componentHarness')

const COMP_ROOT = path.resolve(__dirname, '..', 'components')

function listExistingComponents() {
  if (!fs.existsSync(COMP_ROOT)) return []
  return fs
    .readdirSync(COMP_ROOT, { withFileTypes: true })
    .filter((d) => d.isDirectory() && !d.name.startsWith('.'))
    .map((d) => d.name)
    .sort()
}

test('全量组件挂载/就绪/卸载冒烟：全部现存组件生命周期无异常且零锁泄漏', () => {
  const names = listExistingComponents()
  assert.ok(names.length > 0, 'components/ 目录不应为空')
  for (const name of names) {
    const inst = mountComponent(name)
    assert.equal(typeof inst.data, 'object', `${name} data 应为对象`)
    inst.unmount()
    assert.equal(inst.scrollLock.lockCount, 0, `${name} 默认态卸载不应残留 scrollLock`)
  }
})

test('全部浮层/弹窗组件：打开态路由销毁必释放 scrollLock，关闭态销毁不误解他人锁', () => {
  const names = listExistingComponents()
  for (const name of names) {
    const js = fs.readFileSync(path.join(COMP_ROOT, name, 'index.js'), 'utf8')
    if (!js.includes('scrollLock')) continue

    // 1. 打开态直接卸载 → 引用计数必须归零
    const sharedOpenLock = createScrollLockMock()
    const openProps = {}
    if (/\bshow\s*:/.test(js)) openProps.show = true
    else if (/\bvisible\s*:/.test(js)) openProps.visible = true
    else if (/\bopen\s*:/.test(js)) openProps.open = true
    const instOpen = mountComponent(name, openProps, { scrollLock: sharedOpenLock })
    instOpen.unmount()
    assert.equal(sharedOpenLock.lockCount, 0, `${name} 在打开态卸载后必须释放 scrollLock`)

    // 2. 未打开态卸载 → 不得误扣其他弹窗持有的锁计数
    const sharedOtherLock = createScrollLockMock()
    sharedOtherLock.lock() // 模拟同页另一弹窗正在打开（lockCount = 1）
    const instClosed = mountComponent(name, {}, { scrollLock: sharedOtherLock })
    instClosed.unmount()
    assert.equal(sharedOtherLock.lockCount, 1, `${name} 未打开态卸载不得误解其他弹窗持有的 scrollLock`)
  }
})

test('button：正常点击触发 click，disabled / loading 态拦截点击，openType 透传事件', () => {
  const btn = mountComponent('button', { text: '提交' })
  btn.onTap({ detail: { x: 10, y: 20 } })
  assert.equal(btn.events.length, 1)
  assert.equal(btn.lastEvent('click').name, 'click')

  btn.clearEvents()
  btn.setProps({ loading: true })
  btn.onTap({ detail: {} })
  assert.equal(btn.events.length, 0, 'loading 态应拦截点击')

  btn.setProps({ loading: false, disabled: true })
  btn.onTap({ detail: {} })
  assert.equal(btn.events.length, 0, 'disabled 态应拦截点击')

  btn.onGetPhoneNumber({ detail: { code: 'mock-phone-code' } })
  assert.deepEqual(btn.lastEvent('getphonenumber').detail, { code: 'mock-phone-code' })
  btn.unmount()
})

test('stepper-input：加减步进、浮点精度修正、[min,max] 边界夹紧与非法失焦回退', () => {
  const stepper = mountComponent('stepper-input', { value: 1, min: 0, max: 2, step: 0.5 })
  assert.equal(stepper.data.innerValue, 1)

  stepper.onPlus()
  assert.equal(stepper.data.innerValue, 1.5)
  assert.deepEqual(stepper.lastEvent('change').detail, { value: 1.5 })

  stepper.onPlus()
  assert.equal(stepper.data.innerValue, 2)
  assert.equal(stepper.data.plusDisabled, true)

  // 达上限继续点加号不越界、不重复触发事件
  const countBefore = stepper.events.length
  stepper.onPlus()
  assert.equal(stepper.data.innerValue, 2)
  assert.equal(stepper.events.length, countBefore)

  // 输入超界数字自动夹紧，输入 NaN 自动恢复原值
  stepper.onBlur({ detail: { value: '99' } })
  assert.equal(stepper.data.innerValue, 2)
  stepper.onBlur({ detail: { value: '-5' } })
  assert.equal(stepper.data.innerValue, 0)
  assert.equal(stepper.data.minusDisabled, true)

  stepper.onBlur({ detail: { value: 'not-a-number' } })
  assert.equal(stepper.data.innerValue, 0)
  stepper.unmount()
})

test('tabs：默认激活首个非禁用项、切换触发 change、禁用项点击拦截', () => {
  const items = [
    { key: 'a', label: '禁用项', disabled: true },
    { key: 'b', label: '推荐' },
    { key: 'c', label: '最新' },
  ]
  const tabs = mountComponent('tabs', { items })
  assert.equal(tabs.data.currentKey, 'b', '未传 activeKey 时应自动选中首个可用项')

  // 点击禁用项 index=0 被拦截
  tabs.onSelect({ currentTarget: { dataset: { index: 0 } } })
  assert.equal(tabs.data.currentKey, 'b')
  assert.equal(tabs.events.length, 0)

  // 点击普通项 index=2 切换并派发 change
  tabs.onSelect({ currentTarget: { dataset: { index: 2 } } })
  assert.equal(tabs.data.currentKey, 'c')
  assert.equal(tabs.lastEvent('change').detail.key, 'c')

  // 外部受控更新 activeKey
  tabs.setProps({ activeKey: 'b' })
  assert.equal(tabs.data.currentKey, 'b')
  tabs.unmount()
})

test('action-sheet & alert-dialog：两阶段显隐动画、scrollLock 对称加解锁与菜单项交互', () => {
  const sheet = mountComponent('action-sheet', {
    actions: [
      { name: '编辑' },
      { name: '已归档', disabled: true },
      { name: '删除', danger: true },
    ],
    closeOnMask: false,
  })
  assert.equal(sheet.scrollLock.locked, false)

  // 打开：立即加锁并 rendered=true，下一帧定时器后 visible=true
  sheet.setProps({ show: true })
  assert.equal(sheet.scrollLock.lockCount, 1)
  assert.equal(sheet.data.rendered, true)
  sheet.flushTimers()
  assert.equal(sheet.data.visible, true)

  // closeOnMask=false 时点遮罩不关闭
  sheet.onMaskTap()
  assert.equal(sheet.lastEvent('close'), null)

  // 点击禁用项不触发 select，点击有效项触发 select
  sheet.onSelect({ currentTarget: { dataset: { index: 1 } } })
  assert.equal(sheet.lastEvent('select'), null)
  sheet.onSelect({ currentTarget: { dataset: { index: 2 } } })
  assert.deepEqual(sheet.lastEvent('select').detail, {
    index: 2,
    item: { name: '删除', danger: true },
  })

  // 关闭：退场定时器结束后解锁并卸载 DOM
  sheet.setProps({ show: false })
  assert.equal(sheet.data.visible, false)
  sheet.flushTimers()
  assert.equal(sheet.data.rendered, false)
  assert.equal(sheet.scrollLock.lockCount, 0)
  sheet.unmount()

  // alert-dialog 初始 visible=true 挂载不双重加锁
  const dlg = mountComponent('alert-dialog', { visible: true, title: '确认删除' })
  assert.equal(dlg.scrollLock.lockCount, 1)
  dlg.onConfirm()
  assert.equal(dlg.lastEvent('confirm').name, 'confirm')
  dlg.setProps({ visible: false })
  dlg.flushTimers()
  assert.equal(dlg.scrollLock.lockCount, 0)
  dlg.unmount()
})

test('switch-control & checkbox-group：状态翻转、haptic 调用与 max 最大可选数上限控制', () => {
  let vibrated = 0
  const sw = mountComponent('switch-control', { checked: false, haptic: true }, {
    wx: { vibrateShort: () => { vibrated += 1 } },
  })
  sw.onToggle()
  assert.equal(sw.data.checked, true)
  assert.equal(vibrated, 1)
  assert.deepEqual(sw.lastEvent('change').detail, { checked: true })
  sw.unmount()

  const cbg = mountComponent('checkbox-group', {
    options: [
      { label: 'A', value: 'a' },
      { label: 'B', value: 'b' },
      { label: 'C', value: 'c' },
    ],
    value: ['a'],
    max: 2,
  })
  // 勾选 B（达上限 2）
  cbg.onToggleItem({ currentTarget: { dataset: { index: 1 } } })
  assert.deepEqual(cbg.data.value, ['a', 'b'])
  assert.equal(cbg.data.items[2].disabled, true, '达 max=2 后未勾选项应自动置灰')

  // 尝试勾选第 3 项 C 被拦截
  cbg.onToggleItem({ currentTarget: { dataset: { index: 2 } } })
  assert.deepEqual(cbg.data.value, ['a', 'b'])

  // 取消 A 后 C 恢复可选
  cbg.onToggleItem({ currentTarget: { dataset: { index: 0 } } })
  assert.deepEqual(cbg.data.value, ['b'])
  assert.equal(cbg.data.items[2].disabled, false)
  cbg.unmount()
})

test('accordion & search-bar & icon：单选/多选折叠、搜索清空、图标别名解析', () => {
  const items = [
    { key: 'k1', title: '面板 1' },
    { key: 'k2', title: '面板 2' },
    { key: 'k3', title: '禁用', disabled: true },
  ]
  const acc = mountComponent('accordion', { items, value: 'k1', multiple: false })
  assert.deepEqual(acc.data.openMap, { k1: true })

  // 单选模式下点开 k2 自动收起 k1
  acc.onToggle({ currentTarget: { dataset: { index: 1 } } })
  assert.deepEqual(acc.data.openMap, { k2: true })
  assert.equal(acc.lastEvent('change').detail.value, 'k2')

  // 多选模式下 k1 与 k2 并存
  acc.setProps({ multiple: true })
  acc.onToggle({ currentTarget: { dataset: { index: 0 } } })
  assert.deepEqual(acc.data.openMap, { k2: true, k1: true })
  acc.unmount()

  const sb = mountComponent('search-bar', { value: '小程序', readonly: false })
  sb.onWrapTap()
  assert.equal(sb.lastEvent('tap'), null, '非只读模式点外层不触发只读跳转 tap')
  sb.setProps({ readonly: true })
  sb.onWrapTap()
  assert.equal(sb.lastEvent('tap').name, 'tap')
  sb.onClear()
  assert.equal(sb.events.some((e) => e.name === 'clear'), true)
  assert.deepEqual(sb.lastEvent('input').detail, { value: '' })
  sb.unmount()

  // icon 历史别名（如 home-o -> house）应生成有效 SVG data URI
  const icon = mountComponent('icon', { name: 'home-o', size: '40rpx' })
  assert.equal(icon.data.isImage, true)
  assert.ok(String(icon.data.imageUrl || '').startsWith('data:image/svg+xml,'), '内置图标别名应解析出 SVG data URI')
  icon.unmount()
})
