<template>
  <div>
    <el-tooltip :content="isFullscreen ? '退出全屏' : '全屏'" effect="dark" placement="bottom">
      <button
        type="button"
        class="screenfull-button"
        :aria-label="isFullscreen ? '退出全屏' : '进入全屏'"
        :aria-pressed="isFullscreen"
        @click="toggle"
      >
        <svg-icon aria-hidden="true" :icon-class="isFullscreen ? 'exit-fullscreen' : 'fullscreen'" />
      </button>
    </el-tooltip>
  </div>
</template>

<script setup>
import { useFullscreen } from '@vueuse/core'

const { isFullscreen, toggle } = useFullscreen();
</script>

<style lang='scss' scoped>
.screenfull-button {
  display: inline-flex;
  width: 100%;
  height: 100%;
  min-width: 34px;
  min-height: 34px;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: 0;
  border-radius: inherit;
  background: transparent;
  color: inherit;
  cursor: pointer;
  touch-action: manipulation;

  &:focus-visible {
    outline: 2px solid currentColor;
    outline-offset: 2px;
  }

  :deep(.svg-icon) {
    width: 19px;
    height: 19px;
  }

  @media (pointer: coarse) {
    min-width: 44px;
    min-height: 44px;
  }
}
</style>
