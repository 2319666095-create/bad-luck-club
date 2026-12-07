# Moss 完成交接

**状态：COMPLETED。** 用户于 2026-12-07（Asia/Shanghai）确认 Moss 任务完成。开发分支为 `development/moss-w12d`，正式玩法使用仓库根目录的 `index.html` → `/bad-luck-club/src/main.js`。验收和提交记录见 [DEVELOPMENT_STATUS.md](../../DEVELOPMENT_STATUS.md#mosss-burrow--completed)。

- **正式流程**：拾取并安装齿轮、绳子、木楔，双鸟协作修升降机；听完 Moss 的维修对白，上阁楼用配重或雨云解开天秤；听完后续对白，返回一楼，从解锁的地窖盖一起下楼。
- **地下室**：使用获批完整背景和碰撞、遮挡配置。左侧梯脚是双鸟进出的位置。首次到达和离开有 Moss 对白，读完全部三份文件会改变首次离场对白的开头。文件可按任意顺序阅读，也可全跳过。档案肖像直接复用场景原图，安装后的绳圈放在升降机木地板上。
- **存档**：沿用正常 v1 存档。旧地下室检查点若落在新布局的障碍里，会回到梯脚。对白完成后才记为已看或已读。三份调查的状态不影响主线、Boss 或结局。
- **验收入口**：开发分支的 **Developer Test → Moss · Full Route Test** 从一楼开始，Peb 带雨云；**Basement Secret · Story Test** 直达地下室剧情。两者都不会写正常或开发存档。线上 Pages 已确认发布 Basement Secret 剧情（`bc9d6a3`）；后续验收入口和视觉更新没有随本次文档提交发布。

停在此处，等待用户下一条开发指令。

## 历史交接记录

下方保留 W1.2D.3 和 W1.2D.6 的交接、审计和发布记录。其操作顺序与待验收事项适用于当时的版本。

# Bad Luck Club — W1.2D.3 接手指南
日期：2026-12-06（Asia/Shanghai）
适用：切换到同一 GitHub 仓库另一位创作者的 ChatGPT / GitHub 账号。**不需要新建仓库或重新上传已提交美术。**

## 1. 唯一的开发来源
- 仓库：https://github.com/2319666095-create/bad-luck-club
- 继续开发分支：`development/moss-w12d`（先读取最新 HEAD 和本目录）
- W1.2D.3 运行时代码检查点：`217cd75189afd51448dcc0d6daf079d7f5fae6db`
- W1.2D 原静态机制恢复点：`f5ea741870b26fffc66e1880420beb93aba52b9d`
- E8 冻结里程碑：`checkpoint/eastern-woods-complete-milestone` → `ca846af030551a6296c959007547699b8ae50786`
- Pages 发布分支：`recovery/pages-e3.3.2c` → `5b4200ea2a4950b020bd3b191d12aed7694843be`
- 最终 Pages 运行 47543629785 成功；初次发布运行 47543318388 曾遇 GitHub 500，重试成功，随后修复旧 terrain import 缓存并重新成功部署。

## 2. 直接下载完整仓库及素材
- 最新开发 ZIP：https://github.com/2319666095-create/bad-luck-club/archive/refs/heads/development/moss-w12d.zip
- 锁定 W1.2D.3 运行时源码与素材 ZIP：https://github.com/2319666095-create/bad-luck-club/archive/217cd75189afd51448dcc0d6daf079d7f5fae6db.zip
- 锁定发布目录 ZIP：https://github.com/2319666095-create/bad-luck-club/archive/5b4200ea2a4950b020bd3b191d12aed7694843be.zip
- E8 冻结 ZIP：https://github.com/2319666095-create/bad-luck-club/archive/ca846af030551a6296c959007547699b8ae50786.zip
完整开发快照包含约 522 MB 未压缩 Git blob 数据、1,073 个文件（其中 613 个图像/SVG、94 个 assets/ 下文件和 19 个测试），包括 `src/`、`assets/`、`levels/`、`fonts/`、`tests/`、文档与 `legacy-source/`。所有所需运行时素材均在该 GitHub 分支；本交接压缩包本身是轻量文档包，不是二进制源码包。
保留完整历史应 clone，而非以 ZIP 覆盖朋友已有工作区：
```sh
git clone --branch development/moss-w12d https://github.com/2319666095-create/bad-luck-club.git
cd bad-luck-club
git status
git log -1 --format="%H %s"
git remote -v
```
如果已存在 checkout，先检查 clean/dirty 状态、fetch，再选择已确认的分支；不要 reset、force push 或覆盖其他人的改动。账号应通过正常 GitHub connector/OAuth 配置，不转交 token、密码、cookie、个人存档。

## 3. 当前可玩的正确入口
- W1.2D.3 测试：https://2319666095-create.github.io/bad-luck-club/preview/w12d/
- E8 正常基线：https://2319666095-create.github.io/bad-luck-club/?v=e8
- 测试页直接选 **Moss ground floor** 查看新静态底图，选 **Moss exterior · replay first encounter** 从原始故事开始。二者在此发布预览使用临时内存测试存档，不覆盖正常存档。
- 旧 W1.2D A/B/C/D 与背景比较仍是原有开发预览；不是正式场景增量。不要将它们视为视觉通过。
- P1 WASD + E；P2 方向键 + Enter。Render sources (developer) → Collision / portal bounds 查看真实碰撞。

## 4. 项目当前进度
### 已完成并冻结
E8 Eastern Woods 全量回归里程碑；保留 Nib/Hazel/Drizzle 等已有系统、战斗、卡牌、雨云与任务逻辑。历史详见 DEVELOPMENT_STATUS.md（含 Phase 4A、E2–E8、Bramble Puddle 等完整记录）。
### Moss W1.2D（旧）
W1.2C approved assets 已提交。W1.2D 完成四个静态天平预览：A 空、B 左重、C 右重、D 2+6 与 3+5 平衡及 released linkage；无功能解谜。视觉验收失败；W1.2D.1 审计/三个旧布局图另附，所有旧背景候选不得强制接入。
### 当前 W1.2D.3 Ground Floor
已经以获批静态背景替换原 `moss-ground` 渲染；不新建额外候选场景。源文件 `assets/environments/moss_ground_floor_background.png`，Git blob `ac1c1c0695703be5473e53129e95204e62e17285`，2,466,462 bytes。二进制原件未重新生成或修改。固定家具、门和升降机框架已 baked，旧 Tiled/程序化家具和重复入口不再绘制（仅在 Ground Floor）。保留既有 motor atlas frame、维修状态硬件和两件室内工具。原户外 wrench 保持不变。
- 真实浏览器最新部署已经看到完整获批背景、马达、两个维修物、角色和出口；无控制台 error/warn。此前 blank background 是版本缓存引用问题，已修复。
- **尚待用户视觉验收与完整的在线双人操作复测**：motor 使用现有棕色 atlas 造型而非参考绿色样式；确认 rope 在工作台区域的足部/表面位置，以及精细家具碰撞和画面遮挡。不把这些未验收项称为最终通过。
- 代码专项测试已通过：`tests/moss-ground-w12d3.mjs` 3,308 帧真实 InputManager/MovementController 输入与碰撞、双角色顺序、三件工具、修理、两个门、保存/读取。原 W1.2D 5,520 帧测试也通过。全套本地文本快照 12 pass、7 ENOENT（缺二进制 checkout），不能声称全量回归通过。换到能 clone 完整工程的环境后执行全套。

## 5. Ground Floor 当前配置（坐标为世界单位）
世界 1280×1040，背景保比例居中；实际 floorBounds (70,295)–(1210,920)。此配置替代以前 W1.2D.1 ground 布局。
| 对象 | x,y | w×h / 说明 |
|---|---|---|
| 森林门 | 640,885 | 210×80；双人；森林 entry pair (595,815)/(685,815) |
| 升降机 | 990,365 | 164×100；修理完成后双人；Attic return pair (945,470)/(1035,470) |
| 地下室锁住的舱门 | 325,363 | 145×110；正常无 portal |
| motor | 710,366 | 190×64；可见底部脚点 y398 |
| 维修站一 / 二 | 710,445 / 990,445 | 各 range65；双人持续 1.5 s |
| rope | 1105,500 | 32×25 |
| peg | 223,472 | 28×20 |
| outdoor wrench | 810,1970 | 原地点，不变 |
原始任务：Moss 对话接受帮助→户外 wrench + 室内 rope/peg→按既有检查马达逻辑安装→两鸟在站点保持确认 1.5s→解锁 lift attic。Basement 正常依然锁定，**没有新增平衡解谜或地下室解锁**。无新动画、无新奖励、无坏运气/卡牌/其他任务修改。

## 6. 源码定位和资产约束
- `src/world/MossGroundArt.js`：新背景加载、底图、motor 可见 alpha 脚点、维修状态图形、坐标常量。
- `src/world/MossBurrow.js`：三个原 scene ID、Ground Floor 局部碰撞、入口、修理工具；Attic、Basement 原定义不变。
- `src/scenes/MossLiftScene.js`、`src/systems/MossRepair.js`：原维修逻辑，站点改为坐标常量。
- `src/world/ChapterTerrain.js`、`GreyboxRenderer.js`：仅 ground 分支替换背景并禁止旧固定层；`src/scenes/WorldScene.js` 版本化引用，`src/systems/CameraController.js` ground room-fit。
- `src/world/MossArtPreview.js`：只读的旧阁楼/地下室 Developer Preview；不要提前改 gameplay。
- `src/startup/StartupSession.js`、`src/startup/StartupMenu.js`：正常与开发模式；发布分支下 preview/w12d 单独过滤 Moss 菜单。
- `src/state/LocalSave.js`、`SaveRouting.js`：原保存格式；开发测试不得写 normal save。
- 美术手册：分支根目录 `manifest.csv`、`README.md`、`sprite_preview.jpg`；17 个 `moss_*.png` 及三个候选 WebP、原图和参考 sheet 均已提交；旧原始美术不删。
- 新背景来源外的参考图若以后有需要，可在原账号先下载批准的参考作品；实际运行背景已经完整提交，不依赖 Library。

## 7. 后续执行顺序（务必遵循）
1. 新账号连接正确的 GitHub 仓库，读此文档和完整 DEVELOPMENT_STATUS.md，并确认分支 HEAD / Pages HEAD / 用户所见版本。
2. 只做 W1.2D.3 Ground Floor 验收：在线测试双人移动、所有障碍、三工具和原维修路线、lift 往返、南门、地下室仍锁；验证正常存档隔离。运行 `node --test tests/*.mjs`（Node 22+，已用 v24.22.3）。缺资产不能算通过。
3. 用户提出具体 Ground Floor 视觉问题才修复；不得提前开始阁楼、地下室、平衡解谜、W1.2E 或增加奖励。若背景几何不匹配，先报告局部修正，不无故重绘。
4. 用户批准 Ground Floor 后才规划下一阶段。后续 Attic/Basement 按已批准策略：完整静态房间背景、固定家具 baked、动态 beam/pans/weights/linkage/hatch/repair pieces 独立；不增加虚假入口，注册坐标和碰撞。
5. 发布只用现有 preview/w12d 隔离路径，保留 E8 根文件。开发提交与 Pages 发布提交分别记录，GitHub Pages 作业成功后打开线上页面验证真实画面。不要让用户测试 localhost。
6. 保存阶段进度、具体测试结果、失败/未验收项、恢复 SHA，等待明确批准后进入下一阶段。

## 8. 给新账号的复制指令
请读取 GitHub 仓库 2319666095-create/bad-luck-club，分支 development/moss-w12d，先看 docs/handoff/START_HERE.md、DEVELOPMENT_STATUS.md、docs/W1.2D_MOSS_ART_PREVIEW.md 以及 docs/handoff 下历史审计。我们正处于 W1.2D.3 Ground Floor 已接入并部署但未最终人工验收阶段。线上 https://2319666095-create.github.io/bad-luck-club/preview/w12d/ 。请先确认分支与 Pages 最新提交、完整素材可用、原 Moss 故事与存档，继承已有工程，不重建、不替换 E8 正式根页面、不提前进入 Attic/Basement/任何新玩法。按我接下来给你的要求执行，未明确要求请勿自动修改代码。 

## 9. 2026-12-06 人工验收与书桌碰撞修复
用户确认原流程及其余部分正常，仅右侧书桌可穿过。修复 `moss-workbench` 为 (1030,640),340×180，覆盖桌面；原 (1030,690),340×78 过窄。保留家具美术与其他逻辑。两项专项测试通过（4,684 + 5,520 帧）；旧配置会触发新增穿桌测试失败。仅更新 preview/w12d，缓存号 w12d3-desk；待用户复查此书桌后再确认 Ground Floor 最终验收，不推进后续阶段。

## 10. 最新状态：W1.2D.3 Ground Floor 人工验收通过（2026-12-06）
用户已确认原流程和其余部分正常，并在书桌碰撞修复部署后明确回复“检查通过”。因此 **Ground Floor 整体人工验收已通过**，覆盖本文前面所有一楼/书桌“待验收”状态。获批运行时代码 `af41aff2244916ac7a042e8f81ebdaafca4a28db`，隔离发布 `40f5146e2aea78bd1bab198973dc4ec281f463f4`，Pages 作业 `47613602037` 成功，测试入口 https://2319666095-create.github.io/bad-luck-club/preview/w12d/?v=w12d3-desk 。原有自动测试与硬件测试局限仍按记录保留。
本次仅记录验收，不改工程、素材、剧情、存档或发布；E8 根页面保持不变。**停在此处等待用户新指令，不自动开始阁楼、地下室、天平解谜或 W1.2E。**

## 11. 最新工作：W1.2D.6 正式阁楼美术（2026-12-06，未部署、未验收）
用户在一楼验收后明确授权阁楼美术接入。本阶段只对正式 moss-attic 生效，背景2560×2080、原点0,0、世界1280×1040；固定书桌/箱柜/升降机保留原渲染和碰撞，天秤部件/砝码/稳定杆/锁定连杆复用独立素材，不增解谜逻辑。Ground Floor及Basement源码和素材未改，摄像机、出生点、门、剧情、任务及存档逻辑未改。
三项专项回归通过（1,844+4,684+5,520帧）；全套本地文本快照13通过、7因其他区域缺二进制ENOENT中止。**实际游戏渲染截图与遮挡验收尚未完成**：本地HTTP访问失败、file协议受浏览器策略阻止；未绕过策略。严格按用户要求未部署，Pages仍为一楼验收版本40f5146。详见 docs/W1.2D.6_ATTIC_ART_INTEGRATION.md；先在允许的运行环境取得真实画面与复测，再等待用户验收，不进入下一阶段。
