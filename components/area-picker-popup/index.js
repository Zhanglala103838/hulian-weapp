// components/area-picker-popup/index.js
// 省市区三级联动选择弹窗：picker-view 三列联动 + 取消/确定头。
// show 受控；confirm 事件回传 { province, city, area, code }。数据来自随迁的 areaData.js，
// 无接口、无 store、无 getApp 依赖。与 utils/regionFormat.wxs 配套（直辖市 city 折叠）。
import scrollLock from '../../utils/scrollLock';
const areaData = require('./areaData');

Component({
  options: {
    addGlobalClass: true
  },
  properties: {
    // 是否展示弹窗（受控）
    show: {
      type: Boolean,
      value: false
    },
    // 头部标题
    title: {
      type: String,
      value: '选择地区'
    },
    // 层级
    zIndex: {
      type: Number,
      value: 100
    },
    // 预选省份名（用于编辑回填）
    province: {
      type: String,
      value: ''
    },
    // 预选城市名
    city: {
      type: String,
      value: ''
    },
    // 预选区县名
    area: {
      type: String,
      value: ''
    }
  },
  data: {
    provinceList: [],
    cityList: [],
    areaList: [],
    // picker-view 三列当前索引
    pickerValue: [0, 0, 0]
  },
  observers: {
    // 每次打开时按预选 props 重算列与索引
    show: function (show) {
      if (show && !this._scrollLocked) {
        this._scrollLocked = true;
        scrollLock.lock();
      } else if (!show && this._scrollLocked) {
        this._scrollLocked = false;
        scrollLock.unlock();
      }
      if (show) {
        this.initColumns();
      }
    }
  },
  lifetimes: {
    attached() {
      this.initColumns();
    },
    detached() {
      if (this._scrollLocked) {
        this._scrollLocked = false;
        scrollLock.unlock();
      }
    }
  },
  methods: {
    noop() {},

    // 依据预选名定位三列初始索引
    initColumns() {
      const provinceList = areaData;
      let pi = 0;
      if (this.data.province) {
        const idx = provinceList.findIndex(p => p.name === this.data.province);
        if (idx >= 0) pi = idx;
      }
      const cityList = (provinceList[pi] && provinceList[pi].children) || [];
      let ci = 0;
      if (this.data.city) {
        const idx = cityList.findIndex(c => c.name === this.data.city);
        if (idx >= 0) ci = idx;
      }
      const areaList = (cityList[ci] && cityList[ci].children) || [];
      let ai = 0;
      if (this.data.area) {
        const idx = areaList.findIndex(a => a.name === this.data.area);
        if (idx >= 0) ai = idx;
      }
      this.setData({ provinceList, cityList, areaList, pickerValue: [pi, ci, ai] });
    },

    // 三列联动：省变则重建市/区并归零；市变则重建区并归零
    onPickerChange(e) {
      const value = e.detail.value;
      const prev = this.data.pickerValue;
      if (value[0] !== prev[0]) {
        const cityList = (this.data.provinceList[value[0]] && this.data.provinceList[value[0]].children) || [];
        const areaList = (cityList[0] && cityList[0].children) || [];
        this.setData({ cityList, areaList, pickerValue: [value[0], 0, 0] });
      } else if (value[1] !== prev[1]) {
        const areaList = (this.data.cityList[value[1]] && this.data.cityList[value[1]].children) || [];
        this.setData({ areaList, pickerValue: [value[0], value[1], 0] });
      } else {
        this.setData({ pickerValue: value });
      }
    },

    onConfirm() {
      const { provinceList, cityList, areaList, pickerValue } = this.data;
      const p = provinceList[pickerValue[0]] || {};
      const c = cityList[pickerValue[1]] || {};
      const a = areaList[pickerValue[2]] || {};
      this.triggerEvent('confirm', {
        province: p.name || '',
        city: c.name || '',
        area: a.name || '',
        code: a.code || ''
      });
    },

    onCancel() {
      this.triggerEvent('cancel');
    }
  }
});
