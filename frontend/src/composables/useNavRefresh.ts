import { ref } from 'vue'

export function useNavRefresh() {
  const refreshing = ref(false)
  const currentNav = ref<number | null>(null)

  function fetchFundNav(code: string): Promise<number> {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script')
      script.src = `https://fundgz.1234567.com.cn/js/${code}.js?rt=${Date.now()}`

      const timeout = setTimeout(() => {
        cleanup()
        reject(new Error('获取净值超时'))
      }, 10000)

      function cleanup() {
        clearTimeout(timeout)
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        delete (window as any).jsonpgz
        script.remove()
      }

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ;(window as any).jsonpgz = function (data: { gsz: string }) {
        cleanup()
        const nav = parseFloat(data.gsz)
        if (Number.isFinite(nav)) {
          resolve(nav)
        } else {
          reject(new Error('净值数据无效'))
        }
      }

      script.onerror = function () {
        cleanup()
        reject(new Error('无法连接到基金数据服务'))
      }

      document.head.appendChild(script)
    })
  }

  async function refreshNav(code: string): Promise<void> {
    if (!code) return
    refreshing.value = true
    try {
      const nav = await fetchFundNav(code)
      currentNav.value = nav
      localStorage.setItem('fund_nav_' + code, nav.toString())
    } catch (e) {
      alert('获取净值失败: ' + (e as Error).message)
    } finally {
      refreshing.value = false
    }
  }

  return { refreshing, currentNav, refreshNav }
}
