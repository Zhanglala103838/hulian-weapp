// components/metric-card/index.js — 指标统计卡（核心数值/单位/涨跌趋势/说明）
Component({
  properties: {
    label: {
      type: String,
      value: '',
    },
    value: {
      type: String,
      value: '0',
    },
    unit: {
      type: String,
      value: '',
    },
    trend: {
      type: String,
      value: '', // '' | up | down | flat
    },
    delta: {
      type: String,
      value: '',
    },
    caption: {
      type: String,
      value: '',
    },
    tone: {
      type: String,
      value: 'neutral', // neutral | primary | success | warning | danger
    },
  },
})
