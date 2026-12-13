export default {
  /**
   * 网页标题
   */
  title: import.meta.env.VITE_APP_TITLE,
  /**
   * 导航主题，对应 variables.module.scss 里的 [data-nav-theme] token
   * 可选：blue 政务蓝 / green 生态绿 / graphite 石墨深 / light 浅色
   */
  navTheme: 'blue',
  /**
   * 主菜单图标风格：colorful 彩色立体 / glass 玻璃平面
   */
  iconStyle: 'colorful',
  /**
   * 导航布局：top 顶部磁贴 / side 侧栏菜单
   */
  navLayout: 'top',
  /**
   * 是否系统布局配置
   */
  showSettings: true,

  /**
   * 是否显示标签栏
   */
  tagsView: false,

  /**
   * 是否固定头部
   */
  fixedHeader: true,

  /**
   * 是否显示动态标题
   */
  dynamicTitle: false,

  /**
   * @type {string | array} 'production' | ['production', 'development']
   * @description Need show err logs component.
   * The default is only used in the production env
   * If you want to also show err logs component in dev, you can pass ['production', 'development']
   */
  errorLog: 'production'
}
