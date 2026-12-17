# GC-Order-Adjustment
when orders have to updated. In case like changing text/cancel. 

## Illustrator Order Adjustment

Distribute the single `OrderAdjustment.jsx` file. Configuration is embedded near the top of the script in `GC_CONFIG`. In Illustrator, choose **File > Scripts > Other Script** and open the JSX file. Select a source folder containing compatible EPS files and a separate destination folder. The script searches all source subfolders, skips folder aliases, and excludes the destination subtree if it is inside the source.

**Scan** reports occupied and empty slots. **Create EPS** also writes a new `EPS-<run ID>` folder. Both actions write a run report under `Order Adjustment logs` and diagnostics under `debug logs`. Each run records the script version and elapsed seconds. If a run stops, the report identifies the EPS files already verified.

Output EPS files preserve their source subfolder paths so identical filenames in different folders remain separate. After dismissing a completion or error alert, the dialog stays open with the selected folders for another Scan or Create EPS run. Choose **Cancel** to close it.

The embedded config contains the version, cut layer name, minimum rectangle height in centimetres and geometry tolerance in points. A slot is occupied when it contains a text frame. The script fills matching slots without rotation. Sheet-wide rectangular backgrounds and artwork outside the slots belong to the destination template. Use compatible sheet-wide backgrounds in the same batch. Original EPS files are opened and closed without saving.

Slots are numbered left to right, from the top row down. A row includes slots whose top edges are within 1 pt of its topmost slot; this threshold is configured by `rowTolerancePt` independently of the geometry tolerance.

Create EPS clears visible, unlocked artwork inside every empty output slot before filling it. Hidden or locked layers (including their descendants), CutLine, and groups containing hidden or locked objects are preserved. Layer containers remain. A destination layer that is locked or hidden stops the transfer with an error. Empty slots still mean slots without a TextFrame.
