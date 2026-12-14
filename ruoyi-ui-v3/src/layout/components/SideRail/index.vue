<template>
  <div class="side-rail">
    <div
      class="side-rail__icons"
      @touchstart.passive="handleRailTouchStart"
      @touchmove.passive="handleRailTouchMove"
      @touchend="resetRailTouch"
      @touchcancel="resetRailTouch"
      @wheel.passive="handleRailWheel"
    >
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
    <div
      v-if="children.length"
      class="side-rail__panel"
      @touchstart.passive="handleRailTouchStart"
      @touchmove.passive="handleRailTouchMove"
      @touchend="resetRailTouch"
      @touchcancel="resetRailTouch"
      @wheel.passive="handleRailWheel"
    >
      <div class="side-rail__panel-head">
        <menu-icon class="side-rail__panel-icon" :icon="activeMenu.icon" :title="activeMenu.title" />
        <div class="side-rail__panel-title">
          <span class="side-rail__eyebrow">当前模块</span>
          <strong>{{ activeMenu.title }}</strong>
        </div>
      </div>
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
const emit = defineEmits(['pull-to-reveal'])
let railTouchStart = null

const menus = computed(() => buildTopMenus(permissionStore.sidebarRouters))
const activePath = computed(() => (route.meta && route.meta.activeMenu) || route.path)
const activeMenu = computed(() => findActiveMenu(menus.value, activePath.value))
const children = computed(() => (activeMenu.value ? activeMenu.value.children : []))
const activeChild = computed(() => findActiveChild(activeMenu.value, activePath.value))

function handleRailTouchStart(event) {
  if (event.touches.length !== 1 || event.currentTarget.scrollTop > 0) {
    railTouchStart = null
    return
  }

  const touch = event.touches[0]
  railTouchStart = { x: touch.clientX, y: touch.clientY }
}

function handleRailTouchMove(event) {
  if (!railTouchStart || event.touches.length !== 1) return
  const touch = event.touches[0]
  const deltaY = touch.clientY - railTouchStart.y
  const deltaX = Math.abs(touch.clientX - railTouchStart.x)
  if (deltaY >= 52 && deltaY > deltaX * 1.25) {
    railTouchStart = null
    emit('pull-to-reveal')
  }
}

// 列表已到顶还继续上滚（滚轮/触控板），把顶栏拉出来
function handleRailWheel(event) {
  if (event.deltaY < 0 && event.currentTarget.scrollTop <= 0) {
    emit('pull-to-reveal')
  }
}

function resetRailTouch() {
  railTouchStart = null
}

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
  overscroll-behavior-y: contain;
  touch-action: pan-y;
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
  transition: background 0.16s ease, transform 0.16s ease, color 0.16s ease;

  &:hover {
    background: var(--nav-hover);
    transform: translateY(-1px);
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
  width: 42px;
  height: 42px;
  transition: transform 0.16s ease;
}

.rail-tile:hover .rail-tile__icon {
  transform: scale(1.05);
}

// 二级菜单：竖条按钮（图标在上、文字竖排），面板只需 52px 宽，把横向空间让给数据区
.side-rail__panel {
  width: 208px;
  padding: 18px 12px;
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 5px;
  background: var(--el-bg-color, #fff);
  border-right: 1px solid var(--el-border-color-light, #dbe3ee);
  overflow-y: auto;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }
}

.side-rail__panel-head {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 8px 14px;
  margin-bottom: 6px;
  border-bottom: 1px solid var(--el-border-color-lighter, #edf1f5);
  color: var(--el-text-color-primary, #1f2937);
}

.side-rail__panel-icon { width: 34px; height: 34px; flex: none; }

.side-rail__panel-title { min-width: 0; }

.side-rail__panel-head strong {
  display: block;
  overflow: hidden;
  margin-top: 3px;
  font-size: 15px;
  font-weight: 700;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.side-rail__eyebrow {
  color: var(--el-text-color-secondary, #8a98a8);
  font-size: 10px;
  letter-spacing: 0.4px;
}

.side-rail__item {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 11px;
  flex: none;
  width: 100%;
  min-height: 44px;
  padding: 7px 10px;
  border: 0;
  border-radius: 12px;
  background: transparent;
  color: var(--el-text-color-regular, #475569);
  font-family: inherit;
  cursor: pointer;
  text-align: left;
  transition: background 0.15s ease, color 0.15s ease, transform 0.15s ease;

  &:hover {
    background: var(--el-fill-color-light, #f1f5f9);
    transform: translateX(2px);
  }

  &.is-active {
    background: var(--el-color-primary-light-9, #e7f0ff);
    color: var(--el-color-primary, #1f6fe6);
    box-shadow: inset 3px 0 0 var(--el-color-primary, #1f6fe6);
  }
}

.side-rail__icon {
  width: 32px;
  height: 32px;
  flex: none;
}

.side-rail__label {
  font-size: 13px;
  line-height: 1.4;
}

@media (max-width: 760px) {
  .side-rail__icons { width: 76px; }
  .rail-tile { width: 68px; }
  .side-rail__panel { width: 174px; padding: 14px 8px; }
}
</style>
