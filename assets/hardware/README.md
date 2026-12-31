# Hardware imagery

Current engineering previews are drawn from the actual OpenSportSense project
files, not images of completed devices. The Reaction Pods image is a CAD render
of its existing V1 button-top STL, not a full assembled pod.

| Local preview | Source |
| --- | --- |
| shot-tracker-pcb.svg | [ShotTracker: hardware/rev-b/preview/board-front.svg](https://github.com/aaron-ragsdale/ShotTracker/blob/main/hardware/rev-b/preview/board-front.svg) |
| ball-tracker-pcb.svg | [BallTracker: hardware/rev-b/preview/board-front.svg](https://github.com/aaron-ragsdale/BallTracker/blob/main/hardware/rev-b/preview/board-front.svg) |
| motion-capture-wiring.svg | [MotionCaptureHub: hardware/wearable.svg](https://github.com/aaron-ragsdale/MotionCaptureHub/blob/main/hardware/wearable.svg) |
| pass-ring-pcb.png | [PassRing: Board.png](https://github.com/aaron-ragsdale/PassRing/blob/main/Board.png) |
| speed-gates-pcb.png | [SpeedGatesHub: Board.png](https://github.com/aaron-ragsdale/SpeedGatesHub/blob/main/Board.png) |
| reaction-pod-button-cad.png | [ReactionTimePods: versions/v1/stl/Button_top.stl](https://github.com/aaron-ragsdale/ReactionTimePods/blob/main/versions/v1/stl/Button_top.stl) |

## Add assembled-build photos

1. Save an actual photo as a reasonably sized WebP, JPEG or PNG in this folder.
   For example, use `shot-tracker-assembled.webp` for the Shot Tracker.
2. In the corresponding `catalog.js` entry, set `photo` to
   `assets/hardware/shot-tracker-assembled.webp` and set `photoAlt` to a short
   description of what is visible in the photo.
3. Review the Hardware page and homepage. They automatically display the photo
   with an "Assembled prototype" caption; if it is missing, the engineering
   preview is displayed instead.
4. Keep the design preview and source links, and update the prototype status
   only after verifying physical assembly and validation.

Choose photos you own or have permission to publish. Avoid including students
or other identifiable people without appropriate consent.
