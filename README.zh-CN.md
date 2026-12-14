# Workflow Package

[English](README.md) · [Codex Agents Workflow](https://github.com/TohmaN233/codex-agents-workflow) · [项目主页](https://tgy233.top/tgypage/caw/)

可复用的 Workflow 安装包，与执行引擎和默认配置分开维护。

**[直接打开 Skill／Workflow 对照展示 →](https://tohman233.github.io/workflow-package/)** 并排查看可交互的 HTML，播放视频样例，并查看实验记录的耗时、token 与 API 等价成本。

**Workflow 本体是自包含的安装包 JSON（`*.workflow-package.json`、`*.pi-caw.json` 或 `*.caw.json`）。** 使用说明、对照结果和产物样例统一放在 [workflow_explanations](workflow_explanations/README.zh-CN.md)。

新增[0.5.2 新会话单页对照](https://tohman233.github.io/workflow-package/workflow_explanations/gallery/#latest?lang=zh-CN)：查看 ER 图、真实源码、离线公式和反馈功能。长聊天中的任务隔离与独立阶段的并行是重要使用场景；具体测量、缓存与节点交接的局限性在展示页末说明。

| 平台 | Workflow | 下载 | 说明 |
| --- | --- | --- | --- |
| Codex | Answer me with HTML | [安装包 JSON](codex/answer-me-with-html/answer-me-with-html.workflow-package.json) | [HTML 图解、批量网页、视频与资产复用](workflow_explanations/answer-me-with-html.zh-CN.md) |
| Codex | GitHub README generator | [安装包 JSON](codex/github-readme-generator/github-readme-generator.workflow-package.json) | [编写、更新和整理仓库文档，支持多语言](workflow_explanations/github-readme-generator.zh-CN.md) |
| Pi | Answer me with HTML | [安装包 JSON](pi/answer-me-with-html/answer-me-with-html.pi-caw.json) | [Pi 配置、pi-web 可视化与三网页成品](workflow_explanations/answer-me-with-html-pi.zh-CN.md) |
| Cindy | Live2D Character Factory | [工作流包 JSON](cindy/live2d-character-factory/live2d-character-factory.caw.json) | [三泳道 4K/半身 Live2D .moc3 与 WebGL2 工作室生产管线（含内置工具脚本）](workflow_explanations/live2d-character-factory-cindy.zh-CN.md) |

安装 [Codex Agents Workflow 1.2.2](https://github.com/TohmaN233/codex-agents-workflow)，打开工作台，选择 **安装 Workflow**，再打开下载的安装包 JSON。详见 [LLM 可执行的安装与依赖步骤](workflow_explanations/install.zh-CN.md)。

[对照结果和样例](workflow_explanations/experiments/results.zh-CN.md)覆盖 HTML 与视频；README 包只有个人扩展和功能验证，没有 Skill／Workflow 性能实验。欢迎贡献通用工作流包，见[贡献说明](workflow_explanations/contributing.zh-CN.md)。

HTML／视频包使用 Main worker，主要是为了便于和原 Skill 做对照实验；制作节点也可以改用 subagent 并选择更便宜的模型，Main 负责调度与验收。

说明中保留原 Skill 来源；原许可证放在安装包旁，并保留在包内。本仓库自写文档采用 [MIT 许可证](LICENSE)。

当前 Codex HTML 包为 1.1.5、README 包为 1.0.1，Pi HTML 包为 1.0.0，Cindy Live2D 角色工厂包为 2.0.0（rev 19）。批量展示页包含同为 0.5.3 的 Skill / Codex 成品及独立的 Pi 三页；Pi 仅比较成品，不比较消耗。
