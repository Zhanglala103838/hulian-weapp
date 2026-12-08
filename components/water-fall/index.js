// components/water-fall/index.js — 双列瀑布流
// 特性：双列高度均衡分配、50ms 批量测高合并、骨架屏、分页追加/整体刷新双模式
import { storeBindingsBehavior } from 'mobx-miniprogram-bindings'
import { store } from '../../store/index'

Component({
  behaviors: [storeBindingsBehavior],
  storeBindings: {
    store,
    fields: {
      screenHeight: 'screenHeight',
      systemInfo: 'systemInfo',
      bottomLift: 'bottomLiftHeight',
    },
  },

  externalClasses: ['my-class'],

  properties: {
    // 列表数据，约定字段：{ id, img, title, name, headimg, praise, praiseStatus }
    datas: {
      type: Array,
      value: [],
      observer() {
        this.init()
      },
    },
    // true = 整体刷新（切 tab 场景），false = 分页追加
    typeChange: {
      type: Boolean,
      value: false,
    },
    // 无数据时渲染 mock 占位卡片
    mock: {
      type: Boolean,
      value: false,
      observer() {
        this.init()
      },
    },
  },

  data: {
    leftList: [],
    rightList: [],
  },

  methods: {
    // 阿里云 OSS 图片追加压缩参数（宽 750 / q80 / webp）
    optimizeImageUrl(url) {
      if (!url) return url
      if (url.indexOf('aliyuncs.com') > -1 || url.indexOf('oss-cn-') > -1) {
        const separator = url.indexOf('?') > -1 ? '&' : '?'
        return `${url}${separator}x-oss-process=image/resize,w_750/quality,q_80/format,webp`
      }
      return url
    },

    preprocessData(data) {
      return data.map((item) => ({
        ...item,
        optimizedImg: this.optimizeImageUrl(item.img),
        imgLoaded: false,
      }))
    },

    // 50ms 节流窗口批量合并图片加载 setData，避免 15+ 张图并发 bindload 阻塞逻辑/渲染层通信
    onImageLoad(e) {
      const { col, pidx, idx } = e.currentTarget.dataset
      const listKey = col === 'left' ? 'leftList' : 'rightList'
      if (!this._imgLoadPending) this._imgLoadPending = {}
      this._imgLoadPending[`${listKey}[${pidx}][${idx}].imgLoaded`] = true
      if (!this._imgLoadTimer) {
        this._imgLoadTimer = setTimeout(() => {
          const patch = this._imgLoadPending
          this._imgLoadPending = null
          this._imgLoadTimer = null
          if (patch && this._attached !== false) this.setData(patch)
        }, 50)
      }
    },

    // 压缩图加载失败回退原图
    onImageError(e) {
      const { col, pidx, idx } = e.currentTarget.dataset
      const listKey = col === 'left' ? 'leftList' : 'rightList'
      const pageList = this.data[listKey] && this.data[listKey][pidx]
      const item = pageList && pageList[idx]
      if (!item || item.optimizedImg === item.img) return
      this.setData({ [`${listKey}[${pidx}][${idx}].optimizedImg`]: item.img })
    },

    generateMockData(count = 4) {
      const titles = ['示例标题：风景', '示例：美食记录', '示例：一段较长的标题用于测试瀑布流卡片的换行效果', '短标题']
      const names = ['用户A', '用户B', '设计师', '开发者']
      return Array.from({ length: count }, (_, i) => ({
        id: `mock-${i}`,
        title: titles[i % titles.length],
        name: names[i % names.length],
        img: '',
        headimg: '',
        praise: (i + 1) * 37,
        praiseStatus: 0,
        isMock: true,
        mockHeight: 280 + (i % 3) * 110,
      }))
    },

    init() {
      let rawDatas = this.properties.datas
      if (this.properties.mock && (!rawDatas || rawDatas.length === 0)) {
        rawDatas = this.generateMockData(4)
      }
      const _datas = this.preprocessData(rawDatas)
      const leftArr = []
      const rightArr = []
      if (_datas.length > 0) {
        this.getHeight().then((res) => {
          if (res === 'equal' || this.data.typeChange) res = 'left'
          for (let i = 0; i < _datas.length; i++) {
            const first = res === 'left' ? leftArr : rightArr
            const second = res === 'left' ? rightArr : leftArr
            if (i % 2 === 0) first.push(_datas[i])
            else second.push(_datas[i])
          }
          if (this.data.typeChange) {
            // 整体刷新：避免"刷新数组跑到最前面"问题，整组替换
            this.setData({ leftList: [leftArr], rightList: [rightArr] })
          } else {
            // 分页追加：只 setData 新增段，避免重复加载历史数据
            this.setData({
              ['leftList[' + this.data.leftList.length + ']']: leftArr,
              ['rightList[' + this.data.rightList.length + ']']: rightArr,
            })
          }
        })
      } else if (this.data.typeChange) {
        this.setData({ leftList: [], rightList: [] })
      }
    },

    // 比较两列高度，决定新数据从哪列开始铺
    getHeight() {
      return new Promise((resolve) => {
        const query = this.createSelectorQuery()
        query.select('#left').boundingClientRect()
        query.select('#right').boundingClientRect()
        query.exec((rects) => {
          if (!rects || !rects[0] || !rects[1]) return resolve('left')
          const leftH = rects[0].height
          const rightH = rects[1].height
          if (leftH === rightH) return resolve('equal')
          resolve(leftH <= rightH ? 'left' : 'right')
        })
      })
    },

    // 卡片点击：事件化，跳转/详情由页面决定
    onItemTap(e) {
      this.triggerEvent('itemtap', e.currentTarget.dataset)
    },

    // 点赞点击：事件化，接口调用与数据回写由页面决定（页面改 datas 后传回即可）
    onPraise(e) {
      this.triggerEvent('praise', e.currentTarget.dataset)
    },
  },

  lifetimes: {
    attached() {
      this._attached = true
    },
    ready() {
      this.init()
    },
    detached() {
      this._attached = false
      if (this._imgLoadTimer) {
        clearTimeout(this._imgLoadTimer)
        this._imgLoadTimer = null
      }
      this._imgLoadPending = null
    },
  },
})
