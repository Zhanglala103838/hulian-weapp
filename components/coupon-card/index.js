Component({
  options: {
    styleIsolation: 'isolated'
  },

  properties: {
    // 券名称
    name: { type: String, value: '' },
    // 金额数值（满减传面额如 "10"，折扣传折数如 "8.5"，都传字符串）
    amount: { type: null, value: '' },
    // 券形态：full 满减（¥ 前缀） / discount 折扣（折 后缀）
    couponType: { type: String, value: 'full' },
    // 门槛文案（如 "满100可用" / "最多减20元" / "无上限"）
    threshold: { type: String, value: '' },
    // 有效期文案（如 "有效期至 2026-04-01"）
    expireText: { type: String, value: '' },
    // 底部备注（如使用说明 / 时间戳）
    note: { type: String, value: '' },
    // 状态：available / used / expired
    status: { type: String, value: 'available' },
    // 操作按钮文案（空则不渲染按钮）
    actionText: { type: String, value: '' },
    // 操作按钮是否禁用（用于「已领取 / 已领完」等不可点态，卡片本身不置灰）
    actionDisabled: { type: Boolean, value: false }
  },

  observers: {
    'status, actionDisabled': function (status, actionDisabled) {
      const dimmed = status === 'used' || status === 'expired';
      this.setData({
        dimmed,
        // 卡片置灰或调用方主动禁用时，按钮不可点
        actionOff: dimmed || actionDisabled
      });
    }
  },

  data: {
    dimmed: false,
    actionOff: false
  },

  methods: {
    onAction() {
      if (this.data.actionOff) return;
      this.triggerEvent('action');
    }
  }
})
