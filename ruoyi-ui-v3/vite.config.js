import { defineConfig, loadEnv } from 'vite'
import fs from 'fs'
import path from 'path'
import createVitePlugins from './vite/plugins'

const baseUrl = 'http://localhost:8080' // 后端接口

/**
 * 解析界面头部展示的版本号，优先级：
 *   1. 环境变量 VITE_APP_VERSION（正式包由 release-pack 通过 .env.production.local 注入 BASELINE_ID）
 *   2. 核心版本 ecat.core.version（手动构建/本地开发兜底）
 *   3. package.json 的 version（最后兜底）
 */
function resolveAppVersion(env) {
  const fromEnv = env.VITE_APP_VERSION && env.VITE_APP_VERSION.trim()
  if (fromEnv) return fromEnv
  try {
    const pom = fs.readFileSync(path.resolve(__dirname, '../pom.xml'), 'utf-8')
    const matched = pom.match(/<ecat\.core\.version>\s*([^<\s]+)\s*<\/ecat\.core\.version>/)
    if (matched && matched[1]) return matched[1]
  } catch (e) {
    // 仅前端目录打包（未包含后端源码）时读不到 pom，忽略即可
  }
  try {
    const pkg = JSON.parse(fs.readFileSync(path.resolve(__dirname, 'package.json'), 'utf-8'))
    if (pkg.version) return pkg.version
  } catch (e) {
    // 忽略解析失败
  }
  return ''
}

/**
 * 登录预填凭据：优先取打包进程的环境变量，其次取 .env.*。
 */
function resolveLoginPrefill(env) {
  const envUsername =
    process.env.ECAT_USERNAME ||
    process.env.ECAT_LOGIN_DEFAULT_USERNAME ||
    process.env.VITE_LOGIN_DEFAULT_USERNAME ||
    ''
  const envPassword =
    process.env.ECAT_PASSWORD ||
    process.env.ECAT_LOGIN_DEFAULT_PASSWORD ||
    process.env.VITE_LOGIN_DEFAULT_PASSWORD ||
    ''
  const username = envUsername || env.VITE_LOGIN_DEFAULT_USERNAME || ''
  const password = envPassword || env.VITE_LOGIN_DEFAULT_PASSWORD || ''
  let prefill = process.env.ECAT_LOGIN_PREFILL ?? process.env.VITE_LOGIN_PREFILL
  if (prefill === undefined) {
    // 构建环境变量提供凭据时默认开启预填；否则沿用 .env.* 的开关
    prefill = (envUsername || envPassword) ? 'true' : env.VITE_LOGIN_PREFILL
  }
  return {
    username,
    password,
    prefill: String(prefill === undefined ? 'false' : prefill)
  }
}

// https://vitejs.dev/config/
export default defineConfig(({ mode, command }) => {
  const env = loadEnv(mode, process.cwd())
  const { VITE_APP_ENV } = env
  const appVersion = resolveAppVersion(env)
  const loginPrefill = resolveLoginPrefill(env)
  return {
    // 注入到前端的版本号与登录预填值（见 src/utils/appVersion.js、loginToken.js）
    define: {
      __ECAT_APP_VERSION__: JSON.stringify(appVersion),
      __ECAT_LOGIN_DEFAULT_USERNAME__: JSON.stringify(loginPrefill.username),
      __ECAT_LOGIN_DEFAULT_PASSWORD__: JSON.stringify(loginPrefill.password),
      __ECAT_LOGIN_PREFILL__: JSON.stringify(loginPrefill.prefill)
    },
    // 部署生产环境和开发环境下的URL。
    // 默认情况下，vite 会假设你的应用是被部署在一个域名的根路径上
    // 例如 https://www.ruoyi.vip/。如果应用被部署在一个子路径上，你就需要用这个选项指定这个子路径。例如，如果你的应用被部署在 https://www.ruoyi.vip/admin/，则设置 baseUrl 为 /admin/。
    base: VITE_APP_ENV === 'production' ? '/' : '/',
    plugins: createVitePlugins(env, command === 'build'),
    resolve: {
      // https://cn.vitejs.dev/config/#resolve-alias
      alias: {
        // 设置路径
        '~': path.resolve(__dirname, './'),
        // 设置别名
        '@': path.resolve(__dirname, './src')
      },
      // https://cn.vitejs.dev/config/#resolve-extensions
      extensions: ['.mjs', '.js', '.ts', '.jsx', '.tsx', '.json', '.vue']
    },
    // 打包配置
    build: {
      // https://vite.dev/config/build-options.html
      sourcemap: command === 'build' ? false : 'inline',
      outDir: 'dist',
      assetsDir: 'assets',
      chunkSizeWarningLimit: 2000,
      rollupOptions: {
        output: {
          chunkFileNames: 'static/js/[name]-[hash].js',
          entryFileNames: 'static/js/[name]-[hash].js',
          assetFileNames: 'static/[ext]/[name]-[hash].[ext]'
        }
      }
    },
    // vite 相关配置
    server: {
      port: 80,
      host: true,
      open: true,
      proxy: {
        // https://cn.vitejs.dev/config/#server-proxy
        '/dev-api': {
          target: baseUrl,
          changeOrigin: true,
          rewrite: (p) => p.replace(/^\/dev-api/, '')
        },
         // springdoc proxy
         '^/v3/api-docs/(.*)': {
          target: baseUrl,
          changeOrigin: true,
        }
      }
    },
    //fix:error:stdin>:7356:1: warning: "@charset" must be the first rule in the file
    css: {
      postcss: {
        plugins: [
          {
            postcssPlugin: 'internal:charset-removal',
            AtRule: {
              charset: (atRule) => {
                if (atRule.name === 'charset') {
                  atRule.remove();
                }
              }
            }
          }
        ]
      }
    }
  }
})
