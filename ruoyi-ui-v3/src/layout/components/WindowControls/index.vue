<template>
  <div v-if="available" class="window-controls">
    <button type="button" class="window-controls__btn" title="最小化" @click="api.minimize()">
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">
        <path d="M3 8h10" />
      </svg>
    </button>
    <button
      type="button"
      class="window-controls__btn"
      :title="maximized ? '还原' : '最大化'"
      @click="api.toggleMaximize()"
    >
      <svg v-if="maximized" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round">
        <rect x="5.5" y="5.5" width="7" height="7" rx="1" />
        <path d="M3.5 10.5v-7h7" />
      </svg>
      <svg v-else width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round">
        <rect x="3.5" y="3.5" width="9" height="9" rx="1.5" />
      </svg>
    </button>
    <button
      type="button"
      class="window-controls__btn window-controls__btn--quit"
      title="退出系统"
      @click="handleQuit"
    >
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">
        <path d="M8 2.5v5" />
        <path d="M4.5 4.8a5.5 5.5 0 1 0 7 0" />
      </svg>
    </button>
  </div>
</template>

<script setup>
/**
 * 无边框 Electron 窗口的窗口控制按钮。
 * 仅在 Electron 外壳（preload 暴露 window.__ecatWindow）里渲染，浏览器访问时整体不显示。
 */
import { ElMessageBox } from 'element-plus'

const api = typeof window !== 'undefined' ? window.__ecatWindow : null
const available = !!api
const maximized = ref(available ? api.isMaximized() : false)

onMounted(() => {
  if (available && api.onMaximizedChange) {
    api.onMaximizedChange((value) => {
      maximized.value = value
    })
  }
})

function handleQuit() {
  ElMessageBox.confirm('确定退出系统吗？', '提示', {
    confirmButtonText: '退出系统',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    api.quit()
  }).catch(() => { })
}
</script>

<style lang="scss" scoped>
.window-controls {
  display: flex;
  align-items: center;
  gap: 2px;
  -webkit-app-region: no-drag;
}

.window-controls__btn {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  padding: 0;
  border: 0;
  border-radius: 10px;
  background: transparent;
  color: inherit;
  cursor: pointer;

  &:hover {
    background: var(--nav-hover, rgba(0, 0, 0, 0.06));
  }
}

.window-controls__btn--quit:hover {
  background: #e5484d;
  color: #fff;
}
</style>
