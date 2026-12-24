<template>
  <div v-if="available || fullscreenSupported" class="window-controls">
    <screenfull v-if="fullscreenSupported" class="window-controls__fullscreen" />
    <template v-if="available">
    <button type="button" class="window-controls__btn" title="最小化" aria-label="最小化窗口" @click="api.minimize()">
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">
        <path d="M3 8h10" />
      </svg>
    </button>
    <button
      type="button"
      class="window-controls__btn"
      :aria-label="maximized ? '还原窗口' : '最大化窗口'"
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
      class="window-controls__btn window-controls__btn--close"
      title="最小化到系统托盘"
      aria-label="最小化到系统托盘"
      @click="api.hideToTray ? api.hideToTray() : api.quit()"
    >
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">
        <path d="m4 4 8 8M12 4l-8 8" />
      </svg>
    </button>
    </template>
  </div>
</template>

<script setup>
/**
 * 无边框 Electron 窗口的窗口控制按钮。
 * 浏览器仅显示页面全屏按钮，桌面端额外显示原生窗口控制。
 */
import { useFullscreen } from '@vueuse/core'
import Screenfull from '@/components/Screenfull'

const { isSupported: fullscreenSupported } = useFullscreen()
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

</script>

<style lang="scss" scoped>
.window-controls {
  display: flex;
  align-items: center;
  gap: 2px;
  height: 40px;
  padding: 2px;
  margin-left: 1px;
  border: 1px solid var(--nav-control-border, rgba(255, 255, 255, 0.2));
  border-radius: 12px;
  background: var(--nav-control-bg, rgba(8, 48, 116, 0.12));
  -webkit-app-region: no-drag;
}

.window-controls__fullscreen {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: 9px;

  &:hover { background: var(--nav-hover, rgba(0, 0, 0, 0.06)); }

  :deep(.screenfull-button) {
    min-width: 0;
    min-height: 0;
    border-radius: 9px;
  }
}

.window-controls__btn {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  padding: 0;
  border: 0;
  border-radius: 9px;
  background: transparent;
  color: inherit;
  cursor: pointer;
  transition: background 0.16s ease, color 0.16s ease;

  &:hover {
    background: var(--nav-hover, rgba(0, 0, 0, 0.06));
  }
}

.window-controls__btn--close:hover {
  background: #e5484d;
  color: #fff;
}

@media (pointer: coarse) {
  .window-controls__btn, .window-controls__fullscreen {
    width: 44px;
    height: 44px;
  }
  .window-controls { height: 50px; }
}

.window-controls__btn:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: -3px;
}
</style>

