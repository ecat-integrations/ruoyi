<template>
  <div class="side-rail">
    <div class="side-rail__icons">
      <button
        v-for="menu in menus"
        :key="menu.path"
        type="button"
        class="rail-tile"
        :class="{ 'is-active': menu === activeMenu }"
        @click="go(menu)"
      >
        <menu-icon class="rail-tile__icon" :icon="menu.icon" :title="menu.title" />
        <span class="rail-tile__title">{{ menu.title }}</span>
      </button>
    </div>
    <div v-if="children.length" class="side-rail__panel">
      <button
        v-for="child in children"
        :key="child.path"
        type="button"
        class="side-rail__item"
        :class="{ 'is-active': child.path === activeChild }"
        @click="go(child)"
      >
        <menu-icon v-if="child.icon && child.icon !== '#'" class="side-rail__icon" :icon="child.icon" :title="child.title" />
        <span class="side-rail__label">{{ child.title }}</span>
      </button>
    </div>
  </div>
</template>

<script setup>
import MenuIcon from '@/components/MenuIcon'
import { buildTopMenus, findActiveMenu, findActiveChild } from '@/utils/topMenu'
import { isExternal } from '@/utils/validate'
import usePermissionStore from '@/store/modules/permission'

const router = useRouter()
const route = useRoute()
const permissionStore = usePermissionStore()

const menus = computed(() => buildTopMenus(permissionStore.sidebarRouters))
const activePath = computed(() => (route.meta && route.meta.activeMenu) || route.path)
const activeMenu = computed(() => findActiveMenu(menus.value, activePath.value))
const children = computed(() => (activeMenu.value ? activeMenu.value.children : []))
const activeChild = computed(() => findActiveChild(activeMenu.value, activePath.value))

function go(entry) {
  if (isExternal(entry.path)) {
    window.open(entry.path, '_blank')
    return
  }
  router.push(entry.query ? { path: entry.path, query: JSON.parse(entry.query) } : { path: entry.path })
}
</script>

<style lang="scss" scoped>
.side-rail {
  display: flex;
  flex: none;
  align-self: stretch;
  min-height: 0;
}

.side-rail__icons {
  width: 92px;
  padding: 10px 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  background: var(--nav-bg);
  border-right: 1px solid var(--nav-border, transparent);
  overflow-y: auto;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }
}

.rail-tile {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 5px;
  flex: none;
  width: 80px;
  height: 72px;
  padding: 0;
  border: 0;
  border-radius: 15px;
  background: transparent;
  color: var(--nav-fg);
  font-size: 11px;
  font-family: inherit;
  white-space: nowrap;
  cursor: pointer;
  transition: background 0.12s;

  &:hover {
    background: var(--nav-hover);
  }

  &.is-active {
    background: var(--nav-active-bg);
    color: var(--nav-active-fg);
    box-shadow: 0 6px 16px rgba(8, 20, 40, 0.25);

    :deep(svg) {
      filter: none;
    }
  }
}

.rail-tile__icon {
  width: 40px;
  height: 40px;
}

// 二级菜单：竖条按钮（图标在上、文字竖排），面板只需 52px 宽，把横向空间让给数据区
.side-rail__panel {
  width: 52px;
  padding: 8px 4px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  background: var(--el-bg-color, #fff);
  border-right: 1px solid var(--el-border-color-light, #dbe3ee);
  overflow-y: auto;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }
}

.side-rail__item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  flex: none;
  width: 100%;
  padding: 10px 0;
  border: 0;
  border-radius: 12px;
  background: transparent;
  color: var(--el-text-color-regular, #475569);
  font-family: inherit;
  cursor: pointer;

  &:hover {
    background: var(--el-fill-color-light, #f1f5f9);
  }

  &.is-active {
    background: var(--el-color-primary-light-9, #e7f0ff);
    color: var(--el-color-primary, #1f6fe6);
  }
}

.side-rail__icon {
  width: 26px;
  height: 26px;
}

.side-rail__label {
  writing-mode: vertical-rl;
  text-orientation: upright;
  font-size: 13px;
  line-height: 1.2;
  letter-spacing: 2px;
}
</style>
