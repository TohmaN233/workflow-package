# Live2D Character Factory 3.9.7 for Cindy

[中文](live2d-character-factory-cindy.zh-CN.md) · [Workflow bundle](../cindy/live2d-character-factory/live2d-character-factory.caw.json) · [Version and SHA-256](../cindy/catalog.json)

Build a 4K full-body or bust Live2D model from a portrait, add expressions and arm motions, or create a separate version with a different face, hairstyle or outfit.

## Updating to 3.9.7

In CAW, check for updates, select 3.9.7 and sync the toolkit in the environment check. Your local model bindings stay in place. Active runs keep their original workflow. If a large toolkit triggers an argument length error, update CAW to 1.3.1 or later.

Long per-part checklists for layer planning, backend sheets, art queues, visual audit and repair are consolidated into five bundled reference documents under `docs/*.md` (`layer_plan.md`, `backends_and_sheets.md`, `art_queue.md`, `visual_audit.md` and `repair_handbook.md`). Step and verifier prompts keep only the active step goals, bound inputs and on-demand doc pointers (reducing total workflow prompt text from ~301K to ~50K characters, ~83% smaller) and drop unused input bindings to prevent prompt snowballing across long repair loops.

Assembly detects light boot lining that hides a leg or sock while preserving the front rim and overlapping trouser hems. For full-body models, compare the reference, Web and PSD2Live shoe openings side by side in `arm_proportions.png`. Eye cuts preserve cool grey sclera shadows under the upper lashes to reduce gaps that expose skin. Paired base exports reuse static pixel checks when the inputs stay unchanged during that export while both players still render fresh frames.

Independent accessories follow the crown, face or torso based on their group and position. Web generates a nine-pose grid for each head attachment. PSD2Live logs the motion parameters each mesh inherits. Check turns, pitch, lean and return in both players using `ear_pairs.png`, then test visibility switches in playback.

Before a new character passes base model approval, you can replace a sheet directly in `sheets/<part>.png`. If the toolkit changes, a repair record goes missing or a partial cut would distort the head-to-body ratio, the workflow can recut the draft using the existing artwork. It saves the previous cut and settings in `.caw_art/previous_draft/` and archives obsolete repair records in `.caw_art/repair_history/`.

To resume an older draft, select the original run, use the latest workflow and restart at `stage3_cut_pixel_gate`. For a full recut, set `inputOverrides` to `{"draft_recut":"full"}`. Each run consumes this request once. Released models, derived characters, upgrade candidates and explicitly locked parts keep their protections. Pixel checks, both export targets, independent review and human approval still apply.

## Adaptive cutting in 3.9.3

The cutter measures each iris and lid separately and keeps the lip outline and teeth from the speaking expression. Headwear follows the fitted head, and continuous leg pixels remain visible below short skirts. Gemini batch repairs can use sheets from `sheets/` or `sheets/head_verified/`.

## Environment changes in 3.9.2

FFmpeg can sit beside the selected Python interpreter without activating the virtual environment. On macOS the workflow recognizes an installed PSD2Live.app. Automatic installation downloads PSD2Live 4.1.4 headless for your OS and architecture and verifies its SHA-256. For older projects keep the original runtime and algorithm plugins and check `losses` in the Web export report.

## Changes in 3.9.1

- **Target the missing artwork.** When the source lacks a required detail, the workflow sends just that sheet to the artist. It skips the second local repair attempt and trial cut. Alignment, masking and seam defects still use the existing artwork. Deterministic repair loops have a five-round limit and report unresolved dependencies.
- **Preserve the hairstyle.** Both queued and direct requests follow each side of the approved portrait. Jaw-shadow cleanup preserves faint strands outside the affected edge. A separate hairstyle version retains the original crown scale and placement references.
- **Review the moving model.** Reviewers check the assembled Web and PSD2Live views at playback scale. Isolated layers help locate a visible defect. A hidden contour alone does not trigger a redraw.
- **Keep poses on model.** New pose references carry over the character’s age, build and head-to-body proportions. Sleeve checks distinguish a stray edge from a designed opening. Gemini API requests use supported aspect ratios for two-cell sheets.

## Additional review and repair guidance

- **Batch Gemini API requests.** With `gemini_batch_split`, ten uncached drawings can take three requests when both hands share artwork and the first delivery is complete. One atlas holds four expression details. The next request returns two separate pose references, and the third returns four separate hand views. Review each view by content and retry missing views individually. Asymmetric hands use separate batches for each side. Gemini ACP keeps its existing dispatch behavior.
- **Compare raised and resting hands.** Check the relaxed hand, palm and back at a fixed zoom in `hand_size_pairs.png`. The `handProfiles` section of `paired_review.json` records wrist width, occupied palm width and visible area. A spread thumb contributes to the measured width. Check the wave, hand-over-heart pose and return for a projecting wrist edge, pinching or a sudden change in scale.
- **Keep expressions in character.** Use the approved portrait and the age, mouth and makeup details in `style_anchor`. Natural lips use the neutral mouth’s line color. Explicit makeup choices take precedence. After changing a shared mouth layer, check every expression that uses it.
- **Check run permissions.** Production nodes that work across directories request `global_readwrite` and `bypassPermissions` by default. The run and Cindy host still limit effective access. Independent review stays read-only and users retain approval decisions.

- **Check ear movement.** The rig uses face dimensions to move separate ears for every hairstyle. After the first export and relevant repairs, compare 16 poses in `deliverables/ear_pairs.png` across Web and PSD2Live. Check partial turns, diagonals, body movement and the return to rest for gaps, double contours and excess skin. Report any hidden or unavailable views.
- **Check proportions before review.** Compare the approved figure, Web and PSD2Live at the same height. Check the chin, shoulders, collar and hair silhouette in `head_shoulders.png`, then compare cuffs, fingertips and palm width.
- **Reuse verified work.** When resuming a repair, the worker checks the current candidate folder and ticket before editing. After an export failure the workflow can reuse a verified cut when the ticket, source and parts still match. With intact artwork, check placement and binding first. New ear repair tickets track deformation changes. Independent review still uses the current rendered frames.
- **Fit fingers through the bend.** The art brief specifies a front-facing little finger that follows the palm. A local preview compares the single curl, paired curl, V sign and fist. The fitter checks the knuckle end of the seam as well as the centre.
- **Keep the repair on the same ticket.** If a method fails, the next step reuses the diagnosis and completed edits. It can reshape a cropped layer with local tools or redraw the affected pad through the selected image backend when anatomy is missing. Both players still go through independent review before human approval.
- **Find pending decisions in CAW.** Open the CAW pending indicator or the task page to review a candidate. The workflow no longer sends a separate message before each approval gate.
- **Get a review alert.** Set `notify_session_id` to request one message if the final comparison exhausts the available candidates and the queue stops. Delivery requires access to the session tool. Subscribe to CAW's `run.settled` event to track other interruptions.

## Editing an existing character

- **Keep the original.** Choose `modify_existing`, enter the approved character directory and specify which parts may change. A sibling directory gets a suffix such as `_Ver001`. Studio also displays the version. Approval applies only to the new version.
- **Fit a new outfit.** For a long-sleeved design, choose `edit_scope=outfit` and `edit_method=redraw`, supply the reference and select the bodice plus both sleeve segments on each affected side. Set `edit_version` to a name such as `VerGALA` to distinguish this version in Studio. Hand poses keep their original palms and fingers.
- **Check the armholes.** The planner records which sides require continuous opaque fabric in `closed_armholes` in `work/upgrade_plan.json`. Where the old torso would show through, the assembler lines the bodice with fabric from the same sleeve. Sheer fabric, bare shoulders and intentional openings stay open. For a notch confined to the upper sleeve, the workflow tries a local repair with existing fabric when safe.
- **Check motion in both players.** Plan the boundaries between the torso, shoulders and sleeves before separating layers. Compare the resting pose, partial lift, peak and return. Check for shoulder drift, sleeve notches and stray lines moving with the upper arm. Finger repairs reuse the source plates. Review a closed fist, the V sign and individual finger control.
- **Recover an interrupted edit.** Confirm the previous worker has stopped and verify the candidate, ticket and saved changes. Resume the original run at the interrupted node. Reuse verified finger alignment when available. The workflow allows up to 200 steps across batches and retains independent review and human approval.

### Compatibility notes for existing projects

- **Transparent layers.** [Nano Banana 3 supports transparent backgrounds](https://antigravity.google/blog/nano-banana-3/). With Gemini ACP, the workflow requests an original transparent PNG and checks the actual alpha channel. If the delivered image is fully opaque, it first tries to remove a uniform green or magenta background locally. When that is unsafe, eligible artwork gets at most one solid-background request on the same provider within the retry budget. A reviewer checks the result before acceptance. A 503, missing output, permission or quota error, or unknown request outcome never triggers this fallback. A translucent veil still requires real transparency.
- **Costume layers.** Keep an independent vest in `jacket_torso` aligned with `upper_zone`. The cutter places it in front of `dress_bodice`. If it was omitted, a repair can use the bound artwork and its acceptance receipt, then check pixels, position, visibility and drawing order without buying another image.
- **If originals keep arriving as JPEGs**, check that the art lane uses the intended Antigravity ACP plugin. Update that plugin and the [Antigravity CLI](https://antigravity.google/docs/cli/reference/) if outdated, then check the original file in a fresh session. A flattened preview alone cannot establish what the tool delivered.

## Incremental review

The first independent review covers every comparison sheet. After a repair, the reviewer checks the reported area, related motions, changed evidence and full-body samples. For example, a right wrist repair brings back the right arm and two-hand motions. Changes to a left-hand image, expression label or related control also bring that group back into review.

After a clothing or arm repair, check `visual_review.inspect` and `visual_review.reuse` in the candidate's `review.json`. If the rig, locked layers, controls and comparison sheets still match, the reviewer may reuse verified expression and blink results. Both players still get spot checks for the neutral face, blinking and gaze. Reviewers check the arms, joints, fingers and clothing overlaps in detail.

Only explicit approvals for unchanged evidence from the same candidate carry over. Missing or mismatched review records and unclear repair scopes trigger a full review. Automated checks still cover both players, and you retain final approval.

Independent batches with confirmed corrections can use two lanes in the original queue when memory and generation slots permit. Requests with unknown outcomes stay on hold.

## Install

1. Enable C(indy)AW (`c-agent-workflow`) in Cindy. Download the JSON above and import it. Existing installations can update from the catalog and retain local model bindings.
2. Choose models for art direction, engineering and independent visual review. The default art route needs Antigravity Gemini ACP with built-in image generation. The reviewer must be able to inspect images. The bundle excludes personal model routes, local paths, credentials and character art.
3. Run the CAW environment check. The pipeline uses Python 3.10+, Pillow, NumPy, SciPy, psd-tools, FFmpeg and Chrome, Edge or Chromium for visual comparisons. OpenCV handles layer registration, hand fitting and visual checks. CAW reuses installed PSD2Live runtimes or downloads 4.1.4 on demand. CAW Studio ships prebuilt with its corresponding sources. Normal use requires neither a checkout of the upstream Studio nor a Node.js installation.

## Choose a task

Set `workspace_dir` to a separate directory for each character and describe the work in `character_brief`. Supply `reference_images` for new characters.

| Goal | `run_mode` | Other inputs |
| --- | --- | --- |
| Start from an illustration | `new_build` | Choose `auto`, `bust` or `full_body_4k` for `scope` |
| Extend an approved model | `extend` | Set `upgrade_targets` to `expressions`, `arms` or `expressions,arms` |
| Upgrade an existing model or add detail | `upgrade_existing` | For extra layers, request `detail` and describe the movement or occlusion |
| Edit a face, outfit or selected layers in a new version | `modify_existing` | Use `edit_scope=face` and `edit_method=restore_portrait` for a full face. For a supplied outfit, use `outfit` and `replace_layers` with a manifest in `edit_files` |
| Repair the existing character in place (legacy) | `surgical_fix` | Identify the affected part and frame |
| Review a staged candidate | `review_candidate` | Use the original character workspace |

Approve the static artwork first and the basic Live2D model next. Upgrades reuse approved parts and recover missing layers from existing sources where possible. You can request either extension on its own. When both are selected, independent batches can run in parallel. The workflow exports one combined candidate for independent review and asks you to approve both sections in one step. For an in-place extension, approval archives the previous model and switches the local version. A separate edit keeps the original in its own directory. Pending reviews remain open until you respond.

To return a candidate, describe the expression or gesture, which side is affected and what should change. You can submit several corrections together. The workflow identifies the affected layers and checks their locks before editing. Color discrepancies use local adjustments. Review checks for an actual change. Updating the candidate or the original invalidates the old approval.

## Image generation and resource limits

The default `image_backend=builtin_rgba` requests PNGs with real transparency through Gemini ACP. Set `art_workers=1` for a single worker. The default limit is two. Workers skip verified cache hits, can group compatible small parts into two or four cells, and retry rejected cells individually. Memory pressure and rate limits reduce concurrency. Image review passes text findings between batches. Cutting, PSD creation, native export and automated rendering run serially. Matching, verified exports can be reused.

Select `gemini_batch_split` for Gemini API layer splitting and batched extension artwork. The package includes the rear-hair check for full-image splits. Use a local `GEMINI_API_KEY` or pass a private file through `gemini_env_file`. CAW remembers the file path on that computer. The helper `scripts/run_gemini_batch_split.py --check-only` checks configuration. Verify available quota separately. Other choices include built-in GPT image generation (`gpt_rgba`), OpenAI API (`openai_api_rgba`), connected media providers (`cindy_media_rgba`) and explicit chroma keying (`builtin_chroma`).

## Motion and review

An accepted wave unlocks the palm, curled fingers and thumb. The hand-over-heart pose unlocks the back of the hand. With `left_hand_mode=auto`, similar hands can share mirrored art. Choose `separate` for asymmetric clothing or markings. Continuous wrist poses keep the original cuffs. Check both hand-over-heart motions in both players. The moving hand and forearm should stay in front of the opposite arm on the way up and down. Use `hand_size_pairs.png` to compare resting, open and back-of-hand views at a fixed zoom. When both players confirm an overlong resting hand, the workflow can scale that view about the wrist while preserving the original art, raised poses and finger rig. After correction, the hand lengths must agree within 5% in both players.

Moving a wrist anchor keeps the approved choice of mirrored or separate hand art. If an older installer overwrote that choice, the workflow checks the candidate, source images and saved checksums before restoring the exact plan. It then fits both hands again and requests a fresh review using the same artwork. If the evidence conflicts or the same inputs fail again, the workflow keeps the candidate and reports the reason. Only a confirmed wait for a render slot returns to the render queue.

Independent review compares the Web and native players for expression labels, eyelid transitions, wrist alignment, isolated finger motion and return to rest. CAW Studio offers a nine-direction head control, parameter sliders, expression and gesture presets, and optional local face and two-hand tracking. Matching previews reuse the local server and its directory index. Updating Studio leaves existing PSD and MOC3 files intact. To carry the corrections into native files, export from the original assets and review again. Native models depend on the host to supply tracking parameters.

Studio masks the old horizontal fill along the inside of each upper arm at texture load. The PSD exporter applies the same correction to the export copy. Source artwork and bone positions stay intact. Reload Studio to see the change on an existing model. Previously exported native files need a fresh export. New cuts preserve the drawn shoulder silhouette. The last two rows of `both_hands.png` show each underarm in both players at mid-lift and peak wrist turn.

A transient Windows lock on a local status file or review image gets up to five retries. Browser and native worker cleanup runs after the child process exits. A persistent cleanup lock raises a warning and preserves the actual review result. A failed visual check still blocks approval. These retries never submit an image-generation request.

## Credits and licenses

The toolkit ships under [AGPL-3.0](../cindy/live2d-character-factory/UPSTREAM-LICENSE.txt) with `CREDITS.md` and `LICENSE.txt`. Individual components retain their respective licenses.

- [LangCore Live2D Studio](https://github.com/Misakago/langcore-live2d-studio) supplies selected rendering, physics, parameter mapping and layer splitting code. Upstream demo characters and artwork are excluded.
- [PSD2Live](https://github.com/tsunehimatoi/psd2live) handles PSD, Cubism and player exports. It is downloaded on demand.
- [img2live2d-skill](https://github.com/youngstudent2/img2live2d-skill) informed layer planning, expression coverage and review design.
- [MediaPipe](https://github.com/google-ai-edge/mediapipe) provides optional face and hand tracking. The runtime and models are fetched on demand.
