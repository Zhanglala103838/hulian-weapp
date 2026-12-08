// components/affix/index.js — 吸顶固钉容器（基于 CSS position: sticky）
Component({
  properties: {
    // 吸顶距离（单位 rpx）
    offsetTop: {
      type: Number,
      value: 0,
    },
    zIndex: {
      type: Number,
      value: 30,
    },
  },
})
