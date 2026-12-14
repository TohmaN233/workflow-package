# Cindy 版 Live2D 角色工厂（Live2D Character Factory）

[English](live2d-character-factory-cindy.md) · [下载 Cindy 工作流包](../cindy/live2d-character-factory/live2d-character-factory.caw.json) · [目录清单](../cindy/catalog.json)

面向 **C(indy)AW**（`c-agent-workflow`）的端到端 Live2D 角色生产工作流，以自包含便携格式 `caw.workflow.bundle.v1` 导出（版本 **2.0.4**，工作流修订 **23**，共 **23 个节点**、**29 条边**、**3 条泳道**、内嵌 **22 个工具脚本、补丁与双引擎预览服务文件**）。

该工作流可将角色设定图转换为 **真 4K（`2880×3840`）** 或 **半身（`1440×1920`）** Live2D Cubism `.moc3` 模型（默认输出单 `.moc3` + 原生 `.exp3.json` 热键开关，`0 UNKNOWN` 图层）、独立 WASM 网页播放器，以及零 SDK 的 WebGL2 交互式预览工作室。

## 工作流结构

- **泳道 1 · Art Director、旧成品升级分支与强提醒 HITL**：默认 `new_build` 路径走完整新建（`character_spec.json`、主图与表情表、**HITL #1**、多区部件图）；当传入 `run_mode=upgrade_existing|surgical_fix` 时自动切入**旧角色原地升级/修订分支**（零 token `upgrade_audit.py` 自动备份 `deliverables_backup_<timestamp>/` 并扫描 v6 差距 -> 纯工程 `code_cut_rig_only` 秒级汇入 Stage 3-5，或以旧主图为锚点仅补齐增量部件 `delta_art_needed`）。**HITL #1/#2** 在弹出审批卡前自动调用 `notify_current_turn` 解除静默，并在传入 `notify_session_id` 时主动给主会话发带可点击 `sessionUrl` 与前后对比路径的强提醒。
- **泳道 2 · Pipeline Engineer & Surgical Repair（管线工程与精准修复）**：执行零 token 确定性门禁（`cut_qa` 切图像素断言门禁与 `build_export` 构建导出门禁），在门禁失败或审核/用户驳回时精准修复配置、切图掩码、补丁或 PSD2Live 绑定后回环复检。
- **泳道 3 · Independent Multimodal Visual Auditor（只读独立多模态视觉审计）**：将 1:1 WebGL2 实时微距渲染（六向视线、五阶段眨眼、张口、颈领衔接）及 PSD2Live 原生姿态证明图与角色参考图逐项核对，通过后再交由用户终审。

## 安装与准备

1. 在 Cindy 中安装并启用 **C(indy)AW**（`c-agent-workflow`）插件。
2. 下载 [live2d-character-factory.caw.json](../cindy/live2d-character-factory/live2d-character-factory.caw.json)，在 C(indy)AW 编排台选择 **导入工作流**（或调用 `caw_import_workflow`）。[cindy/catalog.json](../cindy/catalog.json) 记录了精确的 `file_sha256`、版本号与依赖项。
3. 导出时已清空个人模型路由，保留各角色槽位的 `recommendedModelHint`；导入后请在 C(indy)AW 中为 3 个角色绑定本机可用模型（`art_director_binding`、`engineer_binding`、`reviewer_binding`）。泳道 1 需要具备多模态生图能力（如 Nano Banana 3 / 图像生成工具），泳道 3 需要具备多模态看图审计能力。
4. 在 C(indy)AW 中点击 **检查环境 / 自动安装**（或调用 `caw_check_environment({ workflowId: "live2d-character-factory-v1", autoInstall: true })`）。工具会自动按 SHA-256 校验释放内嵌的 19 个 `live2d-pipeline` 脚本/补丁到 `~/.cindy-caw/toolkits/live2d-pipeline`，以及内嵌的 3 个跨平台双引擎预览门户文件（`open_web_preview.py` + `preview_portal/`）到 `~/.cindy-caw/toolkits/live2d-preview`，安装缺失的 Python 依赖（`pillow`、`numpy`、`scipy`、`psd-tools`，以及可选的 `opencv-python-headless` 用于 SIFT+RANSAC 自动配准），并在 Windows 上通过内置 `scripts/ensure_ffmpeg.py` 自动复用已有 WinGet FFmpeg 或静默安装。`GEMINI_API_KEY` 为**可选项**，仅在用户显式选择 `image_backend=gemini_batch_split` 时使用，默认零配置零额外费用。
5. 确认本机已安装 **Python 3.10+**、**Node.js 18+**、**Git**、**FFmpeg** 及 **Chrome / Edge / Chromium**（用于无头 WebGL2 1:1 微距 QA）。首次运行 Stage 0（`bootstrap --auto-fetch`）时，会按固定提交 `2b0935d51087` 检出 `Misakago/langcore-live2d-studio`（原生继承 9 轴头部追踪、VBridger 嘴型 + `tongueOut` 与 iPhone 3D 眼部追踪）、清除示例角色素材、严格校验并应用引擎补丁 `patches/web_studio_v6.patch.txt`，并按系统架构下载官方 `tsunehimatoi/psd2live` v3.9.1 便携版。Stage 3 内置 OpenCV SIFT+RANSAC 图层自动配准（`alignment_report.json`）、真透明 RGBA 零色键直通，以及升级后的 12 条确定性像素与 SHA-256 部件锁门禁（新增第 8 条离线后发完整度与下颌亮度检测 `check_rear_hair` + 四联图 `rear_hair_check.png`）。

## 运行输入

- `reference_images`：角色参考图路径（单张、逗号分隔或目录）。
- `workspace_dir`：角色工程与交付物输出目录。
- `character_brief`：角色设定说明、风格要求与可开关配件/形态（如面纱、眼镜、外套）。
- 可选覆盖项：`scope`（`auto` | `bust` | `full_body_4k`）、`variant_export_mode`（`single_toggle` | `split_models`）、`image_backend`（`builtin_chroma` 默认零配置免费内置生图 | `cindy_media_rgba` 可选 Cindy 托管 Gemini 真透明 RGBA | `gemini_batch_split` 可选本机 `GEMINI_API_KEY` 4 轮原生 RGBA 批量拆件）、`run_mode`（`new_build` 默认新建 | `upgrade_existing` 旧角色全功能原地升级 | `surgical_fix` 定向局部修订）、`upgrade_targets`（默认 `all`，或指定如 `head9axis,sift_align,rear_hair_gate,vbridger_mouth,web_studio_v6,psd2live_reexport,native_rgba`）、`notify_session_id`（主会话 ID，用于 HITL #1/#2 强提醒与可点击 `sessionUrl` 跳转）、`pipeline_dir`（默认由 `{{env.live2d_pipeline}}` 自动解析）。

## 上游致谢与许可证

本工作流包内置的便携脚本与补丁采用 **AGPL-3.0** 协议，并基于以下两个上游开源项目构建；安装包旁保留 [UPSTREAM-LICENSE.txt](../cindy/live2d-character-factory/UPSTREAM-LICENSE.txt)（完整的 `CREDITS.md` 与 `LICENSE.txt` 也已嵌入 `bundledAssets`）：

- [Misakago/langcore-live2d-studio](https://github.com/Misakago/langcore-live2d-studio) —— 代码与技能采用 **AGPL-3.0**。其上游示例角色素材（`public/model/**`，采用 **CC BY-NC-ND 4.0**）**绝不**包含在本包内，Stage 0 引导时会在应用引擎补丁前自动删除示例素材目录。
- [tsunehimatoi/psd2live](https://github.com/tsunehimatoi/psd2live) —— 采用 **GPL-3.0**。官方 v3.9.1 便携版不在工作流 JSON 中二次分发，运行 Stage 0 时直接从上游 GitHub Releases 按需下载。
