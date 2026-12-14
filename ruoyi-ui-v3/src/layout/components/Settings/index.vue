<template>
  <el-drawer v-model="showSettings" :withHeader="false" direction="rtl" size="300px">
    <div class="setting-drawer-title">
      <h3 class="drawer-title">主题风格</h3>
    </div>
    <div class="theme-list">
      <button
        v-for="item in navThemes"
        :key="item.value"
        type="button"
        class="theme-item"
        :class="{ 'is-active': settingsStore.navTheme === item.value }"
        @click="settingsStore.navTheme = item.value"
      >
        <span class="theme-item__color" :style="{ background: item.color }"></span>
        <span>{{ item.label }}</span>
      </button>
    </div>

    <div class="drawer-item">
      <span>导航布局</span>
      <span class="comp-style comp-style--segmented">
        <el-radio-group v-model="settingsStore.navLayout" size="small" class="setting-segmented">
          <el-radio-button value="top">顶部磁贴</el-radio-button>
          <el-radio-button value="side">侧栏菜单</el-radio-button>
        </el-radio-group>
      </span>
    </div>

    <div class="drawer-item">
      <span>图标风格</span>
      <span class="comp-style comp-style--segmented">
        <el-radio-group v-model="settingsStore.iconStyle" size="small" class="setting-segmented">
          <el-radio-button value="colorful">
            <span class="icon-style-choice">
              <span class="icon-style-preview icon-style-preview--colorful" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none"><path d="m3.5 10 8.5-6 8.5 6v10H3.5z" fill="rgba(255,255,255,.18)" stroke="white" stroke-width="1.5" stroke-linejoin="round"/><path d="M9 20v-6h6v6M17 12h1" stroke="white" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="18" cy="7" r="2.2" fill="#ffd36e"/></svg>
              </span>
              彩色图标
            </span>
          </el-radio-button>
          <el-radio-button value="glass">
            <span class="icon-style-choice">
              <span class="icon-style-preview icon-style-preview--glass" aria-hidden="true">
                <svg viewBox="1 1 22 22" fill="none"><path d="m3.5 10 8.5-6 8.5 6v10H3.5zM9 20v-6h6v6M17 12h1" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"/></svg>
              </span>
              透明玻璃
            </span>
          </el-radio-button>
        </el-radio-group>
      </span>
    </div>

    <div class="drawer-item">
      <span>主题颜色</span>
      <span class="comp-style">
        <el-color-picker v-model="theme" :predefine="predefineColors" @change="themeChange"/>
      </span>
    </div>
    <el-divider />

    <h3 class="drawer-title">系统布局配置</h3>

    <div class="drawer-item">
      <span>标签常驻</span>
      <span class="comp-style">
        <el-switch v-model="settingsStore.tagsView" class="drawer-switch" />
      </span>
    </div>

    <div class="drawer-item">
      <span>固定顶栏</span>
      <span class="comp-style">
        <el-switch v-model="settingsStore.fixedHeader" class="drawer-switch" />
      </span>
    </div>

    <div class="drawer-item">
      <span>动态标题</span>
      <span class="comp-style">
        <el-switch v-model="settingsStore.dynamicTitle" class="drawer-switch" />
      </span>
    </div>

    <el-divider />

    <el-button type="primary" plain icon="DocumentAdd" @click="saveSetting">保存配置</el-button>
    <el-button plain icon="Refresh" @click="resetSetting">重置配置</el-button>
  </el-drawer>

</template>

<script setup>
import useSettingsStore from '@/store/modules/settings'
import { handleThemeStyle } from '@/utils/theme'

const { proxy } = getCurrentInstance();
const settingsStore = useSettingsStore()
const showSettings = ref(false);
const theme = ref(settingsStore.theme);
const storeSettings = computed(() => settingsStore);
const predefineColors = ref(["#409EFF", "#ff4500", "#ff8c00", "#ffd700", "#90ee90", "#00ced1", "#1e90ff", "#c71585"]);

const navThemes = [
  { value: 'blue', label: '政务蓝', color: 'linear-gradient(180deg, #4a95ff 0%, #1c68e0 100%)' },
  { value: 'green', label: '生态绿', color: 'linear-gradient(180deg, #2ec08a 0%, #0c865b 100%)' },
  { value: 'graphite', label: '石墨深', color: 'linear-gradient(180deg, #364152 0%, #1b222d 100%)' },
  { value: 'light', label: '浅色', color: '#ffffff' }
]

function themeChange(val) {
  settingsStore.theme = val;
  handleThemeStyle(val);
}

function saveSetting() {
  proxy.$modal.loading("正在保存到本地，请稍候...");
  let layoutSetting = {
    "navTheme": storeSettings.value.navTheme,
    "iconStyle": storeSettings.value.iconStyle,
    "navLayout": storeSettings.value.navLayout,
    "tagsView": storeSettings.value.tagsView,
    "fixedHeader": storeSettings.value.fixedHeader,
    "dynamicTitle": storeSettings.value.dynamicTitle,
    "theme": storeSettings.value.theme
  };
  localStorage.setItem("layout-setting", JSON.stringify(layoutSetting));
  setTimeout(proxy.$modal.closeLoading(), 1000)
}

function resetSetting() {
  proxy.$modal.loading("正在清除设置缓存并刷新，请稍候...");
  localStorage.removeItem("layout-setting")
  setTimeout("window.location.reload()", 1000)
}

function openSetting() {
  showSettings.value = true;
}

defineExpose({
  openSetting,
})
</script>

<style lang='scss' scoped>
.icon-style-choice {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  white-space: nowrap;
}

.icon-style-preview {
  display: inline-grid;
  width: 20px;
  height: 20px;
  flex: none;
  place-items: center;
  overflow: hidden;
  border-radius: 6px;

  svg { width: 100%; height: 100%; }
}

.icon-style-preview--colorful {
  background: linear-gradient(145deg, #55c9aa 0%, #167c91 100%);
  box-shadow: 0 1px 3px rgba(18, 93, 92, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.35);
}

.icon-style-preview--glass {
  border: 1px solid rgba(255, 255, 255, 0.95);
  background: rgba(227, 245, 241, 0.72);
  color: #16877b;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.95), 0 1px 3px rgba(28, 83, 82, 0.15);
  -webkit-backdrop-filter: blur(6px) saturate(1.3);
  backdrop-filter: blur(6px) saturate(1.3);
}

.setting-drawer-title {
  margin-bottom: 12px;
  color: var(--el-text-color-primary, rgba(0, 0, 0, 0.85));
  line-height: 22px;
  font-weight: bold;

  .drawer-title {
    font-size: 14px;
  }
}

.theme-list {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
  margin-bottom: 16px;
}

.theme-item {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 38px;
  padding: 0 10px;
  border: 1px solid var(--el-border-color-light, #e2e8f0);
  border-radius: 9px;
  background: transparent;
  color: var(--el-text-color-regular, rgba(0, 0, 0, 0.65));
  font-size: 13px;
  font-family: inherit;
  cursor: pointer;

  &.is-active {
    border-color: var(--el-color-primary, #409eff);
    color: var(--el-color-primary, #409eff);
    box-shadow: 0 0 0 1px var(--el-color-primary, #409eff) inset;
  }
}

.theme-item__color {
  flex: none;
  width: 18px;
  height: 18px;
  border-radius: 6px;
  border: 1px solid rgba(0, 0, 0, 0.12);
}

.drawer-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: var(--el-text-color-regular, rgba(0, 0, 0, 0.65));
  padding: 12px 0;
  font-size: 14px;

  .comp-style {
    margin: 0 8px 0 10px;
  }

  .comp-style--segmented {
    width: 180px;
    flex: none;
  }

  :deep(.setting-segmented) {
    display: flex;
    width: 100%;
  }

  :deep(.setting-segmented .el-radio-button) {
    flex: 1;
  }

  :deep(.setting-segmented .el-radio-button__inner) {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    min-height: 32px;
    padding: 4px 5px;
    font-size: 12px;
  }
}
</style>
