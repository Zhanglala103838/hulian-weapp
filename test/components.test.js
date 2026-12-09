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

test('base-popup & input-field & textarea-field：单向数据流关闭、usePortal 开关与无框分组横向表单行', () => {
  const popup = mountComponent('base-popup', { show: true, usePortal: false, bare: true })
  assert.equal(popup.data.usePortal, false)
  assert.equal(popup.scrollLock.lockCount, 1)
  popup.onClose()
  assert.equal(popup.lastEvent('close').name, 'close')
  assert.equal(popup.data.show, true, '受控 base-popup 关闭时不应自改内部 show')
  popup.setProps({ show: false })
  assert.equal(popup.scrollLock.lockCount, 0)
  popup.unmount()

  const input = mountComponent('input-field', { label: '收件人', layout: 'horizontal', bordered: false })
  input.onInput({ detail: { value: '张三' } })
  assert.deepEqual(input.lastEvent('change').detail, { value: '张三' })
  input.unmount()

  const ta = mountComponent('textarea-field', {
    label: '详细地址',
    layout: 'horizontal',
    bordered: false,
    minHeight: '280rpx',
  })
  ta.onInput({ detail: { value: '测试路 1 号' } })
  assert.equal(ta.data.charCount, 7)
  assert.deepEqual(ta.lastEvent('change').detail, { value: '测试路 1 号' })
  ta.unmount()
})

test('fab & image-upload-grid：展开态 toggle 事件极性一致、初始 list 归一化与 null 防御', () => {
  const fab = mountComponent('fab', {
    actions: [
      { key: 'post', label: '发动态' },
      { key: 'scan', label: '扫一扫' },
    ],
  })
  assert.equal(fab.data.expanded, false)
  fab.onMainTap()
  assert.equal(fab.data.expanded, true)
  assert.deepEqual(fab.lastEvent('toggle').detail, { expanded: true })

  fab.onMainTap()
  assert.equal(fab.data.expanded, false)
  assert.deepEqual(fab.lastEvent('toggle').detail, { expanded: false })
  fab.unmount()

  let chooseCount = 0
  const grid = mountComponent(
    'image-upload-grid',
    { list: ['https://cdn.example.com/1.jpg'], maxCount: 3 },
    {
      wx: {
        chooseMedia: () => {
          chooseCount += 1
        },
        previewImage: () => {},
      },
    }
  )
  assert.equal(grid.data.normalizedList.length, 1)
  assert.equal(grid.data.normalizedList[0].url, 'https://cdn.example.com/1.jpg')

  // 外部传入 null 时，各交互入口不抛 TypeError
  grid.setProps({ list: null })
  assert.deepEqual(grid.data.normalizedList, [])
  assert.doesNotThrow(() => {
    grid.onChoose()
    grid.onChooseVideo()
    grid.onPreview({ currentTarget: { dataset: { url: '' } } })
    grid.onRemove({ currentTarget: { dataset: { index: 0 } } })
  })
  assert.equal(chooseCount, 2)
  grid.unmount()
})

test('radar-chart & pill-select & qr-code & fab：边界夹紧、尾行补位、容错自动升级与 SVG 属性净化', () => {
  // 1. radar-chart：<3 维度空保护 + 极值夹紧 + XML 转义
  const radarEmpty = mountComponent('radar-chart', { indicators: [{ label: 'A', value: 80 }] })
  assert.equal(radarEmpty.data.svgUrl, '')
  radarEmpty.unmount()

  const radar = mountComponent('radar-chart', {
    indicators: [
      { label: '速度<1>', value: 150, max: 100 },
      { label: '力量"2"', value: -20, max: 100 },
      { label: '技术&3', value: 80, max: 100 },
    ],
    strokeColor: '#1B5E40" onload="evil()',
    showValues: true,
  })
  assert.ok(radar.data.svgUrl.startsWith('data:image/svg+xml,'))
  const decodedRadar = decodeURIComponent(radar.data.svgUrl.slice('data:image/svg+xml,'.length))
  assert.equal(decodedRadar.includes('onload="evil()'), false, 'strokeColor 引号已被转义为 &quot;')
  assert.ok(decodedRadar.includes('&lt;1&gt;'))
  radar.unmount()

  // 2. pill-select：3 项按 2 列切分应自动补齐 1 个隐形 placeholder 格，支持单选/多选与 disabled 拦截
  const pills = mountComponent('pill-select', {
    options: [
      { value: 'u8', label: 'U8', sub: '2018' },
      { value: 'u10', label: 'U10', sub: '2016', disabled: true },
      { value: 'u12', label: 'U12', sub: '2014' },
    ],
    columns: 2,
    value: 'u8',
  })
  assert.equal(pills.data.rows.length, 2)
  assert.equal(pills.data.rows[0].items[0].selected, true)
  assert.equal(pills.data.rows[1].items[1].placeholder, true, '尾行不足列数应自动补 placeholder 防 flex:1 拉宽')
  // 点击 disabled 项不触发 change
  pills.onItemTap({ currentTarget: { dataset: { ridx: 0, cidx: 1 } } })
  assert.equal(pills.lastEvent('change'), null)
  // 点击有效项触发单选 change
  pills.onItemTap({ currentTarget: { dataset: { ridx: 1, cidx: 0 } } })
  assert.equal(pills.lastEvent('change').detail.value, 'u12')
  // 切换多选模式
  pills.setProps({ multiple: true, value: ['u8'] })
  pills.onItemTap({ currentTarget: { dataset: { ridx: 1, cidx: 0 } } })
  assert.deepEqual([...pills.lastEvent('change').detail.value], ['u8', 'u12'])
  pills.unmount()

  // 3. qr-code：带 badgeText 时自动升级容错率且净化非法颜色引号，点击抛出 tap 事件
  const qr = mountComponent('qr-code', {
    text: 'FFC-T-2606210018-A',
    badgeText: 'T1',
    colorDark: '#0E1F18" onclick="x',
    colorLight: '#FFFCF1><script>',
  })
  assert.ok(qr.data.svgUrl.startsWith('data:image/svg+xml,'))
  const decodedQr = decodeURIComponent(qr.data.svgUrl.slice('data:image/svg+xml,'.length))
  assert.equal(/["<>]/.test(decodedQr.match(/fill="([^"]*)"/)[1]), false, 'SVG 属性值不应残留未净化引号或尖括号')
  qr.onTap()
  assert.equal(qr.lastEvent('tap').detail.text, 'FFC-T-2606210018-A')
  qr.unmount()

  // 4. icon 与 fab：icon 动态颜色属性净化 + fab 定制尺寸/矢量图标点击事件
  const safeIcon = mountComponent('icon', { name: 'plus', color: '#112233" onload="x', strokeWidth: 2.5 })
  const decodedIcon = decodeURIComponent(safeIcon.data.imageUrl.slice('data:image/svg+xml,'.length))
  assert.equal(decodedIcon.includes('" onload='), false)
  safeIcon.unmount()

  const fab = mountComponent('fab', {
    usePortal: true,
    iconName: 'plus',
    buttonSize: '112rpx',
    offsetSide: 36,
    haptic: false,
  })
  fab.onMainTap()
  assert.equal(fab.lastEvent('tap').name, 'tap')
  fab.unmount()
})

test('select-popup & list-search & privacy-popup & sheetDrag & datetime-picker & stepper-input：多模交互与边界回归', () => {
  // 1. list-search：输入、检索与重置
  const ls = mountComponent('list-search', { value: '产品', placeholder: '搜索' })
  ls.onInput({ detail: { value: '架构师' } })
  assert.equal(ls.lastEvent('change').detail.value, '架构师')
  ls.onSearch()
  assert.equal(ls.lastEvent('search').name, 'search')
  ls.onReset()
  assert.equal(ls.lastEvent('reset').name, 'reset')
  ls.unmount()

  // 2. select-popup：NFKC 单选搜索过滤 + 多选确认 + 级联 minDepth 校验
  const sp = mountComponent('select-popup', {
    show: true,
    searchable: true,
    value: 'fe',
    options: [
      { label: '前端工程师', value: 'fe', searchText: 'Web 小程序' },
      { label: '后端工程师', value: 'be', searchText: 'Go PHP' },
    ],
  })
  assert.equal(sp.data.visibleOptions.length, 2)
  sp.search({ detail: { value: '小程序' } })
  assert.equal(sp.data.visibleOptions.length, 1)
  assert.equal(sp.data.visibleOptions[0].value, 'fe')
  sp.select({ currentTarget: { dataset: { index: 0 } } })
  assert.equal(sp.lastEvent('select').detail.value, 'fe')
  sp.unmount()

  const spCascade = mountComponent('select-popup', {
    show: true,
    cascade: true,
    confirmable: true,
    minDepth: 2,
    value: 'tech',
    options: [
      {
        label: '技术研发',
        value: 'tech',
        children: [{ label: '前端架构', value: 'fe-arch' }],
      },
    ],
  })
  assert.equal(spCascade.data.confirmDisabled, true, '未达 minDepth=2 时确认按钮禁用')
  spCascade.setProps({ value: 'fe-arch' })
  assert.equal(spCascade.data.confirmDisabled, false, '达到 minDepth=2 时可确认')
  spCascade.confirmSelection()
  assert.equal(spCascade.lastEvent('select').detail.value, 'fe-arch')
  assert.equal(spCascade.lastEvent('select').detail.selectedOptions.length, 2)
  spCascade.unmount()

  // 3. privacy-popup：拦截 wx.onNeedPrivacyAuthorization 并驱动 agree 结算
  let registeredPrivacyCb = null
  const resolvedActions = []
  const pp = mountComponent(
    'privacy-popup',
    {},
    {
      wx: {
        getPrivacySetting(opts) {
          opts.success({ privacyContractName: '《小程序隐私保护指引》' })
        },
        onNeedPrivacyAuthorization(cb) {
          registeredPrivacyCb = cb
        },
        openPrivacyContract() {},
      },
    }
  )
  assert.equal(typeof registeredPrivacyCb, 'function')
  registeredPrivacyCb((payload) => resolvedActions.push(payload), { referrer: 'chooseAvatar' })
  assert.equal(pp.data.mounted, true)
  pp.onAgree()
  assert.equal(pp.data.visible, false)
  assert.equal(resolvedActions[0].event, 'agree')
  assert.equal(resolvedActions[0].buttonId, 'privacy-agree-btn')
  pp.unmount()

  // 4. datetime-picker：毫秒时间戳输入 + minDate/maxDate 边界与闰年自动夹紧
  const minTs = new Date(2020, 0, 1).getTime()
  const maxTs = new Date(2026, 11, 31).getTime()
  const dtp = mountComponent('datetime-picker', {
    type: 'date',
    minDate: minTs,
    maxDate: maxTs,
    value: new Date(2024, 1, 29).getTime(),
  })
  assert.equal(dtp.data.columns[0][0].value, 2020)
  assert.equal(dtp.data.columns[0][dtp.data.columns[0].length - 1].value, 2026)
  dtp.onConfirm()
  assert.equal(dtp.lastEvent('confirm').detail.value, '2024-02-29')
  assert.equal(typeof dtp.lastEvent('confirm').detail.timestamp, 'number')
  dtp.unmount()

  // 5. stepper-input：allowEmpty + integer + null max 无上界锁死
  const st = mountComponent('stepper-input', { value: '', min: 0, max: null, integer: true, allowEmpty: true })
  assert.equal(st.data.innerValue, '')
  st.onPlus()
  assert.equal(st.lastEvent('change').detail.value, 1)
  st.onBlur({ detail: { value: '' } })
  assert.equal(st.lastEvent('change').detail.value, '')
  st.unmount()

  // 6. icon：name="none" 静默不渲染兜底文字
  const emptyIcon = mountComponent('icon', { name: 'none' })
  assert.equal(emptyIcon.data.isImage, false)
  assert.equal(emptyIcon.data.maskUrl, '')
  assert.equal(emptyIcon.data.fallbackText, '')
  emptyIcon.unmount()
})
