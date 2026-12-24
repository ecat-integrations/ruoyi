<template>
  <div
    class="app-wrapper"
    :class="classObj"
    :style="{ '--current-color': theme, '--shell-h': shellHeight + 'px', '--header-h': headerHeight + 'px', '--navbar-h': navbarHeight }"
    :data-nav-theme="navTheme"
    :data-icon-style="iconStyle"
    :data-layout="navLayout"
  >
    <div class="main-container">
      <div
        ref="headerRef"
        id="app-shell-header"
        class="shell-header"
        :class="{
          'fixed-header': fixedHeader && navLayout === 'top',
          'is-autohide': autoHideHeader,
          'is-revealed': headerRevealed,
          'is-fullscreen-autohide': fullscreenTopAutohide
        }"
        :inert="fullscreenTopAutohide && !headerRevealed"
        :aria-hidden="fullscreenTopAutohide && !headerRevealed"
        @pointerenter="handleHeaderPointerEnter"
        @pointerleave="handleHeaderPointerLeave"
        @focusin="handleHeaderFocusIn"
        @focusout="handleHeaderFocusOut"
      >
        <navbar @setLayout="setLayout" @collapse-header="collapseHeader" />
        <sub-nav-bar v-if="navLayout === 'top'" />
        <tags-view v-if="needTagsView" />
      </div>
      <button
        v-if="fullscreenTopAutohide || (navLayout === 'side' && !headerRevealed)"
        ref="headerToggleRef"
        type="button"
        class="header-reveal-toggle"
        :class="{ 'is-revealed': headerRevealed, 'is-idle': fullscreenTopAutohide && !fullscreenPromptVisible, 'is-side-prompt': navLayout === 'side', 'is-side-hidden': navLayout === 'side' && !sidePromptVisible && !touchMode }"
        :style="{ '--reveal-handle-top': headerRevealed ? 'var(--header-h, 136px)' : '0px' }"
        :aria-label="headerActionLabel"
        :aria-expanded="headerRevealed"
        aria-controls="app-shell-header"
        @pointerenter="handleRevealPointerEnter"
        @pointerleave="handleRevealPointerLeave"
        @focus="handlePromptFocus"
        @click="toggleHeader"
      >
        <el-icon aria-hidden="true"><ArrowDown v-if="!headerRevealed" /><ArrowUp v-else /></el-icon>
        <span>{{ headerActionLabel }}</span>
      </button>
      <div class="app-body">
        <side-rail v-if="navLayout === 'side'" @pull-to-reveal="revealHeaderFromGesture" />
        <app-main />
      </div>
      <settings ref="settingRef" />
    </div>
  </div>
</template>

<script setup>
import { ArrowDown, ArrowUp } from '@element-plus/icons-vue'
import { useFullscreen, useWindowSize } from '@vueuse/core'
import { AppMain, Navbar, Settings, TagsView } from './components'
import SubNavBar from './components/SubNavBar'
import SideRail from './components/SideRail'

import useAppStore from '@/store/modules/app'
import useSettingsStore from '@/store/modules/settings'

const settingsStore = useSettingsStore()
const theme = computed(() => settingsStore.theme);
const navTheme = computed(() => settingsStore.navTheme);
const iconStyle = computed(() => settingsStore.iconStyle);
const navLayout = computed(() => settingsStore.navLayout);
const { isFullscreen } = useFullscreen();
const fullscreenTopAutohide = computed(() => navLayout.value === 'top' && isFullscreen.value);
const autoHideHeader = computed(() => navLayout.value === 'side' || fullscreenTopAutohide.value);
const headerActionLabel = computed(() => headerRevealed.value ? '收起顶栏' : '展开顶栏');
const device = computed(() => useAppStore().device);
const needTagsView = computed(() => settingsStore.tagsView);
const fixedHeader = computed(() => settingsStore.fixedHeader);

const navbarHeight = computed(() => (navLayout.value === 'side' ? '52px' : '66px'));

const classObj = computed(() => ({
  mobile: device.value === 'mobile',
  'is-fixed-shell': fixedHeader.value && navLayout.value === 'top'
}))

const { width } = useWindowSize();
const WIDTH = 992; // refer to Bootstrap's responsive design

watchEffect(() => {
  useAppStore().toggleDevice(width.value - 1 < WIDTH ? 'mobile' : 'desktop')
})

const settingRef = ref(null);
function setLayout() {
  settingRef.value.openSetting();
}

// 顶部全屏用渐隐提示呼出；侧栏模式从侧栏列表顶部下拉呼出，并在顶栏内主动收起。
const REVEAL_EDGE = 16;
const headerRevealed = ref(false);
const touchMode = ref(false);
const keyboardMode = ref(false);
const fullscreenPromptVisible = ref(true);
const sidePromptVisible = ref(false);
const headerToggleRef = ref(null);
let headerHideTimer;
const MANUAL_REVEAL_HOLD_MS = 5000;
let headerKeepOpenUntil = 0;
let promptHideTimer;
let lastPromptActivityAt = 0;
let topEdgeTouchStart = null;

function clearHeaderHideTimer() {
  if (headerHideTimer) {
    window.clearTimeout(headerHideTimer);
    headerHideTimer = undefined;
  }
}

function clearPromptHideTimer() {
  if (promptHideTimer) {
    window.clearTimeout(promptHideTimer);
    promptHideTimer = undefined;
  }
}

function resetFullscreenPromptTimer() {
  if (!fullscreenTopAutohide.value) return;
  fullscreenPromptVisible.value = true;
  clearPromptHideTimer();
  promptHideTimer = window.setTimeout(() => {
    if (fullscreenTopAutohide.value && !headerRevealed.value) {
      fullscreenPromptVisible.value = false;
    }
  }, 10000);
}

function handleFullscreenActivity(event) {
  if (!fullscreenTopAutohide.value) return;
  // 数据区的活动不改变提示的透明度。
  if (event?.type !== 'keydown' && !event?.target?.closest?.('.header-reveal-toggle')) return;
  const continuous = ['pointermove', 'touchmove', 'scroll', 'wheel'].includes(event?.type);
  const now = Date.now();
  if (continuous && now - lastPromptActivityAt < 350 && fullscreenPromptVisible.value) return;
  lastPromptActivityAt = now;
  resetFullscreenPromptTimer();
}

function scheduleHeaderHide(delay = 320) {
  clearHeaderHideTimer();
  if (!autoHideHeader.value) return;
  headerHideTimer = window.setTimeout(() => {
    if (!keyboardMode.value || !headerRef.value?.contains(document.activeElement)) {
      headerRevealed.value = false;
    }
  }, Math.max(delay, headerKeepOpenUntil - Date.now()));
}

// 主动展开后留出操作时间，鼠标移出也不能提前收起。
function revealHeaderWithHold() {
  headerKeepOpenUntil = Date.now() + MANUAL_REVEAL_HOLD_MS;
  headerRevealed.value = true;
  scheduleHeaderHide(MANUAL_REVEAL_HOLD_MS);
}

function handlePointerDown(event) {
  if (autoHideHeader.value && headerRevealed.value && headerRef.value?.contains(event.target)) {
    if (event.pointerType === 'touch' || event.pointerType === 'pen') {
      headerKeepOpenUntil = Date.now() + MANUAL_REVEAL_HOLD_MS;
      scheduleHeaderHide(MANUAL_REVEAL_HOLD_MS);
    }
  }
  keyboardMode.value = false;
  touchMode.value = event.pointerType === 'touch' ||
    (event.pointerType === 'pen' && window.matchMedia('(pointer: coarse)').matches);
  handleFullscreenActivity(event);
  if (
    fullscreenTopAutohide.value &&
    event.pointerType === 'touch' &&
    event.clientY <= 44 &&
    !event.target?.closest?.('.header-reveal-toggle') &&
    !headerRevealed.value
  ) {
    revealHeaderWithHold();
  }
}

function handleKeyDown(event) {
  keyboardMode.value = true;
  handleFullscreenActivity(event);
}

function handleTouchStart(event) {
  handleFullscreenActivity(event);
  if (!fullscreenTopAutohide.value || event.touches.length !== 1) {
    topEdgeTouchStart = null;
    return;
  }
  const touch = event.touches[0];
  topEdgeTouchStart = touch.clientY <= 30 ? { x: touch.clientX, y: touch.clientY } : null;
}

function handleTouchMove(event) {
  handleFullscreenActivity(event);
  if (!topEdgeTouchStart || !fullscreenTopAutohide.value || event.touches.length !== 1) return;
  const touch = event.touches[0];
  const deltaY = touch.clientY - topEdgeTouchStart.y;
  const deltaX = Math.abs(touch.clientX - topEdgeTouchStart.x);
  if (deltaY >= 52 && deltaY > deltaX * 1.25) {
    topEdgeTouchStart = null;
    revealHeaderWithHold();
  }
}

function handleTouchEnd() {
  topEdgeTouchStart = null;
}

function handlePromptFocus(event) {
  handleFullscreenActivity(event);
}

function handlePointerMove(event) {
  if (!autoHideHeader.value || event.pointerType === 'touch') return;
  if (navLayout.value === 'side') {
    sidePromptVisible.value = !headerRevealed.value &&
      (event.clientY <= 48 || !!event.target?.closest?.('.header-reveal-toggle'));
  }
  handleFullscreenActivity(event);
  if (event.pointerType === 'mouse') {
    touchMode.value = false;
    keyboardMode.value = false;
  }
  if (event.target?.closest?.('.header-reveal-toggle')) return;
  if (fullscreenTopAutohide.value && !headerRevealed.value && event.clientY <= REVEAL_EDGE) {
    clearHeaderHideTimer();
    headerRevealed.value = true;
  }
}

function handleHeaderPointerEnter(event) {
  if (event.pointerType === 'touch') return;
  clearHeaderHideTimer();
  headerRevealed.value = true;
}

function handleHeaderPointerLeave(event) {
  if (event.pointerType === 'touch') return;
  scheduleHeaderHide();
}

function handleHeaderFocusIn() {
  if (autoHideHeader.value) {
    if (keyboardMode.value) clearHeaderHideTimer();
    headerRevealed.value = true;
  }
}

function handleHeaderFocusOut(event) {
  if (event.relatedTarget && headerRef.value?.contains(event.relatedTarget)) return;
  scheduleHeaderHide(900);
}

function handleRevealPointerEnter(event) {
  if (event.pointerType !== 'touch') {
    clearHeaderHideTimer();
    handleFullscreenActivity(event);
  }
}

function handleRevealPointerLeave(event) {
  if (event.pointerType !== 'touch') scheduleHeaderHide();
}

function toggleHeader(event) {
  sidePromptVisible.value = false;
  clearHeaderHideTimer();
  headerRevealed.value = !headerRevealed.value;
  if (headerRevealed.value) {
    revealHeaderWithHold();
  } else {
    headerKeepOpenUntil = 0;
  }
  handleFullscreenActivity(event);
  if (headerRevealed.value && event.detail === 0) {
    nextTick(() => {
      const firstMenuItem = headerRef.value?.querySelector('.module-tile, .sub-nav__chip, .navbar__brand');
      firstMenuItem?.focus({ preventScroll: true });
    });
  }
}

function revealHeaderFromGesture() {
  revealHeaderWithHold();
}

function collapseHeader() {
  headerKeepOpenUntil = 0;
  clearHeaderHideTimer();
  headerRevealed.value = false;
}

// 头部高度随二级菜单/标签栏显隐变化，供内容区扣减可视高度；侧栏布局下顶栏是悬浮层，不占高度
const headerRef = ref(null);
const shellHeight = ref(0);
const headerHeight = ref(0);
let headerObserver;

function measureShell() {
  headerHeight.value = headerRef.value ? headerRef.value.offsetHeight : 0;
  shellHeight.value = navLayout.value === 'side' ? 0 : headerHeight.value;
}

onMounted(() => {
  headerObserver = new ResizeObserver(measureShell);
  if (headerRef.value) {
    headerObserver.observe(headerRef.value);
  }
  measureShell();
  touchMode.value = window.matchMedia('(hover: none) and (pointer: coarse)').matches;
  if (fullscreenTopAutohide.value) resetFullscreenPromptTimer();
  window.addEventListener('pointermove', handlePointerMove, { passive: true });
  window.addEventListener('pointerdown', handlePointerDown, { passive: true });
  window.addEventListener('keydown', handleKeyDown);
  window.addEventListener('click', handleFullscreenActivity);
  window.addEventListener('wheel', handleFullscreenActivity, { passive: true });
  window.addEventListener('touchstart', handleTouchStart, { passive: true });
  window.addEventListener('touchmove', handleTouchMove, { passive: true });
  window.addEventListener('touchend', handleTouchEnd, { passive: true });
  window.addEventListener('touchcancel', handleTouchEnd, { passive: true });
  document.addEventListener('scroll', handleFullscreenActivity, true);
})

onBeforeUnmount(() => {
  clearHeaderHideTimer();
  clearPromptHideTimer();
  if (headerObserver) {
    headerObserver.disconnect();
  }
  window.removeEventListener('pointermove', handlePointerMove);
  window.removeEventListener('pointerdown', handlePointerDown);
  window.removeEventListener('keydown', handleKeyDown);
  window.removeEventListener('click', handleFullscreenActivity);
  window.removeEventListener('wheel', handleFullscreenActivity);
  window.removeEventListener('touchstart', handleTouchStart);
  window.removeEventListener('touchmove', handleTouchMove);
  window.removeEventListener('touchend', handleTouchEnd);
  window.removeEventListener('touchcancel', handleTouchEnd);
  document.removeEventListener('scroll', handleFullscreenActivity, true);
})

watch(fullscreenTopAutohide, (active) => {
  clearHeaderHideTimer();
  headerRevealed.value = false;
  if (active) {
    resetFullscreenPromptTimer();
    if (keyboardMode.value) {
      nextTick(() => headerToggleRef.value?.focus({ preventScroll: true }));
    }
  } else {
    clearPromptHideTimer();
    fullscreenPromptVisible.value = true;
  }
})

watch(headerRevealed, (revealed) => {
  if (fullscreenTopAutohide.value) {
    if (revealed) {
      clearPromptHideTimer();
      fullscreenPromptVisible.value = true;
    } else {
      resetFullscreenPromptTimer();
    }
  }
})

watch(navLayout, () => {
  sidePromptVisible.value = false;
  clearHeaderHideTimer();
  headerRevealed.value = false;
  measureShell();
})
</script>

<style lang="scss" scoped>
  @import "@/assets/styles/mixin.scss";

  .app-wrapper {
    @include clearfix;
    position: relative;
    height: 100%;
    width: 100%;
  }

  .main-container {
    min-height: 100%;
    position: relative;
  }

  .fixed-header {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    z-index: 9;
    width: 100%;
  }

  .shell-header.is-autohide {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    z-index: 9;
    width: 100%;
    transform: translateY(-100%);
    transition: transform 0.18s ease;
    box-shadow: 0 8px 20px rgba(8, 20, 40, 0.18);

    &.is-revealed {
      transform: translateY(0);
    }
  }

  .shell-header.is-fullscreen-autohide ~ .app-body {
    min-height: 100vh;
    padding-top: 0;
  }

  .header-reveal-toggle {
    position: fixed;
    top: var(--reveal-handle-top, 0px);
    left: 50%;
    z-index: 12;
    display: inline-flex;
    min-width: 112px;
    min-height: 44px;
    align-items: center;
    justify-content: center;
    gap: 7px;
    padding: 0 14px;
    transform: translateX(-50%);
    border: 1px solid var(--nav-control-border, rgba(255, 255, 255, 0.24));
    border-top: 0;
    border-radius: 0 0 14px 14px;
    background: var(--nav-bg);
    color: var(--nav-fg);
    box-shadow: 0 6px 18px rgba(13, 35, 62, 0.2);
    font: inherit;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    touch-action: manipulation;
    transition: top 0.22s ease, opacity 0.3s ease, box-shadow 0.18s ease, background-color 0.18s ease;

    &:hover { box-shadow: 0 8px 22px rgba(13, 35, 62, 0.26); }

    &.is-idle, &.is-side-prompt {
      opacity: 0.38;
    }

    &:hover, &:focus-visible, &.is-revealed {
      opacity: 1;
    }

    &.is-side-prompt:hover {
      opacity: 0.65;
    }

    &.is-side-hidden:not(:focus-visible) {
      opacity: 0;
      pointer-events: none;
    }

    &:focus-visible {
      opacity: 1;
      pointer-events: auto;
      outline: 3px solid var(--el-color-primary-light-5, #79bbff);
      outline-offset: 2px;
    }

    .el-icon { font-size: 15px; }
  }

  .app-body {
    display: flex;
    min-height: calc(100vh - var(--shell-h, 84px));

    .app-main {
      flex: 1;
      min-width: 0;
    }
  }

  .fixed-header ~ .app-body {
    padding-top: var(--shell-h, 84px);
  }

  @media (prefers-reduced-motion: reduce) {
    .shell-header.is-autohide,
    .header-reveal-toggle {
      transition: none;
    }
  }

  // 侧栏布局：菜单区与数据区各自滚动，不整屏滚动
  .app-wrapper[data-layout='side'] {
    height: 100vh;
    overflow: hidden;

    .main-container {
      height: 100%;
      display: flex;
      flex-direction: column;
    }

    .app-body {
      flex: 1;
      min-height: 0;
      overflow: hidden;

      .app-main {
        min-height: 0;
        overflow: auto;
      }
    }
  }

  // 固定顶栏时外壳固定为视口高度，内容区自己滚动，不出现整屏滚动条把顶栏挤动
  .app-wrapper.is-fixed-shell {
    height: 100vh;
    overflow: hidden;

    .main-container {
      height: 100%;
      display: flex;
      flex-direction: column;
    }

    .app-body {
      flex: 1;
      min-height: 0;
      overflow: hidden;

      .app-main {
        min-height: 0;
        overflow: auto;
      }
    }
  }
</style>
