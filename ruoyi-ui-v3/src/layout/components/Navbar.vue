<template>
  <div class="navbar" :class="{ 'is-frameless': isFrameless }">
    <router-link to="/" class="navbar__brand">
      <span class="navbar__logo" :style="{ '--logo-url': `url(${logo})` }"></span>
      <div class="navbar__titles">
        <div class="navbar__name">{{ title }}</div>
        <div class="navbar__version">{{ appVersionLabel }}</div>
      </div>
    </router-link>

    <module-nav v-if="navLayout === 'top'" />

    <div class="right-menu">
      <template v-if="appStore.device !== 'mobile'">
        <div class="navbar__workspace" aria-label="当前站点">
          <site-name id="site-name" />
        </div>
        <div class="navbar__tools" aria-label="快捷工具">
          <el-tooltip content="站内搜索" effect="dark" placement="bottom">
            <header-search id="header-search" class="right-menu-item" />
          </el-tooltip>
          <screenfull id="screenfull" class="right-menu-item" />
        </div>
      </template>
      <screenfull v-if="appStore.device === 'mobile'" id="screenfull" class="right-menu-item navbar__fullscreen-mobile" />
      <el-tooltip v-if="navLayout === 'side'" content="收起顶栏" effect="dark" placement="bottom">
        <button
          type="button"
          class="right-menu-item navbar__collapse-button"
          aria-label="收起顶栏"
          @click="collapseHeader"
        >
          <el-icon aria-hidden="true"><ArrowUp /></el-icon>
        </button>
      </el-tooltip>
      <div class="avatar-container">
        <el-dropdown @command="handleCommand" trigger="click">
          <button type="button" class="avatar-wrapper" aria-label="打开用户菜单" aria-haspopup="menu">
            <img :src="userStore.avatar" class="user-avatar" />
          </button>
          <template #dropdown>
            <el-dropdown-menu class="account-dropdown">
              <router-link to="/user/profile">
                <el-dropdown-item class="account-dropdown__item"><i class="el-icon"><User /></i>个人中心</el-dropdown-item>
              </router-link>
              <el-dropdown-item command="setLayout" v-if="settingsStore.showSettings">
                <i class="el-icon"><Operation /></i>布局设置
              </el-dropdown-item>
              <el-dropdown-item command="sourceCode"><i class="el-icon"><Link /></i>关于源码</el-dropdown-item>
              <el-dropdown-item v-if="isFrameless" divided command="quitApp" class="account-dropdown__item"><i class="el-icon"><SwitchButton /></i>退出应用</el-dropdown-item>
              <el-dropdown-item divided command="logout" class="account-dropdown__item account-dropdown__item--logout">
                <i class="el-icon"><CircleClose /></i>退出登录
              </el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </div>

    <window-controls />
  </div>
</template>

<script setup>
import { ElMessageBox } from 'element-plus'
import { ArrowUp, CircleClose, Link, Operation, SwitchButton, User } from '@element-plus/icons-vue'
import ModuleNav from './ModuleNav'
import WindowControls from './WindowControls'
import Screenfull from '@/components/Screenfull'
import HeaderSearch from '@/components/HeaderSearch'
import { appVersionLabel } from '@/utils/appVersion'
import logo from '@/assets/logo/ecat-logo.png'
import SiteName from '@/components/RuoYi/SiteName'
import useAppStore from '@/store/modules/app'
import useUserStore from '@/store/modules/user'
import useSettingsStore from '@/store/modules/settings'

const appStore = useAppStore()
const userStore = useUserStore()
const settingsStore = useSettingsStore()

const navLayout = computed(() => settingsStore.navLayout)
const isFrameless = typeof window !== 'undefined' && !!window.__ecatWindow
const title = import.meta.env.VITE_APP_TITLE

function handleCommand(command) {
  switch (command) {
    case "setLayout":
      setLayout();
      break;
    case "logout":
      logout();
      break;
    case "sourceCode":
      window.open('https://github.com/ecat-project/ecat-core', '_blank', 'noopener');
      break;
    case "quitApp":
      quitApp();
      break;
    default:
      break;
  }
}

function logout() {
  ElMessageBox.confirm('退出登录后将返回登录页面，尚未提交的内容可能丢失。', '确认退出登录', {
    confirmButtonText: '退出登录',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    userStore.logOut().then(() => {
      // 回到根路径，由路由守卫统一解析默认首页
      location.replace('/');
    })
  }).catch(() => { });
}

function quitApp() {
  ElMessageBox.confirm('退出应用后，系统将停止运行。之后可从桌面快捷方式或系统托盘重新打开。', '退出应用', {
    confirmButtonText: '退出应用',
    cancelButtonText: '继续使用',
    type: 'warning'
  }).then(() => window.__ecatWindow && window.__ecatWindow.quit()).catch(() => {})
}

const emits = defineEmits(['setLayout', 'collapse-header'])
function setLayout() {
  emits('setLayout');
}

function collapseHeader() {
  emits('collapse-header');
}
</script>

<style lang='scss' scoped>
.navbar {
  display: flex;
  align-items: center;
  gap: 12px;
  height: var(--navbar-h, 84px);
  padding: 0 16px;
  background: var(--nav-bg);
  border-bottom: 1px solid var(--nav-border, transparent);
  color: var(--nav-fg);
  --navbar-text: var(--nav-fg);

  // 无边框 Electron 窗口：顶栏充当标题栏，空白处可拖拽窗口（磁贴/按钮自身不拖拽）
  &.is-frameless {
    -webkit-app-region: drag;

    .navbar__brand,
    .right-menu {
      -webkit-app-region: no-drag;
    }
  }

  .navbar__brand {
    display: flex;
    align-items: center;
    gap: 10px;
    flex: none;
    color: inherit;
  }

  .navbar__logo {
    width: 42px;
    height: 42px;
    background: currentColor;
    -webkit-mask: var(--logo-url) center / contain no-repeat;
    mask: var(--logo-url) center / contain no-repeat;
  }

  .navbar__name {
    font-size: 18px;
    font-weight: 700;
    letter-spacing: 0.5px;
    line-height: 1.2;
  }

  .navbar__version {
    margin-top: 2px;
    font-size: 12px;
    color: var(--nav-dim);
  }

  .right-menu {
    display: flex;
    align-items: center;
    flex: none;
    height: 100%;
    margin-left: auto;
    gap: 10px;

    &:focus {
      outline: none;
    }

    .navbar__workspace {
      display: flex;
      align-items: center;
      height: 40px;
      padding: 0 5px;
      border: 1px solid var(--nav-control-border, rgba(255, 255, 255, 0.2));
      border-radius: 12px;
      background: var(--nav-control-bg, rgba(8, 48, 116, 0.12));
    }

    .navbar__tools {
      display: flex;
      align-items: center;
      gap: 3px;
      padding: 2px 3px;
      border: 1px solid var(--nav-control-border, rgba(255, 255, 255, 0.2));
      border-radius: 12px;
      background: var(--nav-control-bg, rgba(8, 48, 116, 0.12));
    }

    // 快捷工具共用一个轻量容器，和站点、账号形成清晰分组
    .right-menu-item {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 34px;
      height: 34px;
      padding: 0;
      border-radius: 9px;
      font-size: 18px;
      color: var(--nav-fg);
      cursor: pointer;
      transition: background 0.15s;

      &:hover {
        background: var(--nav-hover);
      }

      :deep(.svg-icon) {
        width: 18px;
        height: 18px;
        vertical-align: 0;
      }

      :deep(svg) { width: 19px; height: 19px; }
    }

    .navbar__fullscreen-mobile {
      border: 1px solid var(--nav-control-border, rgba(255, 255, 255, 0.2));
      background: var(--nav-control-bg, rgba(8, 48, 116, 0.12));
    }

    .navbar__collapse-button {
      border: 1px solid var(--nav-control-border, rgba(255, 255, 255, 0.2));
      background: var(--nav-control-bg, rgba(8, 48, 116, 0.12));
      font-family: inherit;

      &:focus-visible { outline: 2px solid currentColor; outline-offset: 2px; }
    }

    .avatar-container {
      margin-left: 0;

      .avatar-wrapper {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 42px;
        height: 42px;
        padding: 0;
        border: 0;
        border-radius: 12px;
        background: transparent;
        color: inherit;
        font: inherit;
        cursor: pointer;
        transition: background 0.15s ease, transform 0.15s ease;

        &:hover {
          background: var(--nav-hover);
          transform: translateY(-1px);
        }

        .user-avatar {
          width: 38px;
          height: 38px;
          border: 1.5px solid rgba(255, 255, 255, 0.75);
          border-radius: 12px;
          object-fit: cover;
        }
      }
    }
  }

  .account-dropdown__identity {
    display: flex;
    align-items: center;
    gap: 9px;
    min-height: 42px;
    padding: 5px 10px 11px;
    margin-bottom: 5px;
    border-bottom: 1px solid var(--el-border-color-lighter, #edf1f5);

    strong, small { display: block; }
    strong { color: var(--el-text-color-primary, #1f2937); font-size: 13px; }
    small { margin-top: 2px; color: var(--el-text-color-secondary, #8794a4); font-size: 10px; }
  }

  .account-dropdown__status {
    width: 7px;
    height: 7px;
    flex: none;
    border-radius: 50%;
    background: #25b67a;
    box-shadow: 0 0 0 3px rgba(37, 182, 122, 0.12);
  }

  :deep(.account-dropdown) {
    min-width: 204px;
    padding: 6px;
    border-radius: 12px;
    box-shadow: 0 12px 32px rgba(21, 42, 63, 0.16);

    .el-dropdown-menu__item {
      display: flex;
      align-items: center;
      gap: 10px;
      min-height: 35px;
      padding: 0 9px;
      border-radius: 7px;
      font-size: 12px;
    }

    .el-icon { width: 15px; height: 15px; color: var(--el-text-color-secondary, #7d8b9a); }
    .account-dropdown__item--logout { color: var(--el-color-danger, #e45656); }
    .account-dropdown__item--logout .el-icon { color: inherit; }
  }

  @media (max-width: 1500px) {
    .navbar__workspace :deep(.site-name-text) { max-width: 100px; }
  }

  @media (max-width: 1150px) {
    .navbar__workspace { display: none !important; }
  }

  @media (pointer: coarse) {
    .right-menu .right-menu-item {
      width: 44px;
      height: 44px;
    }
  }
}
</style>
