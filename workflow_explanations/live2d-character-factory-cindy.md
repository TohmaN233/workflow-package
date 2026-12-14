# Live2D Character Factory for Cindy

[中文](live2d-character-factory-cindy.zh-CN.md) · [Download Cindy bundle](../cindy/live2d-character-factory/live2d-character-factory.caw.json) · [Catalog](../cindy/catalog.json)

End-to-end Live2D character production workflow for **C(indy)AW** (`c-agent-workflow`), exported as a self-contained portable `caw.workflow.bundle.v1` package (**2.0.2**, workflow revision **21**, **23 nodes**, **29 edges**, **3 lanes**, **22 bundled toolkit & preview files**).

It converts character reference art into a **True-4K (`2880×3840`)** or **Bust (`1440×1920`)** Live2D Cubism `.moc3` model (default: a single unified `.moc3` with native `.exp3.json` toggle expressions and `0 UNKNOWN` layers), standalone WASM Web player, and a zero-SDK WebGL2 interactive Studio.

## Architecture

- **Lane 1 — Art Director, Upgrade Branch & Loud HITL**: handles both full `new_build` runs (drafting `character_spec.json`, Master + expression contact sheet, **HITL #1**, and multi-zone part sheets) and in-place **Existing-Character Upgrades / Retrofits** (`run_mode=upgrade_existing|surgical_fix`: zero-token `upgrade_audit.py` deliverables backup + v6 gap scan -> fast `code_cut_rig_only` or anchored `delta_art_needed`), triggers loud **HITL #1/#2** alerts (`notify_current_turn` + optional `notify_session_id` cross-session ping with clickable `sessionUrl`, plus Before/After upgrade comparison), and routes revision requests via `final_feedback_router`.
- **Lane 2 — Pipeline Engineer & Surgical Repair**: executes zero-token deterministic gates (`cut_qa` and `build_export`) and performs surgical repairs on specs, part masks, patches, or PSD2Live rigging before looping back to re-verify.
- **Lane 3 — Independent Multimodal Visual Auditor (Read-Only)**: compares live 1:1 WebGL2 macro captures (extreme gaze, 5-stage blink, open mouth, neck-to-collar seam) and PSD2Live native pose renders against the user's reference art before handing off to final user approval.

## Install & Setup

1. Install and enable the **C(indy)AW** (`c-agent-workflow`) plugin in Cindy.
2. Download [live2d-character-factory.caw.json](../cindy/live2d-character-factory/live2d-character-factory.caw.json) and import it via C(indy)AW Studio (**Import Workflow**) or `caw_import_workflow`. [cindy/catalog.json](../cindy/catalog.json) records its exact `file_sha256`, revision and dependencies.
3. Personal model routes are stripped on export; bind your own models to the 3 role slots (`art_director_binding`, `engineer_binding`, `reviewer_binding`) in C(indy)AW using each slot's `recommendedModelHint`. Lane 1 requires multimodal image generation (such as Nano Banana 3 / image generation tools) and Lane 3 requires multimodal vision review.
4. Run **Check Env / Auto-Install** in C(indy)AW (or `caw_check_environment({ workflowId: "live2d-character-factory-v1", autoInstall: true })`). This extracts all 19 bundled `live2d-pipeline` files into `~/.cindy-caw/toolkits/live2d-pipeline` and all 3 bundled cross-platform dual-engine preview portal files (`open_web_preview.py` + `preview_portal/`) into `~/.cindy-caw/toolkits/live2d-preview` with SHA-256 verification, installs missing Python dependencies (`pillow`, `numpy`, `scipy`, `psd-tools`, plus optional `opencv-python-headless` for SIFT+RANSAC sheet registration), and auto-locates or installs FFmpeg via the bundled `scripts/ensure_ffmpeg.py` helper on Windows (handling pre-existing WinGet packages without failing on upgrade). `GEMINI_API_KEY` is marked **optional** and is only needed if you explicitly choose `image_backend=gemini_batch_split`.
5. Ensure **Python 3.10+**, **Node.js 18+**, **Git**, **FFmpeg**, and a local **Chrome / Edge / Chromium** browser (for headless WebGL2 1:1 macro QA) are available. On first run, Stage 0 (`bootstrap --auto-fetch`) checks out pinned `Misakago/langcore-live2d-studio` commit `2b0935d51087` (inheriting upstream 9-axis head tracking, VBridger mouth + `tongueOut`, and 3D iPhone eye tracking), strips its sample character art, strictly applies the bundled `patches/web_studio_v6.patch.txt`, and downloads the official portable `tsunehimatoi/psd2live` v3.9.1 release for your OS/architecture. Stage 3 runs OpenCV SIFT+RANSAC automatic sheet registration (`alignment_report.json`) with native transparent RGBA passthrough and a 12-rule deterministic pixel & SHA-256 lock gate including Rule #8 (`check_rear_hair` + 4-panel `rear_hair_check.png`).

## Required Run Inputs

- `reference_images`: path(s) to the character reference image(s).
- `workspace_dir`: target output directory for the character project and deliverables.
- `character_brief`: style notes, framing preferences, and toggleable accessories/variants (e.g. veil, glasses, jacket).
- Optional overrides: `scope` (`auto` | `bust` | `full_body_4k`), `variant_export_mode` (`single_toggle` | `split_models`), `image_backend` (`builtin_chroma` default free zero-config | `cindy_media_rgba` Cindy-managed Gemini API lossless RGBA | `gemini_batch_split` optional local `GEMINI_API_KEY` 4-round batch split), `run_mode` (`new_build` default | `upgrade_existing` | `surgical_fix`), `upgrade_targets` (default `all`, or comma-separated e.g. `head9axis,sift_align,rear_hair_gate,vbridger_mouth,web_studio_v6,psd2live_reexport,native_rgba`), `notify_session_id` (main Cindy session ID for loud HITL #1/#2 alerts with clickable `sessionUrl`), and `pipeline_dir` (auto-resolved via `{{env.live2d_pipeline}}`).

## Upstream Attribution & Licenses

This package bundles portable pipeline scripts and patches under **AGPL-3.0** and builds on two upstream projects. Retain [UPSTREAM-LICENSE.txt](../cindy/live2d-character-factory/UPSTREAM-LICENSE.txt) beside the package (full `CREDITS.md` and `LICENSE.txt` are also embedded inside `bundledAssets`):

- [Misakago/langcore-live2d-studio](https://github.com/Misakago/langcore-live2d-studio) — code & skill under **AGPL-3.0**. Its upstream sample character assets (`public/model/**`, licensed under **CC BY-NC-ND 4.0**) are **never** bundled here and are removed automatically during Stage 0 bootstrap before applying the engine-only patch.
- [tsunehimatoi/psd2live](https://github.com/tsunehimatoi/psd2live) — **GPL-3.0**. Official portable v3.9.1 binaries are fetched on demand from upstream GitHub Releases rather than redistributed inside the workflow JSON.
