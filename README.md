# ruoyi

ECAT-WEB 管理后台库件（基于 RuoYi 3.8.9）
当前版本: 4.1.0

## 仓库形态：单一库件

本仓自 4.1.0 起不再是多模块聚合工程：原 ruoyi-admin / ruoyi-common / ruoyi-system /
ruoyi-framework / ruoyi-quartz / ruoyi-generator + ecat-adapter-ruoyi 七个嵌套模块已合并为
**一个 Maven 工程、一个库 jar** `com.ecat:ruoyi`（packaging=jar，不带 spring-boot repackage，
启动类 `RuoYiApplication` 只是普通类）。包名一律未改，全部源码在仓根 `src/main/java` 一棵树；
前端工程 `ruoyi-ui-v3` 仍是独立 Node 工程，其 dist 由 Maven 构建期拷入库 jar 的 `static/`。

为什么合并：云端构建按 Maven 模块逐个落库、公仓按 `{artifactId}-{version}.jar` 单件寻址，
嵌套模块形态下 7 份版本要人工锁步发车；单库后版本只有一个，消费方依赖声明也从多行收成一行。

## 消费方式

本仓是**纯库**，不自建可执行 fat jar。两类消费方：

- 集成仓（env-* 等）：以 `provided` 引用——编译期可见，运行期类来自 RuoYi 运行载荷，不打进自身产物。

  ```xml
  <dependency>
    <groupId>com.ecat</groupId>
    <artifactId>ruoyi</artifactId>
    <version>4.1.0</version>
    <scope>provided</scope>
  </dependency>
  ```

- 设备面：桥接仓 **ecat-core-ruoyi** 构建期把 `com.ecat:ruoyi` 及其依赖闭包拉进载荷分发，
  运行期解压加载并反射拉起 `RuoYiApplication`。桥接仓按约定不得在本仓 jar 之外再经
  `<dependency>` 引入 ruoyi 类（类分裂红线）。

ECAT 与 ruoyi 之间的桥接组件（`com.ecat.adapter.ruoyi.*`，随本 jar 发布）说明见 `docs/ecat-adapter-ruoyi.md`。

## 版本说明

- 4.1.0 = 合并后首个版本，此后本仓只发 `com.ecat:ruoyi` 一个坐标。
- 旧坐标 `ruoyi-admin` / `ruoyi-common` / `ruoyi-system` / `ruoyi-framework` /
  `ruoyi-quartz` / `ruoyi-generator`（`com.ecat` 组）与 `com.ecat.adapter:ecat-adapter-ruoyi`
  **停在 4.0.0 不再发版**：公仓既有件保留给历史消费者，新代码一律引用 `com.ecat:ruoyi`。

## 协议声明
1. 核心依赖：本插件基于 **ECAT Core**（Apache License 2.0）开发，Core 项目地址：https://github.com/ecat-project/ecat-core。
2. 插件自身：本插件的源代码采用 [MIT License] 授权（基于 RuoYi 框架）。
3. 合规说明：使用本插件需遵守 ECAT Core 的 Apache 2.0 协议规则，若复用 ECAT Core 代码片段，需保留原版权声明。

### 许可证获取
- ECAT Core 完整许可证：https://github.com/ecat-project/ecat-core/blob/main/LICENSE
- 本插件许可证：./LICENSE

## 前端加密令牌登录（V1）

用于外链/嵌入场景：通过 URL 携带混淆后的账号密码，打开登录页后自动登录（绕过验证码；后端仍按账号密码鉴权）。

实现位置：`ruoyi-ui-v3/src/utils/loginToken.js`  
配置（Vite）：`ruoyi-ui-v3/.env.development` / `.env.staging` / `.env.production` 中的 `VITE_LOGIN_*`

### V1 长度与协议约定

- **账号、密码必须各为 12 位**（定长协议，与历史 `login_jiami` 一致）
- 不满足 12 位的账号/密码无法生成或解析 V1 token（变长协议暂未实现）

### 如何生成 token

在前端工程中调用：

```js
import { buildLoginToken } from '@/utils/loginToken'

// account / password 须各 12 位；offset 可选，默认 3（取值 1–9）
const token = buildLoginToken('Admin1234567', '012345678912', 3)
// 示例：M0Q6Z3ZwTmw1cXM6SnY8PGduVTU2Snc4VDc
```

或在 `ruoyi-ui-v3` 目录执行自检脚本（会打印示例 token）：

```bash
cd ruoyi-ui-v3
node scripts/verify-login-token.mjs
```

### 如何使用

项目为 Hash 路由，访问：

```text
/#/login?token=<加密令牌>
/#/login?token=<加密令牌>&redirect=/index
```

兼容旧入口：`/#/login_jiami?token=...`（会跳转到 `/login`）。

需满足：`VITE_LOGIN_TOKEN_ENABLED=true`，且 `VITE_LOGIN_MODE` 为 `hybrid` 或 `auto_token`。  
修改生产环境 `.env.production` 后需重新执行 `npm run build:prod`（或等价构建）使配置生效。

