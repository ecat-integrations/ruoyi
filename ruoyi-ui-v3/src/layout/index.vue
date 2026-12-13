<template>
  <div
    class="app-wrapper"
    :class="classObj"
    :style="{ '--current-color': theme, '--shell-h': shellHeight + 'px', '--navbar-h': navbarHeight }"
    :data-nav-theme="navTheme"
    :data-icon-style="iconStyle"
    :data-layout="navLayout"
  >
    <div class="main-container">
      <div
        ref="headerRef"
        class="shell-header"
        :class="{
          'fixed-header': fixedHeader && navLayout === 'top',
          'is-autohide': navLayout === 'side',
          'is-revealed': headerRevealed
        }"
        @mouseleave="headerRevealed = false"
      >
        <navbar @setLayout="setLayout" />
        <sub-nav-bar v-if="navLayout === 'top'" />
        <tags-view v-if="needTagsView" />
      </div>
      <div class="app-body">
        <side-rail v-if="navLayout === 'side'" />
        <app-main />
      </div>
      <settings ref="settingRef" />
    </div>
  </div>
</template>

<script setup>
import { useWindowSize } from '@vueuse/core'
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
const device = computed(() => useAppStore().device);
const needTagsView = computed(() => settingsStore.tagsView);
const fixedHeader = computed(() => settingsStore.fixedHeader);

const navbarHeight = computed(() => (navLayout.value === 'side' ? '52px' : '84px'));

const classObj = computed(() => ({
  mobile: device.value === 'mobile'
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

// 侧栏菜单布局：顶栏默认上移隐藏，鼠标移到窗口顶部时滑出
const headerRevealed = ref(false);

function handleMouseMove(event) {
  if (event.clientY <= 8) {
    headerRevealed.value = true;
  }
}

// 头部高度随二级菜单/标签栏显隐变化，供内容区扣减可视高度；侧栏布局下顶栏是悬浮层，不占高度
const headerRef = ref(null);
const shellHeight = ref(0);
let headerObserver;

function measureShell() {
  shellHeight.value = navLayout.value === 'side'
    ? 0
    : (headerRef.value ? headerRef.value.offsetHeight : 0);
}

onMounted(() => {
  headerObserver = new ResizeObserver(measureShell);
  if (headerRef.value) {
    headerObserver.observe(headerRef.value);
  }
  measureShell();
  window.addEventListener('mousemove', handleMouseMove);
})

onBeforeUnmount(() => {
  if (headerObserver) {
    headerObserver.disconnect();
  }
  window.removeEventListener('mousemove', handleMouseMove);
})

watch(navLayout, () => {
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
</style>
