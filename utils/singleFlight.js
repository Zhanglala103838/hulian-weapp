// utils/singleFlight.js — 把异步函数包成单飞：在途期间的并发调用共用同一个 promise
// settle（成功或失败）后清空，下一次调用重新发起；失败不会把后续调用钉死在同一个 rejected promise 上。
// 用于静默登录、token 刷新这类"同一时刻只该有一次"的动作。CJS：与 node 单测共用。
//
// 注意：被包的函数内部不能再（直接或经 401 重登）调用自己，否则拿到的是正在等待的同一个
// promise，形成自锁。登录请求要用 { skipAuth: true } 跳过 http 的 401 处理。
function singleFlight(fn) {
  let inFlight = null
  return function () {
    if (inFlight) return inFlight
    const p = Promise.resolve().then(() => fn.apply(this, arguments))
    inFlight = p
    const clear = () => {
      if (inFlight === p) inFlight = null
    }
    p.then(clear, clear)
    return p
  }
}

module.exports = { singleFlight }
