<template>
  <nav class="module-nav" aria-label="主功能导航">
    <div ref="wrapRef" class="module-nav__tiles">
      <button
        v-for="(menu, index) in menus"
        :key="menu.path"
        type="button"
        class="module-tile"
        :class="{ 'is-active': menu === activeMenu, 'is-overflow': index >= visibleCount }"
        @click="go(menu)"
      >
        <span class="module-tile__art"><menu-icon class="module-tile__icon" :icon="menu.icon" :title="menu.title" /></span>
        <span class="module-tile__title">{{ menu.title }}</span>
      </button>
      <button ref="moreRef" type="button" class="module-tile module-tile--more" @click="launcherVisible = true">
        <span class="module-tile__art module-tile__art--launcher"><span class="module-tile__grid"><i /><i /><i /><i /></span></span>
        <span class="module-tile__title">全部模块</span>
      </button>
    </div>

    <div v-if="launcherVisible" class="module-launcher" @click.self="launcherVisible = false">
      <div class="module-launcher__box">
        <div class="module-launcher__head">
          <div><b>全部模块</b><small>选择一个工作空间，继续你的工作</small></div>
          <button type="button" class="module-launcher__close" aria-label="关闭模块面板" @click="launcherVisible = false">×</button>
        </div>
        <div class="module-launcher__grid">
          <button
            v-for="menu in menus"
            :key="menu.path"
            type="button"
            class="module-launcher__item"
            @click="go(menu)"
          >
            <menu-icon class="module-launcher__icon" :icon="menu.icon" :title="menu.title" />
            <span>{{ menu.title }}</span>
          </button>
        </div>
      </div>
    </div>
  </nav>
</template>

<script setup>
import MenuIcon from '@/components/MenuIcon'
import { buildTopMenus, findActiveMenu } from '@/utils/topMenu'
import { isExternal } from '@/utils/validate'
import usePermissionStore from '@/store/modules/permission'

const TILE_GAP = 6

const router = useRouter()
const route = useRoute()
const permissionStore = usePermissionStore()

const menus = computed(() => buildTopMenus(permissionStore.sidebarRouters))
const activeMenu = computed(() => findActiveMenu(menus.value, (route.meta && route.meta.activeMenu) || route.path))

const launcherVisible = ref(false)
const wrapRef = ref(null)
const moreRef = ref(null)
const visibleCount = ref(999)

function go(menu) {
  launcherVisible.value = false
  if (isExternal(menu.path)) {
    window.open(menu.path, '_blank')
    return
  }
  const isHome = menu.path === '/index' || menu.title === '首页'
  const targetPath = isHome ? (permissionStore.homePath || menu.path) : menu.path

  // 首页允许由部署配置指向任意已注册路由；磁贴直达解析结果，避免先到 /index 再被守卫改道。
  if (isHome && route.path === targetPath) {
    const main = document.querySelector('.app-main')
    if (main) {
      main.scrollTo({ top: 0, behavior: 'smooth' })
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
    return
  }

  const location = menu.query && !isHome
    ? { path: targetPath, query: JSON.parse(menu.query) }
    : { path: targetPath }
  router.push(location)
}

/** 放不下的模块收进「全部模块」启动面板 */
async function recalc() {
  visibleCount.value = menus.value.length
  await nextTick()
  const wrap = wrapRef.value
  if (!wrap) {
    return
  }
  const reserved = (moreRef.value ? moreRef.value.offsetWidth : 0) + TILE_GAP
  let used = 0
  let count = 0
  for (const node of wrap.querySelectorAll('.module-tile:not(.module-tile--more)')) {
    const width = node.offsetWidth + TILE_GAP
    if (used + width > wrap.clientWidth - reserved) {
      break
    }
    used += width
    count++
  }
  visibleCount.value = count
}

watch(menus, recalc)

onMounted(() => {
  recalc()
  window.addEventListener('resize', recalc)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', recalc)
})
</script>

<style lang="scss" scoped>
.module-nav {
  flex: 1;
  min-width: 0;
  // 顶栏空白处可拖拽窗口，磁贴与启动面板本身不拖拽
  -webkit-app-region: inherit;
  padding: 0 8px;
}

.module-nav__tiles {
  display: flex;
  align-items: center;
  justify-content: safe center;
  gap: 2px;
  overflow: hidden;
  -webkit-app-region: inherit;
}

.module-tile {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  flex: none;
  min-width: 80px;
  height: 60px;
  padding: 2px 10px;
  border: 0;
  position: relative;
  border-radius: 8px;
  background: transparent;
  color: var(--nav-fg);
  font-size: 12px;
  font-family: inherit;
  white-space: nowrap;
  cursor: pointer;
  -webkit-app-region: no-drag;
  transition: background 0.18s ease, transform 0.18s ease, color 0.18s ease;

  &:hover {
    background: var(--nav-hover);
    transform: translateY(-2px);
  }

  &.is-active {
    color: var(--nav-selection-fg);
    background: var(--nav-selection-wash);
    box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--nav-selection-line) 55%, transparent);
    font-weight: 700;

    &::after {
      content: '';
      position: absolute;
      top: 1px;
      left: 50%;
      width: 28px;
      height: 3px;
      border-radius: 3px;
      background: var(--nav-selection-line);
      transform: translateX(-50%);
      pointer-events: none;
    }
  }

  &:focus-visible {
    outline: 2px solid var(--nav-selection-line);
    outline-offset: -3px;
  }

  &.is-overflow {
    display: none;
  }
}

.module-tile__icon {
  width: 100%;
  height: 100%;
  transition: transform 0.18s ease;
}

.module-tile__art {
  display: grid;
  width: 40px;
  height: 40px;
  place-items: center;
  transition: transform 0.18s ease;
}

.module-tile:hover .module-tile__art {
  transform: translateY(-1px) scale(1.06);
}

.module-tile.is-active .module-tile__art {
  filter: none;
}

.module-tile__grid {
  display: grid;
  grid-template-columns: repeat(2, 8px);
  gap: 5px;
  width: 32px;
  height: 32px;
  place-content: center;
  border-radius: 10px;
  border: 1px solid currentColor;
  opacity: 0.85;

  i {
    width: 7px;
    height: 7px;
    border-radius: 2px;
    background: currentColor;
  }
}

.module-tile--more {
  color: var(--nav-dim);

  &:hover {
    color: var(--nav-fg);
  }
}

.module-launcher {
  position: fixed;
  inset: 0;
  z-index: 2000;
  display: grid;
  place-items: center;
  background: rgba(8, 20, 40, 0.55);
  backdrop-filter: blur(8px);
  -webkit-app-region: no-drag;
}

.module-launcher__box {
  width: min(960px, 92%);
  max-height: min(720px, 88vh);
  overflow: auto;
  padding: 26px 28px 30px;
  border-radius: 24px;
  background: var(--el-bg-color, #fff);
  box-shadow: 0 30px 60px rgba(8, 20, 40, 0.45);
}

.module-launcher__head {
  display: flex;
  align-items: center;
  margin-bottom: 20px;
  font-size: 16px;
  color: var(--el-text-color-primary, #1f2937);

  small {
    display: block;
    margin-top: 5px;
    color: var(--el-text-color-secondary, #64748b);
    font-size: 12px;
    font-weight: 400;
  }
}

.module-launcher__close {
  margin-left: auto;
  width: 32px;
  height: 32px;
  border: 0;
  border-radius: 9px;
  background: var(--el-fill-color-light, #f1f5f9);
  color: var(--el-text-color-regular, #64748b);
  font-size: 16px;
  cursor: pointer;
}

.module-launcher__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: 10px;
}

.module-launcher__item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 112px;
  border: 1px solid var(--el-border-color-light, #e2e8f0);
  border-radius: 14px;
  background: var(--el-bg-color, #fff);
  color: var(--el-text-color-primary, #1f2937);
  font-size: 13px;
  font-family: inherit;
  cursor: pointer;

  &:hover {
    border-color: var(--el-color-primary, #1f6fe6);
    box-shadow: 0 6px 16px rgba(8, 20, 40, 0.12);
  }
}

.module-launcher__icon {
  width: 56px;
  height: 56px;
}

.module-launcher__item {
  transition: transform 0.16s ease, box-shadow 0.16s ease, border-color 0.16s ease;

  &:hover {
    transform: translateY(-2px);
  }
}

@media (max-width: 780px) {
  .module-tile {
    min-width: 66px;
    padding: 4px 6px;
  }

  .module-tile__art {
    width: 36px;
    height: 36px;
  }
}
</style>

