import scrollLock from '../../utils/scrollLock';

// 分享海报壳：内部用 poster(painter) 绘制海报，对外只吃 show / layout / data
// - layout：{ title, author, qrcode, decor, shareMethods } 布局开关
// - data：{ mainImage, title, avatar, name, qrCode, decorImage } 内容注入
// - 二维码/太阳码由 data.qrCode 传入，绘制前统一 strip \r\n
const PAD = 20;        // 卡片内边距（rpx）
const BOX_W = 560;     // 海报卡片宽度（rpx）
const IMG_W = BOX_W - PAD * 2; // 主图宽度

Component({
  options: {
    addGlobalClass: true,
    multipleSlots: true
  },

  properties: {
    // 是否显示浮层
    show: {
      type: Boolean,
      value: false
    },
    // 布局开关：{ title, author, qrcode, decor, shareMethods }，缺省视为开启（有数据即绘制）
    layout: {
      type: Object,
      value: {}
    },
    // 内容数据：{ mainImage, title, avatar, name, qrCode, decorImage }
    data: {
      type: Object,
      value: {}
    }
  },

  observers: {
    show(show) {
      if (show) {
        if (!this._scrollLocked) {
          this._scrollLocked = true;
          scrollLock.lock();
        }
        this.setData({ visible: true, authFallback: false });
        const layout = this.data.layout || {};
        if (layout.shareMethods) {
          // 先弹分享方式（发送好友 / 生成海报）
          this.setData({ stage: 'methods' });
        } else {
          this.setData({ stage: 'poster', posterPath: '' });
          this._generate();
        }
      } else {
        if (this._scrollLocked) {
          this._scrollLocked = false;
          scrollLock.unlock();
        }
        this.setData({ visible: false });
      }
    }
  },

  lifetimes: {
    detached() {
      if (this._scrollLocked) {
        this._scrollLocked = false;
        scrollLock.unlock();
      }
    }
  },

  data: {
    visible: false,      // 浮层根显隐
    stage: 'poster',     // methods | poster
    posterPath: '',      // 绘制完成的临时图片路径
    palette: null,       // 传给内部 poster 的绘制配置
    authFallback: false, // 相册授权被拒后展示"去设置"兜底
    boxWidth: BOX_W
  },

  methods: {
    // 分享方式：发送好友（按钮 open-type="share" 触发页面 onShareAppMessage）
    onSendFriend() {
      this.triggerEvent('sendfriend');
      this.onClose();
    },

    // 分享方式：生成海报
    onGenPoster() {
      this.setData({ stage: 'poster', posterPath: '' });
      this._generate();
    },

    // 触发绘制
    _generate() {
      const d = this.data.data || {};
      if (!d.mainImage) {
        this.triggerEvent('error', { error: 'missing mainImage' });
        return;
      }
      wx.showLoading({ title: '海报生成中', mask: true });
      this._buildPalette();
    },

    // 依据 layout 开关 + data 内容拼装 painter palette
    _buildPalette() {
      const d = this.data.data || {};
      const layout = this.data.layout || {};
      const main = d.mainImage;

      const showDecor = layout.decor !== false && !!d.decorImage;
      const showTitle = layout.title !== false && !!d.title;
      const showAuthor = layout.author !== false && !!(d.avatar || d.name);
      const showQr = layout.qrcode !== false && !!d.qrCode;
      const qr = (d.qrCode || '').replace(/[\r\n]/g, '');

      wx.getImageInfo({
        src: main,
        success: (res) => {
          const scale = res.width / res.height || 1;
          const imgH = Math.ceil(IMG_W / scale);
          const views = [];
          let maxBottom = PAD + imgH;

          // 主图
          views.push({
            type: 'image',
            url: main,
            css: { top: PAD + 'rpx', left: PAD + 'rpx', width: IMG_W + 'rpx', height: imgH + 'rpx' }
          });

          // 信息区基准偏移（对齐经典布局的 imgH + N）
          let infoBase = imgH;

          // 装饰图（居中）
          if (showDecor) {
            const decorW = 250;
            const decorLeft = (BOX_W - decorW) / 2;
            views.push({
              type: 'image',
              url: d.decorImage,
              css: { top: (imgH + 44) + 'rpx', left: decorLeft + 'rpx', width: decorW + 'rpx', height: '100rpx' }
            });
            infoBase = imgH + 144;
            maxBottom = Math.max(maxBottom, imgH + 144);
          }

          // 标题
          if (showTitle) {
            views.push({
              type: 'text',
              text: d.title,
              css: {
                top: (infoBase + 40) + 'rpx', left: PAD + 'rpx', width: '380rpx', height: '84rpx',
                maxLines: 2, fontSize: '28rpx', align: 'left', color: '#333333', lineHeight: '36rpx'
              }
            });
          }

          // 二维码 / 太阳码
          if (showQr && qr) {
            views.push({
              type: 'image',
              url: qr,
              css: { top: (infoBase + 60) + 'rpx', right: PAD + 'rpx', width: '120rpx', height: '120rpx' }
            });
            maxBottom = Math.max(maxBottom, infoBase + 180);
          }

          // 作者：头像 + 昵称
          if (showAuthor) {
            if (d.avatar) {
              views.push({
                type: 'image',
                url: d.avatar,
                css: { top: (infoBase + 144) + 'rpx', left: PAD + 'rpx', width: '36rpx', height: '36rpx', borderRadius: '50%' }
              });
            }
            if (d.name) {
              views.push({
                type: 'text',
                text: d.name,
                css: { top: (infoBase + 144) + 'rpx', left: '76rpx', align: 'left', fontSize: '24rpx', color: '#999999' }
              });
            }
            maxBottom = Math.max(maxBottom, infoBase + 180);
          }

          const boxH = maxBottom + PAD;
          this.setData({
            palette: {
              width: BOX_W + 'rpx',
              height: boxH + 'rpx',
              background: '#ffffff',
              borderRadius: '16rpx',
              views
            }
          });
        },
        fail: () => {
          wx.hideLoading();
          this.triggerEvent('error', { error: 'mainImage load failed' });
        }
      });
    },

    // 内部 poster 绘制完成
    onPosterOK(e) {
      wx.hideLoading();
      this.setData({ posterPath: e.detail.path, stage: 'poster' });
    },

    // 内部 poster 绘制失败
    onPosterErr() {
      wx.hideLoading();
      wx.showToast({ title: '海报生成失败', icon: 'none' });
      this.triggerEvent('error', { error: 'paint failed' });
    },

    // 保存到相册（授权 + openSetting 兜底）
    savePoster() {
      const path = this.data.posterPath;
      if (!path) return;
      wx.getSetting({
        success: (res) => {
          if (!res.authSetting['scope.writePhotosAlbum']) {
            wx.authorize({
              scope: 'scope.writePhotosAlbum',
              success: () => this._save(path),
              fail: () => this.setData({ authFallback: true })
            });
          } else {
            this._save(path);
          }
        }
      });
    },

    _save(path) {
      wx.showLoading({ title: '正在保存', mask: true });
      wx.saveImageToPhotosAlbum({
        filePath: path,
        success: () => {
          wx.hideLoading();
          wx.showToast({ title: '已保存到相册', icon: 'success' });
          this.setData({ authFallback: false });
          this.triggerEvent('saved', { path });
          this.onClose();
        },
        fail: () => {
          wx.hideLoading();
          wx.showToast({ title: '保存失败', icon: 'none' });
        }
      });
    },

    // 授权被拒后引导去设置页开启
    onOpenSetting() {
      wx.openSetting({
        success: () => {
          this.savePoster();
        }
      });
    },

    // 关闭浮层
    onClose() {
      if (this._scrollLocked) {
        this._scrollLocked = false;
        scrollLock.unlock();
      }
      this.setData({ visible: false });
      this.triggerEvent('close');
    },

    // 阻止冒泡
    noop() {}
  }
});
