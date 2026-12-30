# Dayflow · My Lists

一个用 Fict 0.40.0、Fict Kit 0.2.0 和 Fict 版 shadcn CLI 0.6.0 构建的双语待办示例。首次访问默认显示英文，可在侧栏底部切换为简体中文。界面适配桌面和手机，插画、字体和图标都随应用提供。

[在线体验 Dayflow](https://fictjs.github.io/todos-example/) · [查看构建与部署](https://github.com/fictjs/todos-example/actions/workflows/pages.yml)

在线示例把任务保存在当前浏览器，本地开发和在线站点的数据各自独立。

![Dayflow 桌面预览](docs/desktop.png)

[手机预览](docs/mobile.png) · [桌面日期与时间](docs/schedule.png) · [手机日期与时间](docs/mobile-schedule.png)

## 启动

需要 Node.js 22.18 或更新版本和 pnpm 10。进入本目录后运行以下命令。

```sh
pnpm install --frozen-lockfile
pnpm dev --host 127.0.0.1 --port 5188
```

打开 [Dayflow](http://127.0.0.1:5188/)。首次打开时，应用会根据本地日期创建示例任务。下文使用简体中文界面中的按钮名称。

- 输入标题按 Enter 快速添加。输入框为空时，点「添加」可以填写备注、清单和时间。
- 点任务标题编辑，点星形标为重要。每行末尾的菜单可以复制、移动或删除任务。删除后可在底部提示中撤销。
- 点封面上的日期直接跳转，点左右箭头按天切换。「最近七天」包含今天。用 ⌘ K 或 Ctrl K 跨清单搜索标题和备注。
- 点快速添加栏的日历，选日期后可继续选小时和分钟，点「确定」收起面板。编辑任务时可分别更改日期和时间，点「保存修改」生效。
- 日历从周一开始。键盘进入日期网格后，左右键换日，上下键换周，Home 和 End 跳到本周首尾，Page Up 和 Page Down 切换月份，加 Shift 切换年份。Enter 选中，Esc 逐层关闭。
- 点「我的清单」旁的加号创建清单。在清单页面点铅笔可编辑或删除，删除清单会将任务移到未分类。
- 点封面右上角切换配色，点侧栏底部修改昵称。手机上用左上角按钮打开侧栏。

## 语言与翻译

应用使用 [@fictjs/i18n](https://www.npmjs.com/package/@fictjs/i18n)。即使浏览器语言为中文，新用户也会先看到英文。在侧栏底部的 Language 菜单切换 English 或简体中文，手机上先点左上角的菜单按钮。选择单独保存在 `dayflow.language`。如果浏览器禁用本地存储，切换仅在当前页面有效。

- `locales/en/common.json` 是界面文案源文件，`locales/zh-CN/common.json` 提供简体中文翻译。日期、无障碍标签、提示和数量文案随界面一起切换。
- 两种语言的 `examples.json` 提供初始示例。切换时只翻译仍保留原始示例值的清单名称、任务标题和备注。自建内容和昵称保持原样。
- `fict-i18n.config.ts` 配置英文回退及翻译校验。`pnpm i18n` 使用 `@fictjs/i18n-tools` 检查缺失或多余的键和不兼容的参数，生成词典及类型到 `src/i18n.generated/`。生成文件无需提交。启动开发服务器、构建、类型检查和单元测试会自动编译词典，开发期间修改文案后再运行一次 `pnpm i18n`。
- `src/lib/i18n.ts` 在应用挂载时加载两种语言的词典。切换语言无需刷新页面或请求翻译文件。

## 实现

Kit 官方脚手架使用 Node 适配器和 Playwright。组件通过 `@fictjs/shadcn` 的内置 registry 生成，沿用 Kit 的 `~` 路径别名。复现初始脚手架时，在新的父目录中运行 `pnpm dlx @fictjs/create-fict@0.2.0 todo --yes --adapter node --playwright`。本项目已经初始化好，扩展组件可以直接运行 `pnpm ui add <组件名>`。

| 位置 | 用途 |
| --- | --- |
| `src/routes/index.tsx` | Kit 页面、键盘快捷键和响应式导航 |
| `src/lib/planner.ts` | Fict 信号、派生视图、任务操作和撤销 |
| `src/lib/tasks.ts` 与 `storage.ts` | 本地日历、筛选排序、示例数据和存储校验 |
| `src/components/ui/` | 项目内的 Fict 版 shadcn 组件源码 |
| `src/components/pickers.tsx` | 日历、时分选择、清单选择和移动端抽屉 |
| `src/components/` | 快速输入、任务列表、编辑弹窗、侧栏和封面 |
| `src/styles/` 与 `public/lake.svg` | 主题、布局、响应式样式和四种风景配色 |

### Fict 版 shadcn 组件

`fictcn.lock.json` 记录了 33 个 UI 组件和 `is-mobile` 工具。组件来自 CLI 0.6.0 的内置注册表。该版本提供 Calendar 和 Select，应用在此基础上组合出日期和时间选择器。

| 场景 | 组件 |
| --- | --- |
| 日期跳转和日程选择 | Calendar、Popover、Drawer、ButtonGroup、Select、Separator |
| 导航和用户信息 | Sidebar、Sheet、ScrollArea、Avatar、Kbd、Tooltip |
| 任务输入和编辑 | Form、Field、Label、InputGroup、Input、Textarea、Button、Toggle、RadioGroup |
| 封面、进度和任务列表 | Card、Progress、Item、Badge、Checkbox、Collapsible、DropdownMenu、Empty |
| 弹窗、存储提示和撤销 | Dialog、AlertDialog、Alert、Toast |

日期按本地日历保存，避免 UTC 转换导致日期偏移。时间用两个 Select 选择，范围为 00:00 至 23:59，精确到分钟。只选小时会默认整点，只选分钟会默认 00 时。可以只清除日期或只清除时间。窄屏或低高度窗口会将日历放到底部抽屉里。

用 `pnpm ui doctor` 检查项目配置，`pnpm ui diff` 查看组件定制。Calendar 增加了日期读音、周行语义和键盘导航。Select 在展开时挂载菜单，避免被外层弹窗隐藏。Popover、Tooltip 补充了 Portal 导出，Popover 还调整了标题层级。Dialog 和 Toast 的关闭标签跟随界面语言，Sheet 为遮罩提供了样式标记。升级组件时请保留这些改动。

页面以 `ssr: false` 在浏览器运行。任务和工作区设置写入当前站点的 `localStorage`，键为 `dayflow.workspace.v1`。同源标签页会接收保存事件，多个标签页同时修改时以最后一次写入为准。换浏览器、切换域名或端口会使用不同的数据。清除站点数据会丢失本地任务，没有账号或云端备份。存储不可用或已有数据无法解析时，页面显示提示，保留原记录，改动只在本页有效。

## 验证

```sh
pnpm ui doctor
pnpm typecheck
pnpm lint
pnpm test
pnpm exec playwright install chromium
pnpm test:e2e
```

生产构建和跨浏览器测试可使用以下命令。测试会自行启动独立服务。

```sh
pnpm build
pnpm exec playwright install chromium firefox webkit
TEST_PRODUCTION=1 pnpm test:e2e --browser=all
```

构建后可运行 `HOST=127.0.0.1 PORT=3000 node dist/index.js` 启动生产服务。

## GitHub Pages

`pnpm build:pages` 通过 Fict Kit 的 Vite 插件构建静态站点，输出到 `dist/pages/`。`src/entry-pages.ts` 直接挂载同一个首页组件，所有资源都使用相对路径。这个版本只需要静态文件。若将来增加服务端数据加载或更多路由，请同时检查这个入口。

```sh
pnpm build:pages
pnpm exec playwright install chromium
pnpm test:pages
pnpm preview:pages --host 127.0.0.1 --port 4173
```

打开 [本地 Pages 预览](http://127.0.0.1:4173/todos-example/) 查看与线上一致的项目子路径。

[GitHub Actions 工作流](.github/workflows/pages.yml) 会在提交到 `main` 或向它发起拉取请求时检查组件、类型、代码规范并运行单元测试，随后构建并运行 Chromium 端到端测试。只有 `main` 的构建通过后才会部署到 `github-pages` 环境。也可以在 Actions 中选择 `main` 手动运行工作流。
