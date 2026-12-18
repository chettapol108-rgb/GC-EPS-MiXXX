# GC-Order-Adjustment

## EPS Adjustment A1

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
