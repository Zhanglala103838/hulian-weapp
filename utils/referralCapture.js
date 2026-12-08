// utils/referralCapture.js — 分享/推荐来源捕获器（可在 app.js onLaunch/onShow 调用）
//   - 删 store/globalData 直写（原 setShareOpenid / store.data.inviteStoreId）→ 交给调用方在 onCapture 里落库
//   - 删接口/埋点上报（原 apiHl.scene.report / login_scene_log/addLog / tracking.track）→ 收敛进 onCapture 回调
//   - 抓取键名不写死（原写死 inviteOpenid / storeId）→ referralKeys 可配置
// 不可见字符防御：referral 值本质是 openid/storeId 等标识符，落库前统一剥离空白 + 控制符 + 零宽/BOM/bidi，
//   防止 URL 携带的隐藏字符污染后续查询（参考 skill url-options-invisible-char-defense）。
// CJS：与库内其它 util 及 node 单测保持一致。

// 判定 code point 是否为需剔除的不可见字符（避免在源码内嵌入字面零宽字符）
function isInvisibleCode(code) {
  if (code <= 0x1f) return true               // C0 控制符（含 \r \n \t \f \v）
  if (code >= 0x7f && code <= 0x9f) return true // DEL + C1 控制符
  if (code >= 0x200b && code <= 0x200f) return true // 零宽空格/ZWNJ/ZWJ/LRM/RLM
  if (code >= 0x202a && code <= 0x202e) return true // bidi 覆盖控制符
  if (code === 0x2060 || code === 0xfeff) return true // word joiner / BOM(零宽不换行空格)
  return false
}

/**
 * 归一化单个 referral 值：非字符串转字符串，剥离全部空白与不可见控制字符。
 * @param {*} value
 * @returns {string} 清洗后的字符串（无有效值时为 ''）
 */
function sanitize(value) {
  if (value === undefined || value === null) return ''
  // 先剥离全部空白（\s 含 \r \n \t \f \v 及各类 unicode 空格），再逐字符剔除不可见控制字符
  var s = String(value).replace(/\s+/g, '')
  var out = ''
  for (var i = 0; i < s.length; i++) {
    if (!isInvisibleCode(s.charCodeAt(i))) out += s.charAt(i)
  }
  return out
}

/**
 * 从 onLaunch/onShow 的 options 抓取可配置的推荐参数，清洗后交回调注入。
 *
 * @param {Object} options - 小程序 onLaunch/onShow 收到的启动参数对象（含 query / scene）
 * @param {Object} [config]
 * @param {string[]} [config.referralKeys] - 需要从 options.query 抓取的键名，如 ['inviteOpenid', 'storeId']
 * @param {Function} [config.onCapture] - 捕获到来源时的回调，签名 (result) => void；
 *        用于把 captured 写入自己的 store/globalData、按 scene 做来源上报等（本 util 不碰业务/接口）。
 *        仅在抓到至少一个 referral 值或存在 scene 时触发。
 * @returns {{ captured: Object, scene: string }} captured 为 { 键: 清洗后的值 }，scene 为清洗后的场景值字符串
 */
function captureReferral(options, config) {
  options = options || {}
  config = config || {}
  var referralKeys = config.referralKeys || []
  var onCapture = config.onCapture

  var query = options.query || {}
  var captured = {}

  for (var i = 0; i < referralKeys.length; i++) {
    var key = referralKeys[i]
    var raw = query[key]
    if (raw === undefined || raw === null || raw === '') continue
    var clean = sanitize(raw)
    if (clean) captured[key] = clean
  }

  // 场景值挂在 options.scene（不在 query 里），一并归一化返回，供来源上报使用
  var scene = ''
  if (options.scene !== undefined && options.scene !== null && options.scene !== '') {
    scene = sanitize(options.scene)
  }

  var result = { captured: captured, scene: scene }

  var hasCaptured = false
  for (var k in captured) {
    if (Object.prototype.hasOwnProperty.call(captured, k)) { hasCaptured = true; break }
  }
  if (typeof onCapture === 'function' && (hasCaptured || scene)) {
    onCapture(result)
  }

  return result
}

// 用法（clone 项目 app.js）：
//   放在设备/字号读取之前；onShow 也要调，热启动分享不走 onLaunch。
//   没有新值时不要覆盖上一次的邀请参数。
//   若把 captured 持久化，只在服务端接受后删除。重试到顶时留着它，不要把已有登录态当成登录失败。
//   const { captureReferral } = require('./utils/referralCapture')
//   onLaunch(options) {
//     captureReferral(options, {
//       referralKeys: ['inviteOpenid', 'storeId'],
//       onCapture: ({ captured, scene }) => {
//         if (captured.inviteOpenid) this.globalData.inviteOpenid = captured.inviteOpenid
//         if (captured.storeId) this.globalData.inviteStoreId = captured.storeId
//         if (scene) { /* TODO 接后端处：按 scene 上报来源 */ }
//       }
//     })
//   }

module.exports = {
  captureReferral: captureReferral,
  sanitize: sanitize
}
