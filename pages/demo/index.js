// pages/demo/index.js — Tab 2：组件目录（实时搜索 + 空态兜底 + 15 大类目 + 全局主题联动）
import { createStoreBindings } from 'mobx-miniprogram-bindings'
import { store } from '../../store/index'
const { syncNavCompact } = require('../../utils/pageScaffold')

const SEARCH_INDEX = [
  // 基础（原有 11）
  { name: 'base-cell', catId: 'base', catName: '基础', desc: '单元格，标题/值/箭头/必填' },
  { name: 'empty', catId: 'base', catName: '基础', desc: '简洁空态占位' },
  { name: 'empty-state', catId: 'base', catName: '基础', desc: '富空态占位，标题/副文/操作按钮' },
  { name: 'list-status', catId: 'base', catName: '基础', desc: '列表底部加载/没有更多三态' },
  { name: 'list-state-view', catId: 'base', catName: '基础', desc: '列表五态容器，加载/异常重试/空态' },
  { name: 'content-box', catId: 'base', catName: '基础', desc: '区块浮卡容器，查看更多/loading' },
  { name: 'page-skeleton', catId: 'base', catName: '基础', desc: '多变体页面骨架屏，5 种形态' },
  { name: 'reflective-card', catId: 'base', catName: '基础', desc: 'Titanium/Light 微光 3D 卡片容器' },
  { name: 'tag', catId: 'base', catName: '基础', desc: '语义徽章标签，5 色 × 3 形态' },
  { name: 'section-header', catId: 'base', catName: '基础', desc: '统一区块标题栏' },
  { name: 'setting-group', catId: 'base', catName: '基础', desc: 'iOS 分组设置列表，缩进分割线/徽标/危险项' },
  { name: 'icon', catId: 'base', catName: '基础', desc: '零依赖原生图标，支持角标/红点/旋转' },
  { name: 'image', catId: 'base', catName: '基础', desc: '增强图片，骨架占位/错误兜底/圆角/点击预览' },

  // 布局与移动交互（13）
  { name: 'stack', catId: 'layout', catName: '布局与移动', desc: '弹性堆叠布局，row/column/gap/wrap' },
  { name: 'grid', catId: 'layout', catName: '布局与移动', desc: '等宽多列栅格容器' },
  { name: 'divider', catId: 'layout', catName: '布局与移动', desc: '水平/垂直分隔线，文字/虚线' },
  { name: 'spacer', catId: 'layout', catName: '布局与移动', desc: '语义间距与 flex 撑开占位' },
  { name: 'aspect-ratio', catId: 'layout', catName: '布局与移动', desc: '宽高比锁定容器，16:9/4:3/1:1' },
  { name: 'container', catId: 'layout', catName: '布局与移动', desc: '内容安全宽度容器' },
  { name: 'scroll-area', catId: 'layout', catName: '布局与移动', desc: '边缘渐隐增强滚动区' },
  { name: 'accent-scope', catId: 'layout', catName: '布局与移动', desc: '区块级局部换肤容器' },
  { name: 'safe-area', catId: 'layout', catName: '布局与移动', desc: '顶部/底部安全区占位适配' },
  { name: 'fab', catId: 'layout', catName: '布局与移动', desc: '悬浮操作钮，子菜单展开/震动反馈' },
  { name: 'swipe-action', catId: 'layout', catName: '布局与移动', desc: '左右滑动操作项，吸附回弹' },
  { name: 'pull-to-refresh', catId: 'layout', catName: '布局与移动', desc: '原生 scroll-view 下拉刷新' },
  { name: 'wheel-picker', catId: 'layout', catName: '布局与移动', desc: '多列原生 picker-view 滚轮选择器' },

  // 排版与动效文字（14）
  { name: 'heading', catId: 'typography', catName: '排版文字', desc: '多级语义标题 H1~H6' },
  { name: 'text', catId: 'typography', catName: '排版文字', desc: '语义文本，多行省略/一键复制' },
  { name: 'prose', catId: 'typography', catName: '排版文字', desc: '长文阅读排版容器' },
  { name: 'code-block', catId: 'typography', catName: '排版文字', desc: '代码块与行内代码，行号/复制' },
  { name: 'kbd', catId: 'typography', catName: '排版文字', desc: '拟物快捷键按键徽章' },
  { name: 'typing-text', catId: 'typography', catName: '排版文字', desc: '打字机逐字循环动画' },
  { name: 'word-rotate', catId: 'typography', catName: '排版文字', desc: '垂直翻转轮换词' },
  { name: 'gradient-text', catId: 'typography', catName: '排版文字', desc: '渐变/极光/扫光动效文字' },
  { name: 'decrypted-text', catId: 'typography', catName: '排版文字', desc: '乱码解码文字特效' },
  { name: 'blur-text', catId: 'typography', catName: '排版文字', desc: '模糊渐显文字进场' },
  { name: 'glitch-text', catId: 'typography', catName: '排版文字', desc: '赛博故障撕裂文字' },
  { name: 'number-ticker', catId: 'typography', catName: '排版文字', desc: '等宽数字滚动递增动画' },
  { name: 'expandable-text', catId: 'typography', catName: '排版文字', desc: '长文本多行折叠与展开' },
  { name: 'markdown-view', catId: 'typography', catName: '排版文字', desc: '轻量纯原生 Markdown 渲染器' },

  // 表单业务组合（原有 8）
  { name: 'brand-button', catId: 'form', catName: '表单组合', desc: '品牌胶囊按钮，支持手机号授权' },
  { name: 'image-upload-grid', catId: 'form', catName: '表单组合', desc: '九宫格选图上传与预览删除' },
  { name: 'area-picker-popup', catId: 'form', catName: '表单组合', desc: '省市区三级联动选择弹窗' },
  { name: 'time-slot-picker', catId: 'form', catName: '表单组合', desc: '预约日期与时段网格选择弹窗' },
  { name: 'protocol-agree-row', catId: 'form', catName: '表单组合', desc: '隐私协议勾选行与链接' },
  { name: 'search-bar', catId: 'form', catName: '表单组合', desc: '独立胶囊搜索栏，输入/只读模式' },
  { name: 'list-search', catId: 'form', catName: '表单组合', desc: '列表页紧凑搜索输入条，支持清空与回车检索' },
  { name: 'select-popup', catId: 'form', catName: '表单组合', desc: '可搜索单选/多选/多级级联选择半屏弹窗' },

  // 表单核心控件（18）
  { name: 'button', catId: 'forms-kit', catName: '表单控件', desc: '语义按钮，5 变体/微光/原生 openType' },
  { name: 'button-group', catId: 'forms-kit', catName: '表单控件', desc: '连体与并排按钮组' },
  { name: 'input-field', catId: 'forms-kit', catName: '表单控件', desc: '语义输入框，清除/密码掩码/校验' },
  { name: 'textarea-field', catId: 'forms-kit', catName: '表单控件', desc: '多行文本域，字数统计/自适应高' },
  { name: 'checkbox', catId: 'forms-kit', catName: '表单控件', desc: '复选框，半选态/方圆双形' },
  { name: 'checkbox-group', catId: 'forms-kit', catName: '表单控件', desc: '复选框组，最大可选数控制' },
  { name: 'radio-group', catId: 'forms-kit', catName: '表单控件', desc: '单选框组，描述与禁用态' },
  { name: 'switch-control', catId: 'forms-kit', catName: '表单控件', desc: '开关控件，加载态/震动反馈' },
  { name: 'toggle-button', catId: 'forms-kit', catName: '表单控件', desc: '切换态按钮' },
  { name: 'stepper-input', catId: 'forms-kit', catName: '表单控件', desc: '数字步进器，小数步长/直输' },
  { name: 'slider-field', catId: 'forms-kit', catName: '表单控件', desc: '原生 slider 语义滑块' },
  { name: 'rating', catId: 'forms-kit', catName: '表单控件', desc: '星级评分，只读/文案反馈' },
  { name: 'input-otp', catId: 'forms-kit', catName: '表单控件', desc: '验证码/PIN 格子输入框' },
  { name: 'choicebox', catId: 'forms-kit', catName: '表单控件', desc: '卡片式单选/多选框' },
  { name: 'color-swatch', catId: 'forms-kit', catName: '表单控件', desc: '预设色块单选器' },
  { name: 'select-field', catId: 'forms-kit', catName: '表单控件', desc: '原生 picker 单列/日期/时间选择行' },
  { name: 'cascader', catId: 'forms-kit', catName: '表单控件', desc: '多级联动级联选择器' },
  { name: 'voice-record', catId: 'forms-kit', catName: '表单控件', desc: '按住说话语音录制，声波/上滑取消' },
  { name: 'datetime-picker', catId: 'forms-kit', catName: '表单控件', desc: '自定义滚轮日期时间选择器，支持 date/time/datetime' },
  { name: 'pill-select', catId: 'forms-kit', catName: '表单控件', desc: 'Skyline 等宽多列双行胶囊单选/多选器' },

  // 导航业务（原有 8）
  { name: 'grid-nav', catId: 'nav', catName: '导航业务', desc: '金刚区宫格导航，支持角标' },
  { name: 'sub-tabs', catId: 'nav', catName: '导航业务', desc: '两级筛选标签栏' },
  { name: 'sort-tabs', catId: 'nav', catName: '导航业务', desc: '综合/销量/价格升降序排序栏' },
  { name: 'segmented-tabs', catId: 'nav', catName: '导航业务', desc: '分段胶囊滑块 Tab，防抖动' },
  { name: 'chip-bar', catId: 'nav', catName: '导航业务', desc: '横向筛选胶囊，选中自动居中' },
  { name: 'sticky-search-tabs', catId: 'nav', catName: '导航业务', desc: '吸顶搜索栏 + pill tabs' },
  { name: 'virtual-tab-bar', catId: 'nav', catName: '导航业务', desc: '页内虚拟底栏，跨页滑块/红点' },
  { name: 'skyline-tab-bar', catId: 'nav', catName: '导航业务', desc: 'Skyline 自绘底部导航栏' },

  // 导航增强（13）
  { name: 'accordion', catId: 'navigation', catName: '导航增强', desc: '手风琴折叠面板，单选/多选' },
  { name: 'collapsible', catId: 'navigation', catName: '导航增强', desc: '单项折叠展开容器' },
  { name: 'tabs', catId: 'navigation', catName: '导航增强', desc: '通用标签页，line/pill/card' },
  { name: 'breadcrumb', catId: 'navigation', catName: '导航增强', desc: '面包屑导航' },
  { name: 'pagination', catId: 'navigation', catName: '导航增强', desc: '移动端分页器，完整/简洁双态' },
  { name: 'steps', catId: 'navigation', catName: '导航增强', desc: '水平/垂直步骤条' },
  { name: 'back-top', catId: 'navigation', catName: '导航增强', desc: '回到顶部悬浮钮' },
  { name: 'affix', catId: 'navigation', catName: '导航增强', desc: '原生 sticky 吸顶固钉' },
  { name: 'anchor-nav', catId: 'navigation', catName: '导航增强', desc: '页内横向锚点导航条' },
  { name: 'dropdown-menu', catId: 'navigation', catName: '导航增强', desc: '多列筛选下拉菜单' },
  { name: 'action-toolbar', catId: 'navigation', catName: '导航增强', desc: '底部/悬浮快捷工具栏' },
  { name: 'index-bar', catId: 'navigation', catName: '导航增强', desc: 'A-Z 字母索引导航条' },
  { name: 'link', catId: 'navigation', catName: '导航增强', desc: '语义链接，路由跳转/一键复制' },
  { name: 'sidebar', catId: 'navigation', catName: '导航增强', desc: '侧边竖向导航栏，共享竖条滑移指示器' },
  { name: 'tree-select', catId: 'navigation', catName: '导航增强', desc: '左右联动分类选择器，支持单选/多选与角标' },

  // 数据展示业务（原有 13）
  { name: 'water-fall', catId: 'data', catName: '数据业务', desc: '双列瀑布流，50ms 批量加载' },
  { name: 'count-down', catId: 'data', catName: '数据业务', desc: '活动倒计时，支持服务端校时' },
  { name: 'calendar', catId: 'data', catName: '数据业务', desc: '签到/打卡月历，全 token 换肤' },
  { name: 'media-banner', catId: 'data', catName: '数据业务', desc: '图片/视频混排轮播，离页停播' },
  { name: 'media-card', catId: 'data', catName: '数据业务', desc: '活动封面卡片' },
  { name: 'stats-panel', catId: 'data', catName: '数据业务', desc: '等宽数字统计面板' },
  { name: 'price-breakdown-list', catId: 'data', catName: '数据业务', desc: '费用/价格明细清单' },
  { name: 'progress-timeline', catId: 'data', catName: '数据业务', desc: '垂直进度时间线' },
  { name: 'table', catId: 'data', catName: '数据业务', desc: '可展开明细数据表' },
  { name: 'coupon-card', catId: 'data', catName: '数据业务', desc: '优惠券卡片' },
  { name: 'product-card', catId: 'data', catName: '数据业务', desc: '商品/服务卡，竖卡与横行双模式' },
  { name: 'editorial-card', catId: 'data', catName: '数据业务', desc: '杂志感内容/商品卡，双列与横排双形态' },
  { name: 'guarantee-bar', catId: 'data', catName: '数据业务', desc: '权益保障横条' },
  { name: 'submit-bar', catId: 'data', catName: '数据业务', desc: '提交订单结算栏，顶部提示条/合计金额/安全区' },
  { name: 'goods-action', catId: 'data', catName: '数据业务', desc: '商品详情底部导航，图标角标组/双色胶囊按钮' },
  { name: 'ticket-stub', catId: 'data', catName: '数据业务', desc: '竖版撕口电子票券卡，半圆镂空打孔与核销区' },

  // 数据展示与可视化（20）
  { name: 'avatar', catId: 'data-kit', catName: '数据可视化', desc: '头像组件，首字兜底/在线状态点' },
  { name: 'avatar-group', catId: 'data-kit', catName: '数据可视化', desc: '堆叠头像组，+N 溢出角标' },
  { name: 'badge', catId: 'data-kit', catName: '数据可视化', desc: '计数角标与小红点' },
  { name: 'status-dot', catId: 'data-kit', catName: '数据可视化', desc: '健康状态指示点，呼吸脉冲' },
  { name: 'card', catId: 'data-kit', catName: '数据可视化', desc: '通用语义卡片容器' },
  { name: 'descriptions', catId: 'data-kit', catName: '数据可视化', desc: '键值对描述信息列表' },
  { name: 'user-card', catId: 'data-kit', catName: '数据可视化', desc: '用户信息展示卡' },
  { name: 'comment-item', catId: 'data-kit', catName: '数据可视化', desc: '评论卡片项，点赞与回复' },
  { name: 'relative-time', catId: 'data-kit', catName: '数据可视化', desc: '相对时间自动格式化' },
  { name: 'metric-card', catId: 'data-kit', catName: '数据可视化', desc: '指标统计卡，涨跌趋势' },
  { name: 'meter', catId: 'data-kit', catName: '数据可视化', desc: '语义度量条' },
  { name: 'score-ring', catId: 'data-kit', catName: '数据可视化', desc: '纯 CSS 环形评分仪表' },
  { name: 'sparkline', catId: 'data-kit', catName: '数据可视化', desc: '内联迷你趋势柱状图' },
  { name: 'funnel-chart', catId: 'data-kit', catName: '数据可视化', desc: '漏斗转化率图表' },
  { name: 'heatmap-grid', catId: 'data-kit', catName: '数据可视化', desc: '贡献热力图网格' },
  { name: 'marquee', catId: 'data-kit', catName: '数据可视化', desc: '双轨无缝跑马灯' },
  { name: 'bento-grid', catId: 'data-kit', catName: '数据可视化', desc: '不对称便当盒网格' },
  { name: 'tree-view', catId: 'data-kit', catName: '数据可视化', desc: '多级可折叠树形列表' },
  { name: 'watermark', catId: 'data-kit', catName: '数据可视化', desc: '防截屏平铺水印叠加层' },
  { name: 'credit-card', catId: 'data-kit', catName: '数据可视化', desc: '银行卡/会员卡精致展示卡' },
  { name: 'radar-chart', catId: 'data-kit', catName: '数据可视化', desc: '零 Canvas 矢量多维能力雷达图' },

  // 反馈浮层业务（原有 13）
  { name: 'base-popup', catId: 'overlay', catName: '浮层业务', desc: '通用半屏弹窗，把手与锁滚' },
  { name: 'draggable-sheet', catId: 'overlay', catName: '浮层业务', desc: 'WXS 跟手拖拽半屏抽屉' },
  { name: 'action-sheet', catId: 'overlay', catName: '浮层业务', desc: 'Apple 式底部操作菜单' },
  { name: 'login-popup', catId: 'overlay', catName: '浮层业务', desc: '手机号授权登录半屏弹窗' },
  { name: 'page-access-guard', catId: 'overlay', catName: '浮层业务', desc: '页面访问权限与封禁守卫' },
  { name: 'float-menu', catId: 'overlay', catName: '浮层业务', desc: '可拖拽吸边悬浮球，安全留白' },
  { name: 'policy-agreement-popup', catId: 'overlay', catName: '浮层业务', desc: '多协议正文阅读与同意弹窗' },
  { name: 'privacy-popup', catId: 'overlay', catName: '浮层业务', desc: '微信原生隐私授权按需拦截半屏弹窗' },
  { name: 'success-dialog', catId: 'overlay', catName: '浮层业务', desc: '操作成功反馈弹窗' },
  { name: 'rule-dialog', catId: 'overlay', catName: '浮层业务', desc: '富文本规则弹窗，两阶段动画' },
  { name: 'register-form-popup', catId: 'overlay', catName: '浮层业务', desc: '会员注册表单半屏弹窗' },
  { name: 'media-viewer', catId: 'overlay', catName: '浮层业务', desc: '全屏图片/视频缩放查看器' },
  { name: 'popup-ad', catId: 'overlay', catName: '浮层业务', desc: '首页弹窗广告' },

  // 反馈与提示（14）
  { name: 'alert', catId: 'feedback', catName: '反馈提示', desc: '语义提示条，3 形态/可关闭' },
  { name: 'banner', catId: 'feedback', catName: '反馈提示', desc: '顶部通栏公告条，支持跑马灯' },
  { name: 'callout', catId: 'feedback', catName: '反馈提示', desc: '文档高亮提示框' },
  { name: 'toast-bar', catId: 'feedback', catName: '反馈提示', desc: '轻量胶囊 Toast 轻提示' },
  { name: 'notification-banner', catId: 'feedback', catName: '反馈提示', desc: '顶部滑入通知横幅' },
  { name: 'alert-dialog', catId: 'feedback', catName: '反馈提示', desc: '居中确认对话框，危险态' },
  { name: 'drawer', catId: 'feedback', catName: '反馈提示', desc: '四向抽屉，安全区适配' },
  { name: 'popover', catId: 'feedback', catName: '反馈提示', desc: '点击触发气泡浮层与菜单' },
  { name: 'popconfirm', catId: 'feedback', catName: '反馈提示', desc: '轻量气泡二次确认框' },
  { name: 'result', catId: 'feedback', catName: '反馈提示', desc: '操作结果页组件' },
  { name: 'spinner', catId: 'feedback', catName: '反馈提示', desc: '纯 CSS 多形态加载器与遮罩' },
  { name: 'progress', catId: 'feedback', catName: '反馈提示', desc: '线性与条纹进度条' },
  { name: 'tour', catId: 'feedback', catName: '反馈提示', desc: '分步功能漫游引导' },
  { name: 'floating-reactions', catId: 'feedback', catName: '反馈提示', desc: '互动飘心/表情点赞特效' },
  { name: 'overlay', catId: 'feedback', catName: '反馈提示', desc: '独立通用遮罩层，两阶段淡入淡出/轻模糊/锁滚动' },

  // AI 智能体（16）
  { name: 'conversation', catId: 'ai', catName: 'AI 智能体', desc: 'AI 消息流容器，自动滚底/回底钮' },
  { name: 'chat-message', catId: 'ai', catName: 'AI 智能体', desc: '对话气泡，user/assistant/流式态' },
  { name: 'prompt-input', catId: 'ai', catName: 'AI 智能体', desc: 'AI 提示词输入框，发送/停止双态' },
  { name: 'typing-dots', catId: 'ai', catName: 'AI 智能体', desc: 'AI 输入中三点跳动指示器' },
  { name: 'thinking-block', catId: 'ai', catName: 'AI 智能体', desc: '深度思考折叠块，耗时/脉冲' },
  { name: 'tool-call', catId: 'ai', catName: 'AI 智能体', desc: '工具调用状态卡，入出参展开' },
  { name: 'agent-plan', catId: 'ai', catName: 'AI 智能体', desc: 'Agent 多步执行计划列表' },
  { name: 'streaming-text', catId: 'ai', catName: 'AI 智能体', desc: '流式打字机文本与光标' },
  { name: 'prompt-suggestions', catId: 'ai', catName: 'AI 智能体', desc: '推荐提问气泡列表' },
  { name: 'message-actions', catId: 'ai', catName: 'AI 智能体', desc: 'AI 消息操作条，复制/重试/赞踩' },
  { name: 'citation', catId: 'ai', catName: 'AI 智能体', desc: '引用来源角标与出处卡片' },
  { name: 'artifact-card', catId: 'ai', catName: 'AI 智能体', desc: 'AI 生成工件预览卡片' },
  { name: 'confirm-card', catId: 'ai', catName: 'AI 智能体', desc: 'AI 敏感操作人工确认卡' },
  { name: 'thread-list', catId: 'ai', catName: 'AI 智能体', desc: '会话历史列表，置顶/未读/删除' },
  { name: 'task-runner', catId: 'ai', catName: 'AI 智能体', desc: '后台任务进度与实时日志卡' },
  { name: 'dossier-card', catId: 'ai', catName: 'AI 智能体', desc: '结构化情报/案卷摘要面板' },

  // 轻量纯 CSS 装饰（12）
  { name: 'dot-pattern', catId: 'decoration', catName: '轻量装饰', desc: '点阵装饰背景容器' },
  { name: 'grid-pattern', catId: 'decoration', catName: '轻量装饰', desc: '网格装饰背景容器' },
  { name: 'striped-pattern', catId: 'decoration', catName: '轻量装饰', desc: '斜条纹装饰背景容器' },
  { name: 'aurora-bg', catId: 'decoration', catName: '轻量装饰', desc: '柔和极光渐变背景容器' },
  { name: 'border-beam', catId: 'decoration', catName: '轻量装饰', desc: '流光旋转描边卡片容器' },
  { name: 'ripple-rings', catId: 'decoration', catName: '轻量装饰', desc: '同心脉冲扩散圆环' },
  { name: 'meteors', catId: 'decoration', catName: '轻量装饰', desc: '轻量流星雨背景容器' },
  { name: 'glass-surface', catId: 'decoration', catName: '轻量装饰', desc: '磨砂玻璃卡片容器' },
  { name: 'spotlight-card', catId: 'decoration', catName: '轻量装饰', desc: '径向高光焦点卡片' },
  { name: 'fade-mask', catId: 'decoration', catName: '轻量装饰', desc: '渐隐边缘遮罩容器' },
  { name: 'orbit-ring', catId: 'decoration', catName: '轻量装饰', desc: '轨道环绕动效展示器' },
  { name: 'confetti-burst', catId: 'decoration', catName: '轻量装饰', desc: '礼花庆祝动效' },

  // 页面级与生成（原有）
  { name: 'nav-bar', catId: 'page', catName: '页面级', desc: '吸顶磨砂自定义顶栏，胶囊对齐' },
  { name: 'fixed-bottom-btn', catId: 'page', catName: '页面级', desc: '吸底操作栏，协议/价格/状态变形' },
  { name: 'bottom-bar', catId: 'page', catName: '页面级', desc: 'Skyline 安全吸底插槽栏，root-portal 字面色与占位' },
  { name: 'role-nav-bar', catId: 'page', catName: '页面级', desc: '角色工作台顶栏' },
  { name: 'poster', catId: 'gen', catName: '生成', desc: 'Canvas 海报绘制引擎' },
  { name: 'share-poster', catId: 'gen', catName: '生成', desc: '分享方式 + 海报预览与保存相册' },
  { name: 'qr-code', catId: 'gen', catName: '生成', desc: '零 Canvas 矢量二维码展示器，支持中心徽标' },
]

const CAT_DEFS = [
  { id: 'ai', name: 'AI 智能体' },
  { id: 'base', name: '基础组件' },
  { id: 'layout', name: '布局与移动交互' },
  { id: 'typography', name: '排版与动效文字' },
  { id: 'forms-kit', name: '表单核心控件' },
  { id: 'form', name: '表单业务组合' },
  { id: 'data-kit', name: '数据展示与可视化' },
  { id: 'data', name: '数据业务卡片' },
  { id: 'navigation', name: '导航增强' },
  { id: 'nav', name: '导航业务组合' },
  { id: 'feedback', name: '反馈与提示' },
  { id: 'overlay', name: '浮层业务弹窗' },
  { id: 'decoration', name: '轻量纯 CSS 装饰' },
  { id: 'page', name: '页面级容器' },
  { id: 'gen', name: '海报与生成' },
]

const ALL_GROUPS = CAT_DEFS.map((cat) => ({
  id: cat.id,
  name: cat.name,
  items: SEARCH_INDEX.filter((item) => item.catId === cat.id),
})).filter((g) => g.items.length > 0)

const GROUP_CHIPS = [{ key: 'all', label: `全部 (${SEARCH_INDEX.length})` }].concat(
  ALL_GROUPS.map((g) => ({ key: g.id, label: g.name }))
)

Page({
  data: {
    navCompact: false,
    navHeight: 88,
    theme: store.theme,
    themePrimary: store.themePrimary,
    themeClass: store.themeClass,
    keyword: '',
    totalCount: SEARCH_INDEX.length,
    searchResults: [],
    activeGroup: 'all',
    groupChips: GROUP_CHIPS,
    visibleGroups: ALL_GROUPS,
  },

  onLoad() {
    this.storeBindings = createStoreBindings(this, {
      store,
      fields: ['theme', 'themePrimary', 'themeClass'],
      actions: [],
    })
    this.storeBindings.updateStoreBindings()
  },

  onShow() {
    store.setTabbarSelected(1)
  },

  onUnload() {
    this.storeBindings.destroyStoreBindings()
  },

  onPageScroll(e) {
    syncNavCompact(this, e)
  },

  onNavReady(e) {
    if (e.detail && e.detail.headHeight) {
      this.setData({ navHeight: Math.max(0, e.detail.headHeight - 2) })
    }
  },

  onSearchInput(e) {
    const raw = (e.detail && e.detail.value) || ''
    const kw = raw.trim().toLowerCase()
    if (!kw) {
      this.setData({ keyword: '', searchResults: [] })
      return
    }
    const results = SEARCH_INDEX.filter(
      (item) =>
        item.name.toLowerCase().indexOf(kw) > -1 ||
        item.desc.toLowerCase().indexOf(kw) > -1 ||
        item.catName.toLowerCase().indexOf(kw) > -1
    )
    this.setData({ keyword: raw, searchResults: results })
  },

  onClearSearch() {
    this.setData({ keyword: '', searchResults: [] })
  },

  onGroupFilter(e) {
    const key = e.detail.key
    const list = key === 'all' ? ALL_GROUPS : ALL_GROUPS.filter((g) => g.id === key)
    this.setData({ activeGroup: key, visibleGroups: list })
  },

  onOpenComp(e) {
    const { cat, name, desc } = e.currentTarget.dataset
    if (!cat || !name) return
    const q = `comp=${encodeURIComponent(name)}&desc=${encodeURIComponent(desc || '')}`
    wx.navigateTo({ url: `/pages/demo/${cat}/index?${q}` })
  },

  onEnter(e) {
    const id = e.currentTarget.dataset.id
    if (!id) return
    wx.navigateTo({ url: `/pages/demo/${id}/index` })
  },
})
