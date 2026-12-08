// components/time-slot-picker/index.js — 预约时间弹窗
// 自包含：日期列表生成（今天起 days 天）+ 当日已过时段禁用（提前 advanceMinutes 分钟）内部计算
// 时段数据由外部 slots 注入（形如 ['06:00','06:30',...]，升序），上门/到店预约通用
Component({
  options: {
    // base-popup / brand-button 内使用了 var(--token) 全局变量，放行全局类
    addGlobalClass: true,
  },

  properties: {
    // 受控显隐
    show: {
      type: Boolean,
      value: false,
    },
    // 可选时段列表（升序字符串数组，如 ['09:00','09:30']）
    slots: {
      type: Array,
      value: [],
    },
    // 生成的可选天数（含今天）
    days: {
      type: Number,
      value: 7,
    },
    // 当日预约最少提前分钟数（早于 now+该值的时段禁用）
    advanceMinutes: {
      type: Number,
      value: 30,
    },
    // 弹窗标题（中性默认，业务方自定义）
    title: {
      type: String,
      value: '选择时间',
    },
    // 确定按钮文案
    confirmText: {
      type: String,
      value: '确定',
    },
    // 回填当前已选值，格式 'YYYY-MM-DD HH:mm'
    value: {
      type: String,
      value: '',
    },
  },

  data: {
    dateList: [],          // [{ label, subLabel, value, isToday }]
    displaySlots: [],      // [{ time, disabled }] 随选中日期刷新
    activeDateIndex: 0,
    activeTimeIndex: -1,
  },

  observers: {
    // 每次打开都以当前时间为基准重算日期与禁用时段
    show(val) {
      if (val) this._initOnOpen();
    },
  },

  methods: {
    /**
     * 打开时初始化：生成日期列表 + 回填选择 + 刷新时段禁用态
     */
    _initOnOpen() {
      const dateList = this._generateDateList(this.properties.days);

      // 回填已选值
      let activeDateIndex = 0;
      let activeTimeIndex = -1;
      const value = this.properties.value;
      if (value) {
        const [dateStr, timeStr] = value.split(' ');
        const dateIdx = dateList.findIndex((d) => d.value === dateStr);
        if (dateIdx !== -1) {
          activeDateIndex = dateIdx;
          activeTimeIndex = this.properties.slots.indexOf(timeStr);
        }
      }

      this.setData({ dateList, activeDateIndex, activeTimeIndex }, () => {
        this._refreshSlots();
      });
    },

    /**
     * 生成从今天起 days 天的日期列表
     */
    _generateDateList(days) {
      const result = [];
      const now = new Date();
      const weekDays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
      const todayStr = this._formatDate(now);

      for (let i = 0; i < days; i++) {
        const date = new Date(now.getTime() + i * 24 * 60 * 60 * 1000);
        const month = date.getMonth() + 1;
        const day = date.getDate();
        const value = this._formatDate(date);

        let label;
        if (i === 0) label = '今天';
        else if (i === 1) label = '明天';
        else label = `${month}月${day}日`;

        result.push({
          label,
          subLabel: weekDays[date.getDay()],
          value,
          isToday: value === todayStr,
        });
      }
      return result;
    },

    /**
     * 依当前选中日期刷新时段禁用态：当日过滤已过时间，其余全部可选
     */
    _refreshSlots() {
      const { dateList, activeDateIndex } = this.data;
      const slots = this.properties.slots || [];
      const selected = dateList[activeDateIndex];
      const isToday = !!(selected && selected.isToday);

      let threshold = -1;
      if (isToday) {
        const now = new Date();
        threshold = now.getHours() * 60 + now.getMinutes() + Number(this.properties.advanceMinutes);
      }

      const displaySlots = slots.map((time) => {
        let disabled = false;
        if (isToday) {
          const [hour, minute] = time.split(':').map(Number);
          disabled = hour * 60 + minute < threshold;
        }
        return { time, disabled };
      });

      this.setData({ displaySlots });
    },

    /**
     * 格式化日期为 YYYY-MM-DD
     */
    _formatDate(date) {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    },

    onDateSelect(e) {
      const index = e.currentTarget.dataset.index;
      // 切换日期时清空时段选择
      this.setData({ activeDateIndex: index, activeTimeIndex: -1 }, () => {
        this._refreshSlots();
      });
    },

    onTimeSelect(e) {
      const { index, disabled } = e.currentTarget.dataset;
      if (disabled) return;
      this.setData({ activeTimeIndex: parseInt(index) });
    },

    onConfirm() {
      const { dateList, displaySlots, activeDateIndex, activeTimeIndex } = this.data;

      if (activeTimeIndex < 0) {
        wx.showToast({ title: '请选择时间', icon: 'none' });
        return;
      }

      const selectedDate = dateList[activeDateIndex];
      const selectedSlot = displaySlots[activeTimeIndex];
      const slot = selectedSlot ? selectedSlot.time : '';
      const date = selectedDate ? selectedDate.value : '';

      this.triggerEvent('confirm', {
        date,                                 // 'YYYY-MM-DD'
        slot,                                 // 'HH:mm'
        value: date && slot ? `${date} ${slot}` : '', // 'YYYY-MM-DD HH:mm'
        label: selectedDate ? `${selectedDate.label} ${slot}` : slot, // 展示用，如 '今天 09:00'
      });
    },

    onClose() {
      this.triggerEvent('close');
    },
  },
});
