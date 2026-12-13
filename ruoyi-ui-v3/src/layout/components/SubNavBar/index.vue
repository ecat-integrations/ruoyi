<template>
  <div v-if="children.length" class="sub-nav">
    <button
      v-for="child in children"
      :key="child.path"
      type="button"
      class="sub-nav__chip"
      :class="{ 'is-active': child.path === activeChild }"
      @click="go(child)"
    >
      {{ child.title }}
    </button>
  </div>
</template>

<script setup>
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
  gap: 8px;
  height: 52px;
  padding: 0 16px;
  background: var(--el-bg-color, #fff);
  border-bottom: 1px solid var(--el-border-color-light, #dbe3ee);
  overflow-x: auto;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }
}

.sub-nav__chip {
  flex: none;
  height: 34px;
  padding: 0 16px;
  border: 0;
  border-radius: 17px;
  background: transparent;
  color: var(--el-text-color-regular, #475569);
  font-size: 14px;
  font-family: inherit;
  white-space: nowrap;
  cursor: pointer;

  &:hover {
    background: var(--el-fill-color-light, #f1f5f9);
  }

  &.is-active {
    background: var(--el-color-primary, #1f6fe6);
    color: #fff;
    box-shadow: 0 4px 10px rgba(31, 111, 230, 0.32);
  }
}
</style>
