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
        :aria-label="menu.title"
        :title="menu.title"
        @click="go(menu)"
      >
        <menu-icon class="rail-tile__icon" :icon="menu.icon" :title="menu.title" />
        <span class="rail-tile__title" :class="{ 'is-long': Array.from(menu.title || '').length > 4 }" aria-hidden="true">
          <span class="rail-tile__text">{{ menu.title }}</span>
        </span>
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
          <strong class="side-rail__heading" :class="{ 'is-long': Array.from(activeMenu.title || '').length > 4 }" :title="activeMenu.title">
            <span class="rail-tile__text">{{ activeMenu.title }}</span>
          </strong>
        </div>
      </div>
      <button
        v-for="child in children"
        :key="child.path"
        type="button"
        class="side-rail__item"
        :class="{ 'is-active': child.path === activeChild }"
        :aria-label="child.title"
        :title="child.title"
        @click="go(child)"
      >
        <menu-icon v-if="child.icon && child.icon !== '#'" class="side-rail__icon" :icon="child.icon" :title="child.title" />
        <span class="side-rail__label" :class="{ 'is-long': Array.from(child.title || '').length > 4 }" aria-hidden="true">
          <span class="rail-tile__text">{{ child.title }}</span>
        </span>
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
  width: 68px;
  flex: none;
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
  width: 60px;
  height: 72px;
  padding: 0;
  border: 0;
  position: relative;
  border-radius: 8px;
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
    color: var(--nav-selection-fg);
    background: var(--nav-selection-wash);
    box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--nav-selection-line) 55%, transparent);
    font-weight: 700;

    &::after {
      content: '';
      position: absolute;
      left: 1px;
      top: 50%;
      width: 3px;
      height: 28px;
      border-radius: 3px;
      background: var(--nav-selection-line);
      transform: translateY(-50%);
      pointer-events: none;
    }
  }

  &:focus-visible {
    outline: 2px solid var(--nav-selection-line);
    outline-offset: -3px;
  }
}

.rail-tile__icon {
  width: 38px;
  height: 38px;
  transition: transform 0.16s ease;
}

.rail-tile__title {
  display: block;
  width: 4em;
  overflow: hidden;
  line-height: 1.4;
  text-align: center;
  white-space: nowrap;
}

.rail-tile__title.is-long { text-align: left; }

.rail-tile__text {
  display: inline-block;
  vertical-align: top;
}

.rail-tile__title.is-long .rail-tile__text {
  animation: rail-title-scroll 7s ease-in-out infinite;
}

@keyframes rail-title-scroll {
  0%, 16%, 100% { transform: translateX(0); }
  46%, 62% { transform: translateX(min(0px, calc(4em - 100%))); }
}

@media (prefers-reduced-motion: reduce) {
  .rail-tile__title.is-long .rail-tile__text {
    animation: none;
    white-space: normal;
    overflow-wrap: anywhere;
  }

  .rail-tile__title.is-long { white-space: normal; }
  .rail-tile { height: auto; min-height: 72px; padding: 5px 0; }
}

.rail-tile:hover .rail-tile__icon {
  transform: scale(1.05);
}

// 二级菜单固定宽度，长名称在四字窗口内往返展示。
.side-rail__panel {
  box-sizing: border-box;
  width: 132px;
  flex: none;
  min-width: 0;
  padding: 18px 6px;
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
  gap: 6px;
  padding: 0 3px 12px;
  margin-bottom: 6px;
  border-bottom: 1px solid var(--el-border-color-lighter, #edf1f5);
  color: var(--el-text-color-primary, #1f2937);
}

.side-rail__panel-icon { width: 28px; height: 28px; flex: none; }

.side-rail__panel-title { min-width: 0; }

.side-rail__panel-head strong {
  display: block;
  overflow: hidden;
  margin-top: 3px;
  font-size: 15px;
  font-weight: 700;
  width: 4em;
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
  gap: 6px;
  box-sizing: border-box;
  flex: none;
  width: 100%;
  min-height: 44px;
  padding: 6px;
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
  }

  &.is-active {
    background: var(--el-color-primary-light-9, #e7f0ff);
    color: var(--el-color-primary, #1f6fe6);
    box-shadow: inset 3px 0 0 var(--el-color-primary, #1f6fe6);
  }
}

.side-rail__icon {
  width: 28px;
  height: 28px;
  flex: none;
}

.side-rail__label {
  display: block;
  width: 4em;
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
  font-size: 13px;
  line-height: 1.4;
}

.side-rail__label.is-long .rail-tile__text,
.side-rail__heading.is-long .rail-tile__text {
  animation: rail-title-scroll 7s ease-in-out infinite;
}

@media (prefers-reduced-motion: reduce) {
  .side-rail__label.is-long,
  .side-rail__heading.is-long { white-space: normal; overflow-wrap: anywhere; }

  .side-rail__label.is-long .rail-tile__text,
  .side-rail__heading.is-long .rail-tile__text { animation: none; }
}

@media (max-width: 760px) {
  .side-rail__icons { width: 60px; }
  .rail-tile { width: 54px; }
  .side-rail__panel { width: 132px; padding: 14px 6px; }
}
</style>
