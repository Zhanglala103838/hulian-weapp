// components/comment-item/index.js — 评论卡片项（点赞/回复事件与楼中楼回复列表）
Component({
  properties: {
    author: {
      type: String,
      value: '',
      observer() {
        this._syncInitial()
      },
    },
    avatarText: {
      type: String,
      value: '',
      observer() {
        this._syncInitial()
      },
    },
    avatarSrc: {
      type: String,
      value: '',
      observer() {
        this.setData({ imgError: false })
      },
    },
    time: {
      type: String,
      value: '',
    },
    content: {
      type: String,
      value: '',
    },
    likes: {
      type: Number,
      value: 0,
    },
    liked: {
      type: Boolean,
      value: false,
    },
    replies: {
      type: Array,
      value: [], // [{ author, content, time }]
    },
  },

  data: {
    initial: '?',
    imgError: false,
  },

  lifetimes: {
    attached() {
      this._syncInitial()
    },
  },

  methods: {
    _syncInitial() {
      const source = String(this.properties.avatarText || this.properties.author || '').trim()
      const initial = source ? source.slice(0, 1).toUpperCase() : '?'
      this.setData({ initial })
    },
    onImageError() {
      this.setData({ imgError: true })
    },
    onLikeTap() {
      const nextLiked = !this.properties.liked
      const nextLikes = Math.max(0, (Number(this.properties.likes) || 0) + (nextLiked ? 1 : -1))
      this.triggerEvent('like', { liked: nextLiked, likes: nextLikes })
    },
    onReplyTap() {
      this.triggerEvent('reply', { author: this.properties.author })
    },
  },
})
