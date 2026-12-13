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
      <span class="comp-style">
        <el-radio-group v-model="settingsStore.navLayout" size="small">
          <el-radio-button value="top">顶部磁贴</el-radio-button>
          <el-radio-button value="side">侧栏菜单</el-radio-button>
        </el-radio-group>
      </span>
    </div>

    <div class="drawer-item">
      <span>图标风格</span>
      <span class="comp-style">
        <el-radio-group v-model="settingsStore.iconStyle" size="small">
          <el-radio-button value="colorful">彩色立体</el-radio-button>
          <el-radio-button value="glass">玻璃平面</el-radio-button>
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
  color: var(--el-text-color-regular, rgba(0, 0, 0, 0.65));
  padding: 12px 0;
  font-size: 14px;

  .comp-style {
    float: right;
    margin: -3px 8px 0px 0px;
  }
}
</style>
