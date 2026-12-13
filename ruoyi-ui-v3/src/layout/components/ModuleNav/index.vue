<template>
  <div class="module-nav">
    <div ref="wrapRef" class="module-nav__tiles">
      <button
        v-for="(menu, index) in menus"
        :key="menu.path"
        type="button"
        class="module-tile"
        :class="{ 'is-active': menu === activeMenu, 'is-overflow': index >= visibleCount }"
        @click="go(menu)"
      >
        <menu-icon class="module-tile__icon" :icon="menu.icon" :title="menu.title" />
        <span class="module-tile__title">{{ menu.title }}</span>
      </button>
      <button ref="moreRef" type="button" class="module-tile module-tile--more" @click="launcherVisible = true">
        <span class="module-tile__grid"><i /><i /><i /><i /></span>
        <span class="module-tile__title">全部模块</span>
      </button>
    </div>

    <div v-if="launcherVisible" class="module-launcher" @click.self="launcherVisible = false">
      <div class="module-launcher__box">
        <div class="module-launcher__head">
          <b>全部模块</b>
          <button type="button" class="module-launcher__close" @click="launcherVisible = false">×</button>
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
  </div>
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
  router.push(menu.query ? { path: menu.path, query: JSON.parse(menu.query) } : { path: menu.path })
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
}

.module-nav__tiles {
  display: flex;
  align-items: center;
  justify-content: safe center;
  gap: 6px;
  overflow: hidden;
  -webkit-app-region: inherit;
}

.module-tile {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 5px;
  flex: none;
  min-width: 86px;
  height: 72px;
  padding: 0 12px;
  border: 0;
  border-radius: 16px;
  background: transparent;
  color: var(--nav-fg);
  font-size: 12px;
  font-family: inherit;
  white-space: nowrap;
  cursor: pointer;
  -webkit-app-region: no-drag;
  transition: background 0.12s;

  &:hover {
    background: var(--nav-hover);
  }

  &.is-active {
    background: var(--nav-active-bg);
    color: var(--nav-active-fg);
    box-shadow: 0 6px 16px rgba(8, 20, 40, 0.22);

    :deep(svg) {
      filter: none;
    }
  }

  &.is-overflow {
    display: none;
  }
}

.module-tile__icon {
  width: 42px;
  height: 42px;
}

.module-tile__grid {
  display: grid;
  grid-template-columns: repeat(2, 8px);
  gap: 5px;
  width: 42px;
  height: 42px;
  place-content: center;
  border-radius: 14px;
  border: 1px dashed currentColor;
  opacity: 0.85;

  i {
    width: 8px;
    height: 8px;
    border-radius: 3px;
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
  -webkit-app-region: no-drag;
}

.module-launcher__box {
  width: min(920px, 92%);
  padding: 20px 22px;
  border-radius: 18px;
  background: var(--el-bg-color, #fff);
  box-shadow: 0 30px 60px rgba(8, 20, 40, 0.45);
}

.module-launcher__head {
  display: flex;
  align-items: center;
  margin-bottom: 14px;
  font-size: 16px;
  color: var(--el-text-color-primary, #1f2937);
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
  height: 96px;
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
  width: 42px;
  height: 42px;
}
</style>
