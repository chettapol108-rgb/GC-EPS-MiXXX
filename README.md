# GC-Order-Adjustment

## Normal recovery: Receiver fallback after failed Donors (2026-12-29)

Later outputs still finish their original mappings first. Recovery fills only their remaining empty frames using the failed output's Donors in ascending MIX_slot order; when those run out, it uses that failed output's Receiver jobs from highest MIX_slot to lowest. Transferred Receiver jobs become Donors of their new target, with original ref_filename/ref_slot preserved. Remaining Receiver jobs stay in their original frames without compaction. If all jobs are transferred, absorbed_empty skips creating/retrying that output. Existing state/detail/Plan sync, save-order numbering, and retry bounds remain unchanged.

The production change only extends the existing recovery queue. Tests were added/updated for partial Receiver fallback and complete absorption, but were NOT run under AGENTS.md. Runtime and Illustrator/NAS validation remain pending.

## Normal: number deferred saves in execution order (2026-12-29)

After a recoverable save failure, unfinished output groups are reordered so later sheets run first and the failed receiver retries at the end. Their MIXED suffixes are regenerated in that order; completed EPS files are never renamed. The failed receiver keeps its original Receiver frames, while remaining Donors are packed into its lowest empty frames in their existing order. The next receiver's original mappings remain protected.

Internal state now includes template_source to preserve receiver identity after renumbering. The reader accepts legacy 14-column fixed-number state; new state has 15 columns. Detail and Plan keep their existing headers and follow the updated names/slots. Retry bounds use receiver source paths rather than changing output indices. A completed legacy output with numbering gaps stops renumbering instead of changing existing results. State/detail/Plan writes are sequential, not an atomic transaction.

Tests were updated for renumbering, retry packing, legacy state and repeated failures but were NOT run: AGENTS.md requires an explicit user test instruction. Real Illustrator/NAS behavior is unverified.

## Normal: number deferred saves in execution order (2026-12-29)

After a recoverable save failure, unfinished output groups are reordered so later sheets run first and the failed receiver retries at the end. Their MIXED suffixes are regenerated in that order; completed EPS files are never renamed. The failed receiver keeps its original Receiver frames, while remaining Donors are packed into its lowest empty frames in their existing order. The next receiver's original mappings remain protected.

Internal state now includes template_source to preserve receiver identity after renumbering. The reader accepts legacy 14-column fixed-number state; new state has 15 columns. Detail and Plan keep their existing headers and follow the updated names/slots. Retry bounds use receiver source paths rather than changing output indices. A completed legacy output with numbering gaps stops renumbering instead of changing existing results. State/detail/Plan writes are sequential, not an atomic transaction.

Tests were updated for renumbering, retry packing, legacy state and repeated failures but were NOT run: AGENTS.md requires an explicit user test instruction. Real Illustrator/NAS behavior is unverified.

## Normal recovery: keep the next plan, then add failed Donors (2026-12-29)

After a missing/zero-byte save failure, later unfinished outputs keep every existing Receiver and Donor mapping. Only their empty slots receive extra Donor rows from the failed output, ordered by that output's MIX_slot ascending. Failed Receiver rows are not redistributed. Unused Donors and Receivers remain in the failed output for its existing bounded retry/resume. State, detail and Plan sync remain unchanged.

A returned Donor may reference the next receiver's own original EPS at a different frame. Those original objects are held through clearing and transferred from the open document; this avoids opening the same source twice and does not compact retained jobs. ref_slot always stays the original source frame. Normal 133 checks and all five save-recovery scenarios pass, along with resume/CSV/save diagnostics suites. Illustrator/NAS validation and the cause of error 8700 remain untested/unfixed.

## Normal recovery: keep the next plan, then add failed Donors (2026-12-29)

After a missing/zero-byte save failure, later unfinished outputs keep every existing Receiver and Donor mapping. Only their empty slots receive extra Donor rows from the failed output, ordered by that output's MIX_slot ascending. Failed Receiver rows are not redistributed. Unused Donors and Receivers remain in the failed output for its existing bounded retry/resume. State, detail and Plan sync remain unchanged.

A returned Donor may reference the next receiver's own original EPS at a different frame. Those original objects are held through clearing and transferred from the open document; this avoids opening the same source twice and does not compact retained jobs. ref_slot always stays the original source frame. Normal 133 checks and all five save-recovery scenarios pass, along with resume/CSV/save diagnostics suites. Illustrator/NAS validation and the cause of error 8700 remain untested/unfixed.

## Normal Plan CSV: source frame numbers (2026-12-29)

Plan reports now use `MIX_filename,MIX_slot,ref_filename,ref_slot,role`. `MIX_slot` is the former destination `slot`; `ref_slot` is the 1-based original frame in `ref_filename`, for both Receiver and Donor rows. Empty rows have blank references. Scan and recovery report writes use this same layout. State/detail formats and the movement plan are unchanged; existing report files are updated on the next normal Scan/Mix write, not by a separate migration.

## Normal Plan CSV: source frame numbers (2026-12-29)

Plan reports now use `MIX_filename,MIX_slot,ref_filename,ref_slot,role`. `MIX_slot` is the former destination `slot`; `ref_slot` is the 1-based original frame in `ref_filename`, for both Receiver and Donor rows. Empty rows have blank references. Scan and recovery report writes use this same layout. State/detail formats and the movement plan are unchanged; existing report files are updated on the next normal Scan/Mix write, not by a separate migration.

## Normal: continue after missing/zero-byte save failures (2026-12-28)

Normal checks that saveAs produced an existing, nonempty EPS without reopening it. Only a SAVE_EPS failure with no output or a zero-byte output is deferred: close the failed document, remove its zero-byte output, and redistribute pending work into later unfinished outputs. Failed output frames enter the queue from last to first. A receiver's own pending jobs are restored in their original frames before incoming work, avoiding local compaction or opening a source twice. Source references always point to original EPS files. Completed outputs and their mappings are excluded.

Any remaining failed sheet gets one retry at the end of the run. Persistent failures stay pending/failed for resume; the result shows Pending EPS and Incomplete, not a clean success. A sheet emptied by redistribution uses absorbed_empty and is skipped without claiming an EPS was saved. Nonzero output errors, copy errors, CSV errors and cleanup errors still stop the run. This does not fix Illustrator error 8700 itself.

State, five-column detail and the Plan report now track the current plan. Internal layer_config adds a recovery marker when mappings change; original-plan validation remains strict and recovery plans still require unique, complete source-piece mapping and unchanged sources. State commits first; the two reports follow, and resume refreshes them from state. These writes are not one atomic transaction: a CSV error stops the run and reports may temporarily lag. Close CSVs in Excel before running.

Mock validation: save-recovery-tests covers thrown/zero-byte/repeated saves, retry bounds, completed later outputs, resume, all original jobs and matching CSVs. Normal regression remains 133 checks; resume/CSV/save diagnostics suites pass. Real Illustrator/NAS and the original cancelled-save cause remain untested.

## Resume and automatic recovery — Normal / L007 (2026-12-28)

The plan panel keeps the separate Scan and Mix buttons. Select `ต่อจากแผนเดิมที่พบ` to enable Mix for a readable plan with unfinished outputs, or `Scan และเริ่มแผนใหม่` to enable Scan. Folder edits, Browse, frame-size changes and run completion refresh the controls. Normal's existing optional Scan→Mix checkbox remains available.

Mix loads the complete original mapping and Plan ID. Normal trusts all-slot `saved/saved_empty`; L007 trusts `verified/verified_empty`. Completed outputs are skipped without checking their existence, size or contents. Every other output is rebuilt in full from unchanged originals; any existing unfinished EPS is archived first. Source size/modification time is checked for sources needed by pending outputs; a mismatch stops and requires choosing a new Scan. This does not detect edits preserving both metadata values.

Recovery reads and validates the current authoritative CSV first (`MiXXX_state.csv` for Normal, `MiXXX_L007_detail.csv` for L007). If missing or invalid, it tries a valid `.bak`; a conflicting known Plan ID is rejected. `.tmp` is never promoted. Recovery files go into `Destination/backup/<unique attempt>/`; when restoring, the root `.bak` remains available until its rename back to the authoritative CSV succeeds. If neither candidate is usable, processing stops and asks for a new Scan. Normal's readable detail and Plan report are not recovery authorities.

New Scan archives this mode's old state/detail/Plan CSVs and their `.tmp/.bak` companions; it keeps old EPS output folders and the other mode's CSVs. Backup copies every selected file and checks byte size before removing originals, preserves relative subfolders, and attempts to restore removed originals if a later removal fails. Backup failures stop before creating a new plan or replacing the unfinished EPS. Do not run multiple writers against one Destination.

The `backup` directory is hidden through a temporary Windows Script Host VBScript helper, following the [Adobe community's folder-hiding approach](https://community.adobe.com/questions-652/extendscript-create-hidden-folder-785559). It uses filesystem attributes directly, without constructing shell commands. Failure or no response stops before moving originals. The local sandbox denied the attempted real helper check; Illustrator `File.execute`, Windows Script Host availability, ScriptUI and NAS behavior still need user testing. Automated tests were stopped at the user's request.

## Resume and automatic recovery — Normal / L007 (2026-12-28)

The plan panel keeps the separate Scan and Mix buttons. Select `ต่อจากแผนเดิมที่พบ` to enable Mix for a readable plan with unfinished outputs, or `Scan และเริ่มแผนใหม่` to enable Scan. Folder edits, Browse, frame-size changes and run completion refresh the controls. Normal's existing optional Scan→Mix checkbox remains available.

Mix loads the complete original mapping and Plan ID. Normal trusts all-slot `saved/saved_empty`; L007 trusts `verified/verified_empty`. Completed outputs are skipped without checking their existence, size or contents. Every other output is rebuilt in full from unchanged originals; any existing unfinished EPS is archived first. Source size/modification time is checked for sources needed by pending outputs; a mismatch stops and requires choosing a new Scan. This does not detect edits preserving both metadata values.

Recovery reads and validates the current authoritative CSV first (`MiXXX_state.csv` for Normal, `MiXXX_L007_detail.csv` for L007). If missing or invalid, it tries a valid `.bak`; a conflicting known Plan ID is rejected. `.tmp` is never promoted. Recovery files go into `Destination/backup/<unique attempt>/`; when restoring, the root `.bak` remains available until its rename back to the authoritative CSV succeeds. If neither candidate is usable, processing stops and asks for a new Scan. Normal's readable detail and Plan report are not recovery authorities.

New Scan archives this mode's old state/detail/Plan CSVs and their `.tmp/.bak` companions; it keeps old EPS output folders and the other mode's CSVs. Backup copies every selected file and checks byte size before removing originals, preserves relative subfolders, and attempts to restore removed originals if a later removal fails. Backup failures stop before creating a new plan or replacing the unfinished EPS. Do not run multiple writers against one Destination.

The `backup` directory is hidden through a temporary Windows Script Host VBScript helper, following the [Adobe community's folder-hiding approach](https://community.adobe.com/questions-652/extendscript-create-hidden-folder-785559). It uses filesystem attributes directly, without constructing shell commands. Failure or no response stops before moving originals. The local sandbox denied the attempted real helper check; Illustrator `File.execute`, Windows Script Host availability, ScriptUI and NAS behavior still need user testing. Automated tests were stopped at the user's request.

## Normal: readable detail and internal state (2026-12-28)

`MiXXX_detail.csv` now contains only output frames and five columns: `MIX_filename,slot,OID,status,update_time`. It uses output basenames, physical 1-based slots, UTF-8 BOM, and the same OIDs/status/timestamps as the internal state. Keep OID as text when importing into Excel to retain leading zeros. The view is refreshed after each state update; edits to this report do not change the Mix plan.

Normal keeps the existing 14-column mapping/validation data in `MiXXX_state.csv`. Do not edit this file. Mix reads and validates state, while `MiXXX_Plan-<run id>.csv` remains the readable source-reference snapshot. Run Scan again after updating; legacy detail alone cannot start Mix. L007 is unchanged.

Close the readable detail in Excel before Scan/Mix if Excel locks it. A view-write failure stops processing; state may already be committed while the readable view is still older. Existing temp/backup recovery guards remain enabled. Tests: 133 Normal mock checks and both-module CSV helper checks pass; real Illustrator/Excel/NAS validation remains pending.

## Normal: readable detail and internal state (2026-12-28)

`MiXXX_detail.csv` now contains only output frames and five columns: `MIX_filename,slot,OID,status,update_time`. It uses output basenames, physical 1-based slots, UTF-8 BOM, and the same OIDs/status/timestamps as the internal state. Keep OID as text when importing into Excel to retain leading zeros. The view is refreshed after each state update; edits to this report do not change the Mix plan.

Normal keeps the existing 14-column mapping/validation data in `MiXXX_state.csv`. Do not edit this file. Mix reads and validates state, while `MiXXX_Plan-<run id>.csv` remains the readable source-reference snapshot. Run Scan again after updating; legacy detail alone cannot start Mix. L007 is unchanged.

Close the readable detail in Excel before Scan/Mix if Excel locks it. A view-write failure stops processing; state may already be committed while the readable view is still older. Existing temp/backup recovery guards remain enabled. Tests: 133 Normal mock checks and both-module CSV helper checks pass; real Illustrator/Excel/NAS validation remains pending.

## Normal: readable Scan plan (2026-12-28)

After successful scanning, planning and detail commit, Normal writes `Destination/MiXXX_Plan-<Scan run id>.csv`. It contains `MIX_filename,slot,ref_filename,role`, one row per physical output frame. Paths are full native paths to distinguish identical names in subfolders. `Receiver` means retained artwork (including full-file copies), `Donor` means incoming artwork, and `Empty` has a blank reference. Slots start at 1. The report uses UTF-8 with BOM and normal CSV quoting for Excel, including Thai filenames.

The report is a snapshot for users, not a Mix input. Mix continues using MiXXX_detail.csv and never updates the readable report. `WRITE_PLAN_CSV` is logged in debug/master; a report write error stops Scan and prevents Auto Mix. A detail plan may already be committed in that case. No history or JSONL is created. Normal tests: 125 mock checks pass; real Illustrator/Excel/NAS validation remains pending.

## Normal: readable Scan plan (2026-12-28)

After successful scanning, planning and detail commit, Normal writes `Destination/MiXXX_Plan-<Scan run id>.csv`. It contains `MIX_filename,slot,ref_filename,role`, one row per physical output frame. Paths are full native paths to distinguish identical names in subfolders. `Receiver` means retained artwork (including full-file copies), `Donor` means incoming artwork, and `Empty` has a blank reference. Slots start at 1. The report uses UTF-8 with BOM and normal CSV quoting for Excel, including Thai filenames.

The report is a snapshot for users, not a Mix input. Mix continues using MiXXX_detail.csv and never updates the readable report. `WRITE_PLAN_CSV` is logged in debug/master; a report write error stops Scan and prevents Auto Mix. A detail plan may already be committed in that case. No history or JSONL is created. Normal tests: 125 mock checks pass; real Illustrator/Excel/NAS validation remains pending.

## CSV locked during Scan/Mix (2026-12-28)

Both modules now log CSV updates as `CSV_COMMIT`. If another app blocks CSV replacement, processing stops with the file error and a request to close the CSV. A failed update removes only the temporary file created by that attempt when the original is safe; failed rollback keeps `.tmp/.bak` for manual recovery. Existing recovery files are never deleted automatically.

The script cannot prevent Excel or another app from opening the CSV. Close it while Scan/Mix runs. If Mix has already started before it stops, keep its outputs and logs, then Scan again before Mix; the workflow does not resume a partly processed CSV. This change does not fix Illustrator's separate `SAVE_EPS` cancellation. Checks use mocks; Excel/NAS locking still needs a real run.

## Normal: full copies first, busiest targets and lightest sources (2026-12-26)

The planner puts all full-input copies first, in their original source order. It then ranks partial inputs by occupied count, largest first. Targets come from the front and sending files from the back; ties use the existing source index, so equally occupied targets use the earlier path and sending files use the later path first. Only an index list is sorted: source sheets, CSV identities and original frame numbers stay unchanged. Sending files still give up their highest remaining occupied frame, and retained jobs never compact.

Scan and Mix use this same planner. Existing CSV format, full copy/save routines, MIXED numbering and Auto Mix are unchanged; run Scan again to replace an old ordering plan. Equal-capacity sheets reach the minimum output count; unequal capacities still prioritize occupied count and do not guarantee that minimum. Checks: 114 Normal mock checks, including 64 equal-capacity count combinations and a full Scan→Mix ordering test; real Illustrator/NAS performance is untested.

## Normal: full copies first, busiest targets and lightest sources (2026-12-26)

The planner puts all full-input copies first, in their original source order. It then ranks partial inputs by occupied count, largest first. Targets come from the front and sending files from the back; ties use the existing source index, so equally occupied targets use the earlier path and sending files use the later path first. Only an index list is sorted: source sheets, CSV identities and original frame numbers stay unchanged. Sending files still give up their highest remaining occupied frame, and retained jobs never compact.

Scan and Mix use this same planner. Existing CSV format, full copy/save routines, MIXED numbering and Auto Mix are unchanged; run Scan again to replace an old ordering plan. Equal-capacity sheets reach the minimum output count; unequal capacities still prioritize occupied count and do not guarantee that minimum. Checks: 114 Normal mock checks, including 64 equal-capacity count combinations and a full Scan→Mix ordering test; real Illustrator/NAS performance is untested.

## Normal: take donor frames from the end, keep retained positions (2026-12-26)

Donor files keep their existing source-path order. Within each donor, Mix takes the highest occupied frame number first, skipping empty frames. Each target fills its actual empty frames from first to last. Existing jobs remain in their original frames; Normal no longer compacts retained jobs to the left, so a final partial output may have leading or internal empty frames.

Scan CSV mappings and Mix both use those physical frame numbers. CSV `filled` updates split at gaps so they affect only incoming frames. Old forward-donor or compacted mappings are rejected: run Scan again before Mix. Full-input direct copying, MIXED filenames, Auto Mix, pre-save clearing checks and no output reopening remain unchanged. `node tests/a1-dev-tests.js --csv-mix` passes 104 mock checks; real Illustrator/EPS validation is pending.

## Normal: take donor frames from the end, keep retained positions (2026-12-26)

Donor files keep their existing source-path order. Within each donor, Mix takes the highest occupied frame number first, skipping empty frames. Each target fills its actual empty frames from first to last. Existing jobs remain in their original frames; Normal no longer compacts retained jobs to the left, so a final partial output may have leading or internal empty frames.

Scan CSV mappings and Mix both use those physical frame numbers. CSV `filled` updates split at gaps so they affect only incoming frames. Old forward-donor or compacted mappings are rejected: run Scan again before Mix. Full-input direct copying, MIXED filenames, Auto Mix, pre-save clearing checks and no output reopening remain unchanged. `node tests/a1-dev-tests.js --csv-mix` passes 104 mock checks; real Illustrator/EPS validation is pending.

## Normal: optional Scan then Mix (2026-12-26)

The Normal dialog has an unchecked `Mix ต่อทันทีเมื่อ Scan สำเร็จ` checkbox below Destination. Check it and click Scan to run Mix immediately after Scan succeeds and cleanup finishes. The Scan summary alert is skipped; only the final Mix result or error is shown. An unsuccessful Scan does not start Mix. While running, the checkbox and action buttons are disabled, including between the two phases. Manual Start [ Mix ] still runs once. Each phase retains its separate Scan/Mix logs, and full inputs still use the direct-copy path during Mix. The choice lasts only while this dialog remains open.

`node tests/a1-dev-tests.js --csv-mix` passes 90 mock checks; the real Illustrator ScriptUI layout remains untested.

## Normal: optional Scan then Mix (2026-12-26)

The Normal dialog has an unchecked `Mix ต่อทันทีเมื่อ Scan สำเร็จ` checkbox below Destination. Check it and click Scan to run Mix immediately after Scan succeeds and cleanup finishes. The Scan summary alert is skipped; only the final Mix result or error is shown. An unsuccessful Scan does not start Mix. While running, the checkbox and action buttons are disabled, including between the two phases. Manual Start [ Mix ] still runs once. Each phase retains its separate Scan/Mix logs, and full inputs still use the direct-copy path during Mix. The choice lasts only while this dialog remains open.

`node tests/a1-dev-tests.js --csv-mix` passes 90 mock checks; the real Illustrator ScriptUI layout remains untested.

## Normal: copy full inputs without opening them in Mix (2026-12-26)

Scan still opens every EPS to determine occupancy. Both Scan and Mix log `Action=COPY_FULL` for inputs with every frame occupied, and `Action=MIX` for the rest. During Mix, a full input is copied directly to its numbered `-MIXED-XX.eps` output without opening it in Illustrator or applying `afterMove`. The copy preserves the original file's bytes and layer states; partial inputs still use the normal open/transfer/save workflow.

Before copying, Mix checks that the source exists and its size/modification time match the Scan's `source_signature`. Missing/changed sources require a fresh Scan. Existing outputs are rejected; copy failures or unequal file sizes stop with `failed`, while successful copies count as saved and end with CSV status `saved`. Both logs contain `SKIP | OPEN_EPS` and `START/PASS | COPY_EPS`. CSV schema and numbering are unchanged. A failed copy may leave an incomplete output that must be inspected before retrying. Size/time checks do not detect replacements preserving both values.

Checks: `node tests/a1-dev-tests.js --csv-mix` passes 79 mock checks; `node tests/csv-detail-tests.js` passes for both modules. Real Illustrator/NAS performance remains untested. Earlier review findings about cleanup and logging failures are outside this change.

## Normal: copy full inputs without opening them in Mix (2026-12-26)

Scan still opens every EPS to determine occupancy. Both Scan and Mix log `Action=COPY_FULL` for inputs with every frame occupied, and `Action=MIX` for the rest. During Mix, a full input is copied directly to its numbered `-MIXED-XX.eps` output without opening it in Illustrator or applying `afterMove`. The copy preserves the original file's bytes and layer states; partial inputs still use the normal open/transfer/save workflow.

Before copying, Mix checks that the source exists and its size/modification time match the Scan's `source_signature`. Missing/changed sources require a fresh Scan. Existing outputs are rejected; copy failures or unequal file sizes stop with `failed`, while successful copies count as saved and end with CSV status `saved`. Both logs contain `SKIP | OPEN_EPS` and `START/PASS | COPY_EPS`. CSV schema and numbering are unchanged. A failed copy may leave an incomplete output that must be inspected before retrying. Size/time checks do not detect replacements preserving both values.

Checks: `node tests/a1-dev-tests.js --csv-mix` passes 79 mock checks; `node tests/csv-detail-tests.js` passes for both modules. Real Illustrator/NAS performance remains untested. Earlier review findings about cleanup and logging failures are outside this change.

## Log filenames (2026-12-26)

Both `mix-normal.js` and `mix-l007.js` write `Destination/logs/<Scan or Mix>-<run id>-debug.txt` and `<Scan or Mix>-<run id>-master.txt`. For example: `Scan-1798190373420-debug.txt` and `Mix-1798190373420-master.txt`. Each run uses its own run ID. Existing logs are left untouched; older filename descriptions below are historical.

## Log filenames (2026-12-26)

Both `mix-normal.js` and `mix-l007.js` write `Destination/logs/<Scan or Mix>-<run id>-debug.txt` and `<Scan or Mix>-<run id>-master.txt`. For example: `Scan-1798190373420-debug.txt` and `Mix-1798190373420-master.txt`. Each run uses its own run ID. Existing logs are left untouched; older filename descriptions below are historical.

## No JSONL output (2026-12-26)

`mix-normal.js` and `mix-l007.js` no longer create or write `Frame Data.jsonl`. Existing JSONL files are left untouched. EPS output, detail CSV, debug logs and Master logs remain enabled. Frame Data descriptions below document earlier behavior.

## No JSONL output (2026-12-26)

`mix-normal.js` and `mix-l007.js` no longer create or write `Frame Data.jsonl`. Existing JSONL files are left untouched. EPS output, detail CSV, debug logs and Master logs remain enabled. Frame Data descriptions below document earlier behavior.

## Detail CSV only (2026-12-26)

`mix-normal.js` uses only `MiXXX_detail.csv`; `mix-l007.js` uses only `MiXXX_L007_detail.csv`. Scan and Mix no longer create, read, update or require their `_history.csv` files. Existing history files are left untouched. Detail validation, external-edit detection and temporary/backup replacement guards remain enabled. Older history descriptions below apply to historical DEV versions.

Run `node tests/csv-detail-tests.js` for both modules and `node tests/a1-dev-tests.js --csv-mix` for the Normal workflow (63 checks). Illustrator/NAS validation remains pending.

## Detail CSV only (2026-12-26)

`mix-normal.js` uses only `MiXXX_detail.csv`; `mix-l007.js` uses only `MiXXX_L007_detail.csv`. Scan and Mix no longer create, read, update or require their `_history.csv` files. Existing history files are left untouched. Detail validation, external-edit detection and temporary/backup replacement guards remain enabled. Older history descriptions below apply to historical DEV versions.

Run `node tests/csv-detail-tests.js` for both modules and `node tests/a1-dev-tests.js --csv-mix` for the Normal workflow (63 checks). Illustrator/NAS validation remains pending.

## Normal — save without reopening outputs (2026-12-25)

`mix-normal.js` saves each output EPS and closes it without reopening or verifying the saved file, including full inputs and the final partial sheet. Pre-save checks and configured layer states remain enabled; source files are closed without saving changes. CSV output statuses finish as `saved` / `saved_empty`. `Frame Data.jsonl` records a `saved` snapshot with every frame's bounds and occupancy from memory, not from rereading the EPS. Logs and error counters report `Saved EPS`, not `Verified EPS`. Historical DEV sections below describe earlier behavior.

Run `node tests/a1-dev-tests.js --csv-mix`: 62 mock checks pass. Saved-file integrity and Illustrator performance have not been tested; a successful save is not a post-save verification. Output naming remains `DATE-SHOP-SKU-MIXED-01.eps`, numbered across the run.

## DEV 0.1.11 — clear consumed jobs before compaction (2026-12-21)

Previously, a partially consumed donor reopened as the next output could retain its first job if the group contained hidden/locked descendants: ordinary blank clearing preserved that group, then compaction moved another job onto it. Consumed jobs now use the same whole-job removal as donor cuts, including descendants already copied to an earlier output. Ordinary empty slots retain the existing protected-object rules. Before compaction, `VERIFY_CLEARED_SLOTS` rereads the target's A1 occupancy and checks it against the retained plan; any leftover occupied slot stops the run before shifting or saving. Run Scan again, then Mix; existing failed EPS files are not repaired. Node mock: 111 checks passed, including a protected consumed group and a failed-removal guard. Illustrator confirmation remains pending; main JSX is unchanged.

## DEV 0.1.10 — consistent CSV output paths (2026-12-21)

Fixed Mix stopping with `Output missing from CSV` before the first transfer: planned output paths now use `File.fsName`, matching actual result files, instead of comparing a `~/...` URI with a native Windows path. Plan generation, mapping lookup and result creation share `outputFile`. Update timestamps also exclude brackets. After updating DEV, run **Scan again, then Mix** to replace old URI-based plans; history is retained. Node mock: 107 checks passed, including distinct URI/native paths and multiple outputs; Illustrator confirmation is pending. Main JSX is unchanged.

## DEV 0.1.9 — Scan plan and CSV state (2026-12-21)

Use `EPS MiXXX-0.1-DEV.jsx`; `EPS MiXXX.jsx` is unchanged. Scan must run before Mix. Both CSVs live directly in Destination:

- `MiXXX_detail.csv`: latest Scan's source slots and planned output slots, updated during Mix. Key: `kind`, full-path `filename`, 1-based `slot`. Required fields are `filename,slot,OID,status,update_time`; timestamps are Bangkok time. `kind=source` describes unchanged source EPS files on disk; `kind=output` describes the planned/generated copies. OID remains text (preserve leading zeros when importing into Excel).
- `MiXXX_history.csv`: cumulative write-ahead snapshots of every detail update, including Scan, output preparation, each incoming transfer, verification and attempted failure-state updates. Scan replaces current detail but preserves history.

Additional columns persist `plan_id`, `source_root`, source filename/slot, frame bounds, OID resolution status, and source file size/modification time. Mix reads the persisted mappings, preflights current EPS inputs and requires an exact match with the Scan plan before modifying output artwork. It does not silently replace a stale plan. Missing/corrupt CSV, changed inputs/mappings, a previously started/completed plan or existing output stops the run; Scan again for a new plan. Changing CSV mappings manually is not supported.

Source statuses are `occupied` / `empty`. Output statuses are `planned`, `mixing`, `filled`, `verified`, `failed`, with `_empty` for empty slots (initially `planned_empty`). `filled` means a cross-file transfer completed in memory; only `verified` / `verified_empty` confirms the saved EPS was reopened and checked. Retained jobs stay `mixing` until verification. An error attempts to mark the active output `failed`; failure to update CSV is reported in debug. Failure before output preparation leaves its planned state unchanged. Source rows are never marked removed because source files remain unchanged on disk.

Every update rereads and validates both CSVs; an unexpected detail change stops processing. Writes use UTF-8, CSV quoting, temporary files and backup/rename replacement. History is written before detail: if interrupted between these writes, history may contain an attempted snapshot newer than detail. Detail remains authoritative for the last committed state; consult EPS verification logs before trusting an interrupted output. Leftover `.tmp` / `.bak` files stop replacement for manual recovery; do not discard them without inspecting the current CSVs and logs. Use one writer per Destination; this is not a multi-process transaction or automatic resume mechanism. After a stopped Mix, retain any EPS/logs for review and Scan again.

Output folder uses the Scan's `plan_id`: `EPS-MiXXX-<plan_id>`. Mix logs retain their own run ID. Existing logs, Frame Data and EPS reopen verification remain enabled. No database or new dependency is used. Verification: `node tests/a1-dev-tests.js` passes 102 mock checks; Illustrator validation and large-batch performance remain pending.

## DEV 0.1.9 — Scan plan and CSV state (2026-12-21)

Use `EPS MiXXX-0.1-DEV.jsx`; `EPS MiXXX.jsx` is unchanged. Scan must run before Mix. Both CSVs live directly in Destination:

- `MiXXX_detail.csv`: latest Scan's source slots and planned output slots, updated during Mix. Key: `kind`, full-path `filename`, 1-based `slot`. Required fields are `filename,slot,OID,status,update_time`; timestamps are Bangkok time. `kind=source` describes unchanged source EPS files on disk; `kind=output` describes the planned/generated copies. OID remains text (preserve leading zeros when importing into Excel).
- `MiXXX_history.csv`: cumulative write-ahead snapshots of every detail update, including Scan, output preparation, each incoming transfer, verification and attempted failure-state updates. Scan replaces current detail but preserves history.

Additional columns persist `plan_id`, `source_root`, source filename/slot, frame bounds, OID resolution status, and source file size/modification time. Mix reads the persisted mappings, preflights current EPS inputs and requires an exact match with the Scan plan before modifying output artwork. It does not silently replace a stale plan. Missing/corrupt CSV, changed inputs/mappings, a previously started/completed plan or existing output stops the run; Scan again for a new plan. Changing CSV mappings manually is not supported.

Source statuses are `occupied` / `empty`. Output statuses are `planned`, `mixing`, `filled`, `verified`, `failed`, with `_empty` for empty slots (initially `planned_empty`). `filled` means a cross-file transfer completed in memory; only `verified` / `verified_empty` confirms the saved EPS was reopened and checked. Retained jobs stay `mixing` until verification. An error attempts to mark the active output `failed`; failure to update CSV is reported in debug. Failure before output preparation leaves its planned state unchanged. Source rows are never marked removed because source files remain unchanged on disk.

Every update rereads and validates both CSVs; an unexpected detail change stops processing. Writes use UTF-8, CSV quoting, temporary files and backup/rename replacement. History is written before detail: if interrupted between these writes, history may contain an attempted snapshot newer than detail. Detail remains authoritative for the last committed state; consult EPS verification logs before trusting an interrupted output. Leftover `.tmp` / `.bak` files stop replacement for manual recovery; do not discard them without inspecting the current CSVs and logs. Use one writer per Destination; this is not a multi-process transaction or automatic resume mechanism. After a stopped Mix, retain any EPS/logs for review and Scan again.

Output folder uses the Scan's `plan_id`: `EPS-MiXXX-<plan_id>`. Mix logs retain their own run ID. Existing logs, Frame Data and EPS reopen verification remain enabled. No database or new dependency is used. Verification: `node tests/a1-dev-tests.js` passes 102 mock checks; Illustrator validation and large-batch performance remain pending.

## A1 DEV 0.1.8 — Mix status and Frame Data

The ScriptUI status bar shows frame width and height in centimetres, the number of pieces placed or retained in Mix outputs out of the run total, and the current EPS with occupied slots out of capacity. The run total appears after Scan finishes. During transfer, the donor count drops as its jobs are removed.

Mix writes `Frame Data.jsonl` inside `Destination/EPS-MiXXX-<run id>/`. Each record contains the full output path and occupied, empty and capacity counts. `layout` records the compacted starting layout, `filled` updates a slot immediately after a successful transfer, and `verified` records the final layout from the reopened EPS. Slot numbers start at 1 and `boundsPt` is `[left, top, right, bottom]` in Illustrator document points. An output is confirmed only after its `verified` record.

Placement checks the in-memory frame table and advances to the next empty slot. The JSONL file records changes for review without being read back between placements. The script still inspects reopened documents, so this change does not establish an Illustrator speedup.

## A1 DEV 0.1.7 — remove transferred source objects (2026-12-19)

Cross-file transfers now duplicate and position every object of a job, then remove that job's original objects from the open donor document. This provides cut semantics without using Ctrl+X or the clipboard. If duplication/positioning fails, originals have not yet been removed and the run stops. REMOVE_SOURCE_OBJECT details are in debug log. Donors are still closed without saving, so source EPS files on disk remain unchanged; later output copies also exclude already consumed jobs according to the plan. V8 mock: 76 checks passed; Illustrator validation pending.

## A1 DEV 0.1.7 — remove transferred source objects (2026-12-19)

Cross-file transfers now duplicate and position every object of a job, then remove that job's original objects from the open donor document. This provides cut semantics without using Ctrl+X or the clipboard. If duplication/positioning fails, originals have not yet been removed and the run stops. REMOVE_SOURCE_OBJECT details are in debug log. Donors are still closed without saving, so source EPS files on disk remain unchanged; later output copies also exclude already consumed jobs according to the plan. V8 mock: 76 checks passed; Illustrator validation pending.

## A1 DEV 0.1.6 — Fit Artboard (2026-12-19)

Every EPS open (scan, target, donor, output verification) activates that document and runs Fit Artboard in Window (`fitin`). Previous zoom/view is not restored. FIT_ARTBOARD START/PASS/FAIL is logged. Cross-file transfers use object `duplicate()` followed by `translate()`, without the clipboard; source files are closed unsaved. In-file compaction translates existing objects. V8 mock 71 checks passed; Illustrator visual validation pending.

## A1 DEV 0.1.6 — Fit Artboard (2026-12-19)

Every EPS open (scan, target, donor, output verification) activates that document and runs Fit Artboard in Window (`fitin`). Previous zoom/view is not restored. FIT_ARTBOARD START/PASS/FAIL is logged. Cross-file transfers use object `duplicate()` followed by `translate()`, without the clipboard; source files are closed unsaved. In-file compaction translates existing objects. V8 mock 71 checks passed; Illustrator visual validation pending.

## A1 DEV 0.1.5 — close gaps within each output (2026-12-19)

Every output now compacts its retained jobs into slots 1..N in their original order, after clearing consumed/empty artwork and before accepting incoming work. Incoming jobs follow immediately after the retained jobs. Thus any empty slots are at the end of the output, including the last sheet. All collected artwork of each retained job moves together, while L007/L002 backgrounds remain in their destination slots and are finalized afterward. COMPACT_RETAINED/COMPACT_SLOT log the local moves. V8 mock: 68 checks passed; Illustrator validation pending.

## A1 DEV 0.1.4 — sequential consolidation (historical)

Scan and Mix plan in ascending full source-path order. Start with the first file, keep its existing jobs and fill its empty slots from the next files one piece at a time. Continue until full, then use the first later file with unconsumed jobs as the next template. Jobs already sent to an earlier output are cleared from that later output copy. Original EPS files remain untouched. The final output keeps remaining jobs in their original slot positions; this does not rearrange jobs within the last sheet. For equal-capacity sheets, all outputs before the last are full. With different sheet capacities, source order takes priority over minimizing sheet count.

For the reported five 8-slot inputs containing 2+1+1+3+3 jobs, the plan is now 8+2 (formerly 7+3). Logs include OUTPUT_PLAN with retained/incoming/filled counts and REMOVE_ALREADY_MOVED when preparing a partially consumed donor as output. Regression tests cover conservation, partial donors and multi-output Mix; Illustrator validation of this change is pending.

## A1 DEV 0.1.5 — close gaps within each output (2026-12-19)

Every output now compacts its retained jobs into slots 1..N in their original order, after clearing consumed/empty artwork and before accepting incoming work. Incoming jobs follow immediately after the retained jobs. Thus any empty slots are at the end of the output, including the last sheet. All collected artwork of each retained job moves together, while L007/L002 backgrounds remain in their destination slots and are finalized afterward. COMPACT_RETAINED/COMPACT_SLOT log the local moves. V8 mock: 68 checks passed; Illustrator validation pending.

## A1 DEV 0.1.4 — sequential consolidation (historical)

Scan and Mix plan in ascending full source-path order. Start with the first file, keep its existing jobs and fill its empty slots from the next files one piece at a time. Continue until full, then use the first later file with unconsumed jobs as the next template. Jobs already sent to an earlier output are cleared from that later output copy. Original EPS files remain untouched. The final output keeps remaining jobs in their original slot positions; this does not rearrange jobs within the last sheet. For equal-capacity sheets, all outputs before the last are full. With different sheet capacities, source order takes priority over minimizing sheet count.

For the reported five 8-slot inputs containing 2+1+1+3+3 jobs, the plan is now 8+2 (formerly 7+3). Logs include OUTPUT_PLAN with retained/incoming/filled counts and REMOVE_ALREADY_MOVED when preparing a partially consumed donor as output. Regression tests cover conservation, partial donors and multi-output Mix; Illustrator validation of this change is pending.

## A1 DEV 0.1.3 — logs (2026-12-19)

Results are written under `Destination/EPS-MiXXX-<run id>/`, preserving source subfolders. Both Scan and Mix write exactly two logs: `Destination/logs/MiXXX<run id>-debug.txt` and `Destination/logs/MiXXX<run id>-Master log.txt`. OID source/output details are now in Master log; this version no longer writes a separate JSONL file.

Every line starts with `[2026-12-18 09:24:00] ` using fixed Bangkok time (GMT+7). Both log headers include script version, run ID, mode and folders. Major steps have START/PASS/FAIL and elapsed seconds in both logs; debug also records frame/A1/OID/layer/object steps. Each entry is closed/flushed before proceeding. If Illustrator hangs, the last START without a matching PASS/FAIL identifies the active operation; there is no background heartbeat during a blocking Illustrator call. These logs diagnose progress, not the cause or resolution of a hang. Cleanup runs before the completion/error alert.

## A1 DEV 0.1.2 (2026-12-19)

Use `OrderAdjustment-A1-DEV.jsx`. Occupancy requires the first matching `N<number>_A1` or `N<number>-A1` in the nearest `N<number>` group inside the first exact `Name` layer. Empty/whitespace contents or missing A1 means empty; other text does not imply occupancy. Ordinary SKUs retain the existing per-slot artwork transfer and require this Name/N/A1 structure.

L007/L002 templates require sibling layers `L007-BG` above `L002-BG` (also accepts `L007-B`/`L002-B`), either at root or under `Artwork`. Each must directly contain one editable Group per slot, with bounds inside the slot. Backgrounds belong to the destination and are excluded from ordinary clearing/transfers. After all transfers, only L007 groups in remaining empty slots are removed to reveal L002. The report records filler count. No extra sheets are generated for L002.

Run ordinary and L007/L002 templates separately. All slot dimensions in a batch must match, and users must select compatible templates/backgrounds. Input templates must have both backgrounds in every slot; finalized outputs with removed backgrounds cannot be reused directly for Mix. Scan now preflights artwork and backgrounds too. Output verification checks occupied slots/OID and remaining backgrounds. Illustrator real-file validation is pending; see tests/a1-dev-tests.js for mock checks.

## A1 DEV 0.1.2 (2026-12-19)

Use `OrderAdjustment-A1-DEV.jsx`. Occupancy requires the first matching `N<number>_A1` or `N<number>-A1` in the nearest `N<number>` group inside the first exact `Name` layer. Empty/whitespace contents or missing A1 means empty; other text does not imply occupancy. Ordinary SKUs retain the existing per-slot artwork transfer and require this Name/N/A1 structure.

L007/L002 templates require sibling layers `L007-BG` above `L002-BG` (also accepts `L007-B`/`L002-B`), either at root or under `Artwork`. Each must directly contain one editable Group per slot, with bounds inside the slot. Backgrounds belong to the destination and are excluded from ordinary clearing/transfers. After all transfers, only L007 groups in remaining empty slots are removed to reveal L002. The report records filler count. No extra sheets are generated for L002.

Run ordinary and L007/L002 templates separately. All slot dimensions in a batch must match, and users must select compatible templates/backgrounds. Input templates must have both backgrounds in every slot; finalized outputs with removed backgrounds cannot be reused directly for Mix. Scan now preflights artwork and backgrounds too. Output verification checks occupied slots/OID and remaining backgrounds. Illustrator real-file validation is pending; see tests/a1-dev-tests.js for mock checks.

## EPS Adjustment A1 (historical, before DEV 0.1.2/0.1.3)

Open `OrderAdjustment-A1.jsx` in Illustrator for the **Scan** and **Start [ Mix ]** variant. Use this copy only with templates where every job has a TextFrame named with a trailing `-A1` or `_A1` (case insensitive, outside CutLine). Its center determines the slot, including the left and top edges and excluding the right and bottom edges. Other text alone leaves a slot empty. Mix clears editable artwork in empty slots. Check Scan before mixing older files.

The nearest N-number group owns the text, falling back to the immediate group or the individual anchor. The first matching anchor in document text order represents repeated anchors with the same prefix in an N group. Separate jobs sharing a slot or anchors outside the grid stop the run. Mix also rejects multiple jobs inside one outer wrapper and inaccessible job roots.

OID candidates are trimmed alphanumeric strings of 14–19 characters with at least one digit in the same group, excluding BC fields. If none qualify, matching N-number BC fields can supply a Libre Barcode 128 Text Regular value. Missing or conflicting IDs leave the slot occupied.

Import UTF-8 `Order Adjustment logs/<run ID>-oid.jsonl` as one record per occupied slot. Filter `stage` to `source` for input or `verified_output` for reopened results. Use `run_id`, `stage`, `eps_path`, and `slot` together as the key. Store `oid` as nullable text and retain `oid_status`. No database connection is required. Runs with no occupied slots produce no mapping file.

when orders have to updated. In case like changing text/cancel. 

## Illustrator Order Adjustment

Distribute the single `OrderAdjustment.jsx` file. Configuration is embedded near the top of the script in `GC_CONFIG`. In Illustrator, choose **File > Scripts > Other Script** and open the JSX file. Select a source folder containing compatible EPS files and a separate destination folder. The script searches all source subfolders, skips folder aliases, and excludes the destination subtree if it is inside the source.

**Scan** reports occupied and empty slots. **Create EPS** also writes a new `EPS-<run ID>` folder. Both actions write a run report under `Order Adjustment logs` and diagnostics under `debug logs`. Each run records the script version and elapsed seconds. If a run stops, the report identifies the EPS files already verified.

Output EPS files preserve their source subfolder paths so identical filenames in different folders remain separate. After dismissing a completion or error alert, the dialog stays open with the selected folders for another Scan or Create EPS run. Choose **Cancel** to close it.

The embedded config contains the version, cut layer name, minimum rectangle height in centimetres and geometry tolerance in points. A slot is occupied when it contains a text frame. The script fills matching slots without rotation. Sheet-wide rectangular backgrounds and artwork outside the slots belong to the destination template. Use compatible sheet-wide backgrounds in the same batch. Original EPS files are opened and closed without saving.

Slots are numbered left to right, from the top row down. A row includes slots whose top edges are within 1 pt of its topmost slot; this threshold is configured by `rowTolerancePt` independently of the geometry tolerance.

Create EPS clears visible, unlocked artwork inside every empty output slot before filling it. Hidden or locked layers (including their descendants), CutLine, and groups containing hidden or locked objects are preserved. Layer containers remain. A destination layer that is locked or hidden stops the transfer with an error. Empty slots still mean slots without a TextFrame.
