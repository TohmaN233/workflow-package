# Installation and platforms

[中文](platforms.zh-CN.md) · [Index](README.md)

For executable setup steps and route-specific dependencies, follow the [installation procedure](install.md).

Codex packages require [Codex Agents Workflow 1.2](https://github.com/TohmaN233/codex-agents-workflow). In the workbench, choose **Install Workflow** and select the downloaded `*.workflow-package.json`. The `workflow_install_workflow_package` tool also accepts `package_path` or an HTTPS URL.

[codex/catalog.json](../codex/catalog.json) records file/package integrity and dependencies. The remote installer's optional `expected_sha256` is the file digest. Package versions are separate from the engine release.

Before launch, complete dependency setup in the workbench. Answer me with HTML requires Node.js 20+ and the selected media route's dependencies; the README generator requires the enabled `native-luna` Provider. Speech credentials and local Provider configuration belong to the receiving host. Importing a package does not make speech requests. Resolve same-ID conflicts through the installer.

The Pi package is verified with **local pi-CAW build 0.5.10**, Node.js 22.19+ and a compatible Pi SDK. That build is not yet published; public [pi-CAW](https://github.com/TohmaN233/pi-CAW) 0.3.1 is not qualified for this package. With a compatible host, import the native Pi JSON using **Install Workflow**. [pi/catalog.json](../pi/catalog.json) records its hashes and dependencies. Main inherits the initiating chat's model/thinking; configure explicit child slots in **Models** when present. See [Pi setup and visualization](answer-me-with-html-pi.md).

Cindy packages run in **C(indy)AW** (`c-agent-workflow`) using the portable `caw.workflow.bundle.v1` JSON format (`*.caw.json`). Import the downloaded bundle in C(indy)AW Studio or via `caw_import_workflow`, bind your local models using each role's `recommendedModelHint`, and run **Check Env / Auto-Install** (`caw_check_environment` with `autoInstall: true`) to materialize any SHA-256-verified `bundledAssets` and resolve adaptive `{{env.*}}` dependencies. [cindy/catalog.json](../cindy/catalog.json) records each Cindy bundle's digest, revision and environment requirements. See [Live2D Character Factory for Cindy](live2d-character-factory-cindy.md).
