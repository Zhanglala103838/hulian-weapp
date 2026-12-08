// components/card/index.js — 通用语义卡片容器（elevated/outlined/subtle + 可按压反馈）
Component({
  options: {
    multipleSlots: true,
  },

  properties: {
    title: {
      type: String,
      value: '',
    },
    subtitle: {
      type: String,
      value: '',
    },
    extra: {
      type: String,
      value: '',
    },
    variant: {
      type: String,
      value: 'elevated', // elevated | outlined | subtle
    },
    padding: {
      type: Boolean,
      value: true,
    },
    pressable: {
      type: Boolean,
      value: false,
    },
    overflowVisible: {
      type: Boolean,
      value: false,
    },
  },

  methods: {
    onTap() {
      if (this.properties.pressable) {
        this.triggerEvent('tap')
      }
    },
  },
})
