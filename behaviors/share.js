// behaviors/share.js — 统一分享。页面混入后自带 onShareAppMessage/onShareTimeline，可在页面覆写
// 朋友圈单页模式 scene==1154 有大量 API 限制（refs skill wechat-miniprogram-sharetimeline-scene-1154）
import { store } from '../store/index'

export const shareBehavior = Behavior({
  methods: {
    onShareAppMessage() {
      return {
        title: store.defaultShareText,
        imageUrl: store.defaultShareImg,
        path: `/pages/home/index?inviteOpenid=${store.openid}`,
      }
    },
    onShareTimeline() {
      return {
        title: store.defaultShareText,
        query: `inviteOpenid=${store.openid}`,
      }
    },
  },
})
