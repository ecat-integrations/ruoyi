<template>
  <div v-if="children.length" class="sub-nav">
    <div class="sub-nav__context" :title="`当前模块：${activeMenu.title}`">
      <menu-icon class="sub-nav__context-icon" :icon="activeMenu.icon" :title="activeMenu.title" />
      <span>{{ activeMenu.title }}</span>
      <svg class="sub-nav__chevron" viewBox="0 0 16 16" aria-hidden="true"><path d="m6 3 5 5-5 5" /></svg>
    </div>
    <span class="sub-nav__divider" aria-hidden="true" />
    <button
      v-for="child in children"
      :key="child.path"
      type="button"
      class="sub-nav__chip"
      :class="{ 'is-active': child.path === activeChild }"
      @click="go(child)"
    >
      <menu-icon v-if="child.icon && child.icon !== '#'" class="sub-nav__item-icon" :icon="child.icon" :title="child.title" />
      {{ child.title }}
    </button>
  </div>
</template>

<script setup>
import { buildTopMenus, findActiveMenu, findActiveChild } from '@/utils/topMenu'
import MenuIcon from '@/components/MenuIcon'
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

function go(child) {
  if (isExternal(child.path)) {
    window.open(child.path, '_blank')
    return
  }
  router.push(child.query ? { path: child.path, query: JSON.parse(child.query) } : { path: child.path })
}
</script>

<style lang="scss" scoped>
.sub-nav {
  display: flex;
  align-items: center;
  box-sizing: border-box;
  gap: 6px;
  height: 44px;
  padding: 0 18px;
  background: var(--el-bg-color, #fff);
  border-bottom: 1px solid var(--el-border-color-light, #dbe3ee);
  box-shadow: 0 2px 8px rgba(23, 47, 71, 0.035);
  overflow-x: auto;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }
}

.sub-nav__context {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  flex: none;
  color: var(--el-text-color-primary, #26384a);
  font-size: 12px;
  font-weight: 650;
}

.sub-nav__context-icon { width: 26px; height: 26px; flex: none; }

.sub-nav__chevron {
  width: 13px;
  height: 13px;
  fill: none;
  stroke: var(--el-text-color-secondary, #8997a7);
  stroke-width: 1.6;
}

.sub-nav__divider {
  width: 1px;
  height: 22px;
  margin: 0 5px 0 3px;
  background: var(--el-border-color, #dfe6ee);
  flex: none;
}

.sub-nav__chip {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  flex: none;
  height: 34px;
  padding: 0 11px;
  border: 0;
  border-radius: 9px;
  background: transparent;
  color: var(--el-text-color-regular, #475569);
  font-size: 14px;
  font-family: inherit;
  white-space: nowrap;
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease, box-shadow 0.15s ease;

  &:hover {
    background: var(--el-fill-color-light, #f1f5f9);
  }

  &.is-active {
    background: var(--el-color-primary-light-9, #e7f0ff);
    color: var(--el-color-primary, #1f6fe6);
    box-shadow: inset 0 -2px 0 var(--el-color-primary, #1f6fe6);
    font-weight: 600;
  }
}

.sub-nav__item-icon {
  width: 22px;
  height: 22px;
  flex: none;
  transition: transform 0.16s ease;
}

.sub-nav__chip:hover .sub-nav__item-icon { transform: translateY(-1px); }
@media (pointer: coarse) {
  .sub-nav { height: 52px; }
  .sub-nav__chip { height: 44px; }
}

</style>
