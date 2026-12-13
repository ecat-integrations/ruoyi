import { isExternal } from '@/utils/validate'
import { getNormalPath } from '@/utils/ruoyi'

/** 拼接父子路由路径；ecat 集成路由已是绝对路径，直接沿用 */
function resolvePath(basePath, routePath) {
  if (isExternal(routePath)) {
    return routePath
  }
  if (isExternal(basePath)) {
    return basePath
  }
  const combined = typeof routePath === 'string' && routePath.startsWith('/')
    ? routePath
    : (basePath || '') + '/' + (routePath || '')
  return getNormalPath(combined)
}

function toEntry(route, basePath) {
  const meta = route.meta || {}
  return {
    path: resolvePath(basePath, route.path),
    title: meta.title || '',
    icon: meta.icon || '',
    query: route.query
  }
}

/**
 * 把路由树压成「一级模块 + 二级菜单」两级结构。
 * 只有一个可见子路由且未强制 alwaysShow 时，沿用若依规则把子路由提升为一级模块。
 */
export function buildTopMenus(routes) {
  const menus = []
  for (const route of routes || []) {
    if (!route || route.hidden) {
      continue
    }
    const children = (route.children || []).filter(child => child && !child.hidden)
    if (!children.length) {
      const meta = route.meta || {}
      if (!meta.title) {
        continue
      }
      menus.push({
        path: resolvePath('', route.path),
        title: meta.title,
        icon: meta.icon || '',
        query: route.query,
        children: []
      })
      continue
    }
    const single = children.length === 1 && !route.alwaysShow
    const meta = (single ? children[0].meta : route.meta) || {}
    menus.push({
      path: resolvePath(route.path, children[0].path),
      title: meta.title || '',
      icon: meta.icon || '',
      query: children[0].query,
      children: single ? [] : children.map(child => toEntry(child, route.path))
    })
  }
  return menus
}

/** 按最长前缀匹配当前路径所属的一级模块 */
export function findActiveMenu(menus, path) {
  let best = null
  let bestLength = -1
  for (const menu of menus) {
    const candidates = [menu.path, ...menu.children.map(child => child.path)]
    for (const candidate of candidates) {
      if (!candidate || isExternal(candidate)) {
        continue
      }
      if (path === candidate || path.startsWith(candidate + '/')) {
        if (candidate.length > bestLength) {
          best = menu
          bestLength = candidate.length
        }
      }
    }
  }
  return best
}

/** 按最长前缀匹配当前路径所属的二级菜单 */
export function findActiveChild(menu, path) {
  if (!menu) {
    return ''
  }
  let best = ''
  let bestLength = -1
  for (const child of menu.children) {
    if (!child.path || isExternal(child.path)) {
      continue
    }
    if (path === child.path || path.startsWith(child.path + '/')) {
      if (child.path.length > bestLength) {
        best = child.path
        bestLength = child.path.length
      }
    }
  }
  return best
}
