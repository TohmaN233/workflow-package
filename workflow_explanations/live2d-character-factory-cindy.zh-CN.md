# Cindy 版 Live2D 角色工厂 3.4.0

[English](live2d-character-factory-cindy.md) · [工作流包](../cindy/live2d-character-factory/live2d-character-factory.caw.json) · [版本与 SHA-256](../cindy/catalog.json)

从一张立绘制作 4K 全身或半身 Live2D 角色，也可以在已有模型上补画表情、双手和手臂动作。3.4.0 使用 CAW 修订 43，包含 90 个节点、131 条连接、3 条泳道和 71 个内嵌文件。

## 安装

1. 在 Cindy 中启用 C(indy)AW（`c-agent-workflow`）。下载上面的 JSON，导入工作流。已有安装可以通过目录更新并保留本机绑定。
2. 为美术、工程、独立审阅分别选择可用模型。默认美术路线需要带内置生图的 Antigravity Gemini ACP，审阅模型需能读图。便携包不含本机模型绑定、私有路径、密钥或角色素材。
3. 在 CAW 检查运行环境。需要 Python 3.10+、Pillow、NumPy、SciPy、psd-tools、FFmpeg 和用于画面对照的 Chrome、Edge 或 Chromium。OpenCV 用于可选的 SIFT 配准。按需获取 PSD2Live v3.9.1。包中附有编译好的 CAW Studio 与对应源码，常规运行无需克隆上游 Studio 或安装 Node.js。

## 选择任务

填写角色工程目录 `workspace_dir` 和制作要求 `character_brief`。新建时另填 `reference_images`。每个角色使用独立目录。

| 需要做什么 | `run_mode` | 其他输入 |
| --- | --- | --- |
| 从立绘开始 | `new_build` | `scope` 可选 `auto`、`bust`、`full_body_4k` |
| 在已验收的基础模型上追加 | `extend` | `upgrade_targets` 填 `expressions`、`arms` 或 `expressions,arms` |
| 更新已有角色或精细拆层 | `upgrade_existing` | 需要额外拆件时填 `detail` 并说明动作或遮挡需求 |
| 只改某个问题 | `surgical_fix` | 写明待修部件和问题画面 |
| 复核现有候选 | `review_candidate` | 使用原角色工程目录 |

先确认静态立绘，再确认基础 Live2D。旧角色优先复用已通过的部件。若缺少必要图层，先利用原始素材定向补切，确需新画时再补图。选择两项扩展时，表情和手势共用一次候选构建与独立审阅，分别经人工确认后统一发布。

## 生图与资源控制

默认 `image_backend=builtin_rgba` 使用 Gemini ACP 内置生图，要求 PNG 真透明。设置 `art_workers=1` 可限制为单路，默认上限为 2。命中缓存的素材不再请求，兼容的小部件可合成两格或四格，失败时单格重试。内存不足或限流时降低并发。切图、PSD、原生导出和自动渲染按顺序运行。

`gemini_batch_split` 是另选的 Gemini API 基础拆件路线。仅在明确选择后使用本机 `GEMINI_API_KEY` 或通过 `gemini_env_file` 提供的私有文件。CAW 在本机记住文件路径。可先用 `scripts/run_gemini_batch_split.py --check-only` 检查配置，额度需另行核对。其他可选方式包括 `gpt_rgba`、`cindy_media_rgba` 和 `builtin_chroma`。

## 动作与验收

挥手参考通过后可制作掌心、弯指和拇指，抚胸参考通过后可制作手背。`left_hand_mode=auto` 比较两手外观，允许对称画稿镜像复用。左右服饰或标记不一致时选 `separate`。袖口和垂手保留各侧原画。

独立审阅同时核对 Web 与原生播放器的表情标签、闭眼衔接、手腕、手指隔离和动作复位。CAW Studio 提供头部九方向、参数滑杆、表情与手势预设。可按需启用本地面部和双手追踪。原生模型需要由宿主提供追踪参数。

## 致谢与许可

工具包采用 [AGPL-3.0](../cindy/live2d-character-factory/UPSTREAM-LICENSE.txt)，内含 `CREDITS.md` 和 `LICENSE.txt`。各组件按其自身许可使用。

- [LangCore Live2D Studio](https://github.com/Misakago/langcore-live2d-studio) 提供部分渲染、物理、参数映射和拆件代码。包中排除了上游示例角色及美术素材。
- [PSD2Live](https://github.com/tsunehimatoi/psd2live) 用于 PSD、Cubism 与播放器导出，按需下载。
- [img2live2d-skill](https://github.com/youngstudent2/img2live2d-skill) 为图层规划、表情覆盖和验收设计提供参考。
- [MediaPipe](https://github.com/google-ai-edge/mediapipe) 提供可选面部和手部追踪，运行库和模型按需获取。
