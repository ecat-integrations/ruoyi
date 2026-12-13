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
        <site-name id="site-name" />

        <header-search id="header-search" class="right-menu-item" />

        <el-tooltip content="源码地址" effect="dark" placement="bottom">
          <ruo-yi-git id="ruoyi-git" class="right-menu-item hover-effect" />
        </el-tooltip>

        <screenfull id="screenfull" class="right-menu-item hover-effect" />
      </template>
      <div class="avatar-container">
        <el-dropdown @command="handleCommand" trigger="click">
          <div class="avatar-wrapper">
            <img :src="userStore.avatar" class="user-avatar" />
          </div>
          <template #dropdown>
            <el-dropdown-menu>
              <router-link to="/user/profile">
                <el-dropdown-item>个人中心</el-dropdown-item>
              </router-link>
              <el-dropdown-item command="setLayout" v-if="settingsStore.showSettings">
                <span>布局设置</span>
              </el-dropdown-item>
              <el-dropdown-item divided command="logout">
                <span>退出登录</span>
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
import ModuleNav from './ModuleNav'
import WindowControls from './WindowControls'
import Screenfull from '@/components/Screenfull'
import HeaderSearch from '@/components/HeaderSearch'
import { appVersionLabel } from '@/utils/appVersion'
import logo from '@/assets/logo/ecat-logo.png'
import RuoYiGit from '@/components/RuoYi/Git'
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
    default:
      break;
  }
}

function logout() {
  ElMessageBox.confirm('确定注销并退出系统吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    userStore.logOut().then(() => {
      // 回到根路径，由路由守卫统一解析默认首页
      location.href = '/';
    })
  }).catch(() => { });
}

const emits = defineEmits(['setLayout'])
function setLayout() {
  emits('setLayout');
}
</script>

<style lang='scss' scoped>
.navbar {
  display: flex;
  align-items: center;
  gap: 14px;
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
    gap: 4px;

    &:focus {
      outline: none;
    }

    // 搜索 / 源码 / 全屏统一成同尺寸的圆角图标按钮
    .right-menu-item {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 38px;
      height: 38px;
      padding: 0;
      border-radius: 11px;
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
    }

    .avatar-container {
      margin-left: 4px;

      .avatar-wrapper {
        display: flex;
        align-items: center;
        height: 42px;
        padding: 0 2px;
        border-radius: 13px;
        cursor: pointer;
        transition: background 0.15s;

        &:hover {
          background: var(--nav-hover);
        }

        .user-avatar {
          width: 42px;
          height: 42px;
          border-radius: 13px;
        }
      }
    }
  }
}
</style>
