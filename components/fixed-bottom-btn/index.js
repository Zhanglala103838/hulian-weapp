// components/fixed-bottom-btn/index.js
Component({
  /**
   * 组件的属性列表
   */
  properties: {
    // 布局模式: 'button' | 'icon-button' | 'price-button' | 'dual-button'
    mode: {
      type: String,
      value: 'button'
    },
    // 主按钮文字
    text: {
      type: String,
      value: ''
    },
    // 价格（price-button 模式）
    price: {
      type: String,
      value: ''
    },
    // 订单原价
    originalPrice: {
      type: String,
      value: ''
    },
    // 折扣金额
    discountAmount: {
      type: String,
      value: ''
    },
    // 左侧图标按钮列表（icon-button 模式）
    // 格式: [{ icon: 'service-o', text: '客服' }, { icon: 'star-o', text: '收藏' }]
    iconButtons: {
      type: Array,
      value: []
    },
    // 是否收藏（控制收藏图标状态）
    isFavorite: {
      type: Boolean,
      value: false
    },
    // 次要按钮文字（dual-button 模式）
    secondaryText: {
      type: String,
      value: '上一步'
    },
    // 是否显示次要按钮（dual-button 模式）
    showSecondary: {
      type: Boolean,
      value: true
    },
    // 主按钮是否禁用
    disabled: {
      type: Boolean,
      value: false
    },
    // 按钮类型: 'primary' | 'secondary' (次要按钮样式，灰色)
    type: {
      type: String,
      value: 'primary'
    },
    // 按钮状态: 'normal' | 'loading' | 'success' | 'error' (用于按钮动画)
    btnState: {
      type: String,
      value: 'normal'
    },
    // ========== 协议勾选（可选） ==========
    // 协议前缀文字，如 "我已阅读并同意"，为空则不显示协议行
    agreementText: {
      type: String,
      value: ''
    },
    // 协议链接列表，格式: ['《用户协议》', '《隐私条款》']
    agreementLinks: {
      type: Array,
      value: []
    },
    // 是否已同意协议（由页面控制）
    isAgreed: {
      type: Boolean,
      value: false
    },
    // 是否使用 root-portal（在 base-popup 内部时需设为 false，避免被弹窗遮罩层遮挡）
    usePortal: {
      type: Boolean,
      value: true
    }
  },

  /**
   * 组件的初始数据
   */
  data: {
    isExpanded: false, // 价格明细是否展开
    agreementShake: false // 协议抖动动画
  },

  /**
   * 组件的方法列表
   */
  methods: {
    handleTap() {
      if (this.properties.disabled) return;
      this.triggerEvent('click');
    },
    handleIconTap(e) {
      const { index, type } = e.currentTarget.dataset;
      this.triggerEvent('icontap', { index, type });
    },
    // 切换价格明细展开/收起
    togglePriceDetail() {
      this.setData({
        isExpanded: !this.data.isExpanded
      });
    },
    // 次要按钮点击（dual-button 模式）
    handleSecondaryTap() {
      this.triggerEvent('secondary');
    },
    // 切换协议勾选状态
    handleAgreeToggle() {
      this.triggerEvent('agree-change', { isAgreed: !this.properties.isAgreed });
    },
    // 点击协议链接
    handleAgreementLinkTap(e) {
      const { index } = e.currentTarget.dataset;
      this.triggerEvent('agreement-tap', { index });
    },
    /**
     * 触发协议行抖动动画（供页面通过 selectComponent 调用）
     */
    shakeAgreement() {
      this.setData({ agreementShake: true });
      setTimeout(() => {
        this.setData({ agreementShake: false });
      }, 600);
    }
  }
})