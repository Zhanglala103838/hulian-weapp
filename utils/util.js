// utils/util.js — 纯函数工具集（CJS：node 单测与小程序共用）
// 日期一律斜杠分隔，iOS new Date() 不认连字符（refs spec §Global Constraints）

function padZero(n) {
  n = n.toString()
  return n[1] ? n : '0' + n
}

function formatTime(date, sep = '/') {
  const y = date.getFullYear()
  const M = padZero(date.getMonth() + 1)
  const d = padZero(date.getDate())
  const h = padZero(date.getHours())
  const m = padZero(date.getMinutes())
  const s = padZero(date.getSeconds())
  return `${y}${sep}${M}${sep}${d} ${h}:${m}:${s}`
}

function uuid() {
  let s = ''
  for (let i = 0; i < 32; i++) s += Math.floor(Math.random() * 16).toString(16)
  return s
}

function isPhone(str) {
  return /^1[3-9]\d{9}$/.test(String(str))
}

// onLoad options 落 store 前必须清洗（refs skill url-options-invisible-char-defense）
function trimInvisible(v) {
  return String(v).replace(/\s/g, '')
}

function debounce(fn, ms = 300) {
  let t = null
  return function (...args) {
    clearTimeout(t)
    t = setTimeout(() => fn.apply(this, args), ms)
  }
}

function throttle(fn, ms = 300) {
  let last = 0
  return function (...args) {
    const now = Date.now()
    if (now - last >= ms) {
      last = now
      fn.apply(this, args)
    }
  }
}

function rpx2px(rpx, screenWidth) {
  return (rpx / 750) * screenWidth
}

module.exports = { padZero, formatTime, uuid, isPhone, trimInvisible, debounce, throttle, rpx2px }
