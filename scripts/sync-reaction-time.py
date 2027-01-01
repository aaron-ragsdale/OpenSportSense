"""Copy the reviewed browser runtime from a local ReactionTimeCV clone."""
from pathlib import Path
import subprocess
import sys

files = [
    "index.html",
    "play.css",
    "calibration.mjs",
    "sdk/hold.mjs",
    "sound.mjs",
    "sdk/interaction.mjs",
    "camera-trial.mjs",
    "hand-anchor.mjs",
    "hand-projection.mjs",
    "adaptive-light.mjs",
    "pose-worker.js",
    "results.mjs",
    "fingertip.mjs",
    "wrist-live.mjs",
    "sdk/datavis.mjs",
    "sdk/datavis-dashboard.mjs",
    "sdk/datavis-renderer.mjs"
]
source = Path(sys.argv[1]).resolve()
dest = Path(__file__).resolve().parents[1] / "reaction-time"
revision = subprocess.check_output(["git", "-C", str(source), "rev-parse", "HEAD"], text=True).strip()
runtime = {name: subprocess.check_output(["git", "-C", str(source), "show", f"HEAD:{name}"]) for name in files}
for name, data in runtime.items():
    target = dest / name
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_bytes(data)
(dest / "revision.txt").write_text(revision + "\n")
