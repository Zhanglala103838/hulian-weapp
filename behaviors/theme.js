// behaviors/theme.js — 一行接入全局运行时皮肤与暗色模式（挂到 Page/Component 的 behaviors 即可）
import { storeBindingsBehavior } from 'mobx-miniprogram-bindings'
import { store } from '../store/index'

export const themeBehavior = Behavior({
  behaviors: [storeBindingsBehavior],
  data: {
    theme: store.theme,
    colorMode: store.colorMode,
    themePrimary: store.themePrimary,
    themeInk: store.themeInk,
    themeClass: store.themeClass,
  },
  storeBindings: {
    store,
    fields: ['theme', 'colorMode', 'themePrimary', 'themeInk', 'themeClass'],
    actions: ['setTheme', 'setColorMode', 'toggleColorMode'],
  },
})
