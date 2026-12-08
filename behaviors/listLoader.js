// behaviors/listLoader.js — 分页加载状态机
// 把散落十余页的"currpage/hasMore/concat/isLoading"手写逻辑抽成 behavior，响应归一走 normalize。
// 与 list-status 组件字段打通（hasData/isLoading/hasMore）。业务字段映射由页面传 mapItem 注入。
import { handleRes } from '../api/normalize'

export const listLoaderBehavior = Behavior({
  data: {
    list: [],
    pageNum: 1,
    pageSize: 10,
    total: 0,
    hasMore: true,
    isLoading: false,
    isRefreshing: false,
    loadError: false,
  },

  methods: {
    // fetcher(pageNum, pageSize) => Promise<原始响应>
    // opts: { refresh, mapItem(item), listField='list', totalField='total' }
    loadList(fetcher, opts = {}) {
      const { refresh = false, mapItem, listField = 'list', totalField = 'total' } = opts
      if (this.data.isLoading) return Promise.resolve()
      if (!refresh && !this.data.hasMore) return Promise.resolve()

      const pageNum = refresh ? 1 : this.data.pageNum
      this.setData({ isLoading: true, isRefreshing: refresh, loadError: false })

      return fetcher(pageNum, this.data.pageSize)
        .then((res) => {
          const r = handleRes(res)
          if (!r.ok) {
            this.setData({ isLoading: false, isRefreshing: false, loadError: true })
            return
          }
          const payload = r.data || {}
          // 兼容两种返回：data 直接是数组 / data.{listField,totalField}
          const rawList = Array.isArray(payload) ? payload : payload[listField] || []
          const total = Array.isArray(payload) ? rawList.length : payload[totalField] || 0
          const newItems = mapItem ? rawList.map(mapItem) : rawList
          const list = refresh ? newItems : this.data.list.concat(newItems)
          this.setData({
            list,
            total,
            pageNum: pageNum + 1,
            hasMore: list.length < total,
            isLoading: false,
            isRefreshing: false,
          })
        })
        .catch(() => this.setData({ isLoading: false, isRefreshing: false, loadError: true }))
    },

    refreshList(fetcher, opts = {}) {
      return this.loadList(fetcher, Object.assign({}, opts, { refresh: true }))
    },

    resetList() {
      this.setData({ list: [], pageNum: 1, total: 0, hasMore: true, isLoading: false, isRefreshing: false, loadError: false })
    },
  },
})
