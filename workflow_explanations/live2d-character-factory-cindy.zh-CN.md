# Cindy 版 Live2D 角色工厂 3.6.1

[English](live2d-character-factory-cindy.md) · [工作流包](../cindy/live2d-character-factory/live2d-character-factory.caw.json) · [版本与 SHA-256](../cindy/catalog.json)

从一张立绘制作 4K 全身或半身 Live2D 角色，也可以在已有模型上补画表情、双手和手臂动作。3.6.1 使用 CAW 修订 75，包含 115 个节点、169 条连接、3 条泳道和 90 个内嵌文件。

## 更新到 3.6.1

先将运行工作流的 **C(indy)AW 插件更新到 1.1.10 或更高版本**，再导入工作流包，在环境检查中同步工具文件。插件修复了并发安装时脚本尾部可能重复写入的问题。如果安装中断后 `paired_review.py` 等脚本报语法错误，重新同步完整脚本即可，保留原候选和已导出的模型。

- **透明图层**。[Nano Banana 3 支持透明背景](https://antigravity.google/blog/nano-banana-3/)。Gemini ACP 默认请求透明 PNG，并检查原始文件的透明通道。只有确认已交付全不透明图时，才会先尝试在本地去掉均匀的绿底或品红底。无法安全提取时，符合条件的素材可在重试预算内用原渠道补一次纯色底，结果须重新目检。503、未收到文件、权限或额度错误、请求结果不明都不会触发这次补单。半透明面纱仍要求原生透明。
- **服装漏装**。独立马甲使用 `jacket_torso`，与 `upper_zone` 对齐，装配在 `dress_bodice` 前方。返修时可按绑定的素材和验收回执补装，复核像素、位置、可见度与层序，无需重画。
- **如果连续拿到 JPEG 原图**，先确认美术会话绑定的是预期的 Antigravity ACP 插件。插件或 [Antigravity CLI](https://antigravity.google/docs/cli/reference/) 过旧时建议更新，随后用新会话检查原文件。仅凭聊天预览无法判断原图是否透明。

## 3.6.0 如何减少重复审阅

首轮独立审阅会看完全部对照图。返修后，审阅员重点看用户指出的部位、关联动作、发生变化的画面和全身抽查图。例如，只修右腕时会复看右臂与双手联动。左手或表情的画面、参数或标签若有变化，也会加入复看清单。

只有同一候选中已明确通过且证据仍一致的项目才能沿用。旧版缺少审阅记录、记录不匹配或修改范围不清时，工作流会恢复全量复审。两个播放器的自动检查和最后的人工验收均保留。

已明确需要修改的独立素材批次可以共用原队列，在内存和生图名额充足时分两路返修。状态不明的请求不会重复提交。

## 安装

1. 在 Cindy 中启用 C(indy)AW（`c-agent-workflow`）。下载上面的 JSON，导入工作流。已有安装可以通过目录更新并保留本机绑定。
2. 为美术、工程、独立审阅分别选择可用模型。默认美术路线需要带内置生图的 Antigravity Gemini ACP，审阅模型需能读图。便携包不含本机模型绑定、私有路径、密钥或角色素材。
3. 在 CAW 检查运行环境。需要 Python 3.10+、Pillow、NumPy、SciPy、psd-tools、FFmpeg 和用于画面对照的 Chrome、Edge 或 Chromium。OpenCV 用于图层配准、手部装配与画面检查。按需获取 PSD2Live v3.9.1。包中附有编译好的 CAW Studio 与对应源码，常规运行无需克隆上游 Studio 或安装 Node.js。

## 选择任务

填写角色工程目录 `workspace_dir` 和制作要求 `character_brief`。新建时另填 `reference_images`。每个角色使用独立目录。

| 需要做什么 | `run_mode` | 其他输入 |
| --- | --- | --- |
| 从立绘开始 | `new_build` | `scope` 可选 `auto`、`bust`、`full_body_4k` |
| 在已验收的基础模型上追加 | `extend` | `upgrade_targets` 填 `expressions`、`arms` 或 `expressions,arms` |
| 更新已有角色或精细拆层 | `upgrade_existing` | 需要额外拆件时填 `detail` 并说明动作或遮挡需求 |
| 只改某个问题 | `surgical_fix` | 写明待修部件和问题画面 |
| 复核现有候选 | `review_candidate` | 使用原角色工程目录 |

先确认静态立绘，再确认基础 Live2D。旧角色优先复用已通过的部件。若缺少必要图层，先利用原始素材定向补切，确需新画时再补图。表情和手臂都可单选。同时选择两项时，素材可分批并行制作，之后合并导出、独立复审，只提交一次联合验收。通过后工作流归档旧版，再切换本机当前版。未回复时保持待验收。

若只需要修一处，点「拒绝」并写明表情或动作、侧别和期望效果。可同时提交多条意见。工作流先定位关联图层，核对解锁范围，优先在原候选上局部修订。纯色差走本地调色。复审会核对实际改动，候选或原版发生变化后须重新确认。

## 生图与资源控制

默认 `image_backend=builtin_rgba` 使用 Gemini ACP 内置生图，要求 PNG 真透明。设置 `art_workers=1` 可限制为单路，默认上限为 2。命中缓存的素材不再请求，兼容的小部件可合成两格或四格，失败时单格重试。内存不足或限流时降低并发。分批审图只交接文字结论。切图、PSD、原生导出和自动渲染按顺序运行。相同输入可以复用已有导出，校验通过的素材无需再生图。

`gemini_batch_split` 可用于 Gemini API 整图拆分和扩展批量补图。整图助手随包提供后发图层检查脚本。仅在明确选择后使用本机 `GEMINI_API_KEY` 或通过 `gemini_env_file` 提供的私有文件。CAW 在本机记住文件路径。可先用 `scripts/run_gemini_batch_split.py --check-only` 检查配置，额度需另行核对。其他可选方式包括 Codex 内置 `gpt_rgba`、OpenAI API `openai_api_rgba`、已连接的媒体服务 `cindy_media_rgba` 和显式绿幕 `builtin_chroma`。

## 动作与验收

挥手参考通过后可制作掌心、弯指和拇指，抚胸参考通过后可制作手背。`left_hand_mode=auto` 比较两手外观，允许对称画稿镜像复用。左右服饰或标记不一致时选 `separate`。连续掌腕保留两侧袖口。左右手分别抚胸时，在两个播放器里检查抬起和回落的中间帧，确认活动的手和前臂都在对侧手臂前方。用 `hand_size_pairs.png` 在同一机位比较垂手、张手和手背。若两端都确认垂手偏长，可绕腕点调整垂手显示比例，保留原画、举手动作和指骨。修正后两端的掌长差异均须在 5% 以内。

调整腕点会沿用已确认的镜像或独立左手方案。若旧版装配程序改写了方案，工作流会核对候选、原画和文件校验值。确认能恢复原方案后，工作流用同一批素材重新试装并复审双手，无需重新生图。若证据不符或相同输入再次失败，工作流会保留候选并说明原因。只有确认正在等待渲染名额时才会重新排队。

独立审阅同时核对 Web 与原生播放器的表情标签、闭眼衔接、手腕、手指隔离和动作复位。CAW Studio 提供头部九方向、参数滑杆、表情与手势预设。可按需启用本地面部和双手追踪。预览按角色目录与播放器版本复用服务，加载每个图层时复用角色列表。更新 Studio 不会改写已有的 PSD 或 MOC3。需要把改动带到原生文件时，请用原素材重新导出并验收。原生模型需要由宿主提供追踪参数。

Studio 在加载时识别并遮掉旧切图留在上臂内侧的横向补边。PSD 导出只处理副本，保留原图和骨骼。已有角色刷新 Studio 即可查看，旧原生文件需要重新导出。新切图保留原有肩部轮廓。双手对照图 `both_hands.png` 的最后两行展示抬臂中途和转腕峰值时，两端播放器里的左右腋下近景。

Windows 暂时占用状态文件或复核图片时，本地最多重试 5 次。浏览器和原生工具退出后再清理临时目录。若清理时仍被占用，工作流单独记录警告并保留真实的检查结果。画面检查失败仍会拦住验收。以上重试均不发起生图请求。

## 致谢与许可

工具包采用 [AGPL-3.0](../cindy/live2d-character-factory/UPSTREAM-LICENSE.txt)，内含 `CREDITS.md` 和 `LICENSE.txt`。各组件按其自身许可使用。

- [LangCore Live2D Studio](https://github.com/Misakago/langcore-live2d-studio) 提供部分渲染、物理、参数映射和拆件代码。包中排除了上游示例角色及美术素材。
- [PSD2Live](https://github.com/tsunehimatoi/psd2live) 用于 PSD、Cubism 与播放器导出，按需下载。
- [img2live2d-skill](https://github.com/youngstudent2/img2live2d-skill) 为图层规划、表情覆盖和验收设计提供参考。
- [MediaPipe](https://github.com/google-ai-edge/mediapipe) 提供可选面部和手部追踪，运行库和模型按需获取。
