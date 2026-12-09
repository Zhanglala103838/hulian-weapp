// components/grid/index.js — 栅格布局容器（源自 Hulian UI Grid）
Component({
  options: {
    virtualHost: true,
    styleIsolation: 'apply-shared',
  },
  properties: {
    columns: { type: Number, value: 2 },
    gap: { type: Number, value: 16 },
    rowGap: { type: Number, value: -1 },
    colGap: { type: Number, value: -1 },
    customStyle: { type: String, value: '' },
  },
  data: {
    gridStyle: '',
  },
  observers: {
    'columns, gap, rowGap, colGap, customStyle': function (columns, gap, rowGap, colGap, customStyle) {
      const rg = rowGap >= 0 ? rowGap : gap
      const cols = Number(columns) || 2
      const extraCol =
        colGap >= 0 && cols > 1
          ? `--grid-col-width: calc((100% - ${(cols - 1) * colGap}rpx) / ${cols}); `
          : cols > 4
            ? `--grid-col-width: ${(100 / cols - 1.2).toFixed(2)}%; `
            : ''
      this.setData({
        gridStyle: `row-gap: ${rg}rpx; ${extraCol}${customStyle || ''}`,
      })
    },
  },
})
