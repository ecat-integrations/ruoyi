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
 * 二级里的目录（如「系统管理 / 日志管理」）展开成它下面的叶子页面，
 * 否则点目录项会跳到目录路径（Layout / ParentView 没有实际页面），触发 404。
 * 若依给嵌套目录返回的 component 是 ParentView，所以不能靠 component 判空，只看有没有可见子路由。
 */
function flattenLeaves(routes, basePath) {
  const leaves = []
  for (const route of routes || []) {
    if (!route || route.hidden) {
      continue
    }
    const children = (route.children || []).filter(child => child && !child.hidden)
    if (children.length) {
      leaves.push(...flattenLeaves(children, resolvePath(basePath, route.path)))
      continue
    }
    leaves.push(toEntry(route, basePath))
  }
  return leaves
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
    const leaves = children.length ? flattenLeaves(children, route.path) : []
    if (!leaves.length) {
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
    const single = leaves.length === 1 && !route.alwaysShow
    const meta = (single ? leaves[0] : route.meta) || {}
    menus.push({
      path: leaves[0].path,
      title: meta.title || '',
      icon: meta.icon || '',
      query: leaves[0].query,
      children: single ? [] : leaves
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
