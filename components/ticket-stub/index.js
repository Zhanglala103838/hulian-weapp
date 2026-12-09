// components/ticket-stub/index.js — 竖版撕口电子票券卡（半圆打孔撕口 + 票头信息带 + 核销码/操作插槽）
Component({
  options: { multipleSlots: true },
  externalClasses: ['custom-class', 'head-class', 'body-class'],

  properties: {
    // 顶部眉题 / 票种类别
    category: { type: String, value: '' },
    // 主标题
    title: { type: String, value: '' },
    // 时间/地点等副信息行
    metaPrimary: { type: String, value: '' },
    metaSecondary: { type: String, value: '' },
    // 票号与说明文字
    code: { type: String, value: '' },
    note: { type: String, value: '' },
    // 撕口两侧圆缺背景色（需与页面背景色一致以形成真实镂空感，不传走 var(--color-bg)）
    notchColor: { type: String, value: '' },
    // 自定义票头渐变/底色（不传走 var(--bg-titanium)）
    headBg: { type: String, value: '' },
  },
})
