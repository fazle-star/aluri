// Resolve once so links and Python downloads also work under a Pages project subpath.
export const homePath = location.pathname.replace(/\/(?:panduan\/?)?(?:index\.html)?$/, '/')
export const guidePath = homePath + 'panduan/'

export function isGuide() {
  return location.hash === '#panduan' || /\/panduan(?:\/(?:index\.html)?)?$/.test(location.pathname)
}

export function setRoute(guide, push = false) {
  const path = guide ? guidePath : homePath
  const method = push ? 'pushState' : 'replaceState'
  window.history[method](guide ? { aluriGuide: true } : null, '', path + location.search)
}
