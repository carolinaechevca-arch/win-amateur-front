export const NAVIGATION_EVENT = 'win-amateur:navigation'

export function navigateTo(path: string, { replace = false } = {}) {
  if (replace) window.history.replaceState({}, '', path)
  else window.history.pushState({}, '', path)
  window.dispatchEvent(new Event(NAVIGATION_EVENT))
}
