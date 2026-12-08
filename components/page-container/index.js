// components/page-container/index.js
Component({
  options: {
    multipleSlots: true // 开启多插槽支持
  },

  /**
   * 组件的属性列表
   */
  properties: {
    bgMode: {
      type: String,
      value: "color" // image , color
    },
    bgImg: {
      type: String,
      value: ""
    },
    colorStyle: {
      type: String,
      value: ""
    },
    // 下拉刷新相关
    refresherEnabled: {
      type: Boolean,
      value: false
    },
    refresherTriggered: {
      type: Boolean,
      value: false
    },
  },

  /**
   * 组件的初始数据
   */
  data: {
    isScrolled: false
  },

  lifetimes: {
    attached() {
      // 使用 IntersectionObserver 监听滚动位置，性能远优于 onPageScroll
      // 这里的逻辑是：观察 .scroll-sentinel 元素，它被放置在距离顶部 10px 的位置
      // 当它离开视口（滚动超过 10px）时，设置 scrolled=true
      // 当它进入视口（滚动回到 10px 以内）时，设置 scrolled=false
      // 使用 relativeToViewport 启用 Native Mode，性能最好
      this._observer = this.createIntersectionObserver({
        observeAll: false
      });
      this._observer
        .relativeTo('.page-scroll-container') 
        .observe('.scroll-sentinel', (res) => {
          // intersectionRatio === 0 表示完全离开视口（向上滚动超过了阈值）
          // intersectionRatio > 0 表示在视口内（在顶部）
          const isScrolled = res.intersectionRatio === 0;
          
          if (isScrolled !== this.data.isScrolled) {
            this.setData({ isScrolled });
            this.triggerEvent('scrollStateChange', { isScrolled });
          }
        });
    },
    detached() {
      if (this._observer) {
        this._observer.disconnect();
      }
    }
  },

  /**
   * 组件的方法列表
   */
  methods: {
    // 下拉刷新
    onRefresherRefresh() {
      this.triggerEvent('refresherrefresh');
    },
    // 滚动到底部
    onScrollToLower() {
      this.triggerEvent('scrolltolower');
    },
    /**
     * 程序化滚动到指定位置（供页面通过 selectComponent 调用）
     * @param {number} top - 滚动到的垂直位置，传 99999 可滚到底部
     * @param {boolean} animated - 是否使用动画，默认 true
     */
    scrollTo(top, animated = true) {
      this.createSelectorQuery()
        .select('.page-scroll-container')
        .node()
        .exec((res) => {
          if (res[0] && res[0].node) {
            res[0].node.scrollTo({ top, animated });
          }
        });
    }
  }
})