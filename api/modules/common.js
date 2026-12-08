// api/modules/common.js — 通用接口示例（字典）。业务域接口在 clone 出去的项目里新建文件（会被 purity 守卫拦在模板仓库外）
import { mainHttp } from '../clients'

export default {
  getDict(type) {
    // TODO(新项目): 替换为真实字典接口路径
    return mainHttp.get('common/dict', { type })
  },
}
