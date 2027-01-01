# OpenSportSense

Public platform and product directory for [opensportsense.com](https://opensportsense.com/).

We make tools that help people measure, understand and improve how they play or train. The platform is designed around sports technology customers can own, operate locally and expand over time without a mandatory subscription.

## Website

The website in this repository is static HTML/CSS/JavaScript. Open `index.html` in a browser or serve the repository root. The custom domain is in `CNAME`; product applications remain in their own repositories. A Cloudflare-backed deployment can continue serving this site without a build step.

The product directory has optional client-side filters. Listings distinguish apps, hardware projects and prototypes. Website links are not a unified runtime. The `hub/` directory contains the first local storage backend prototype; it is separate from the static website and is not deployed as a Cloudflare API.

## Hardware in development

OpenSportSense includes six complementary physical projects:

- [Shot Tracker](https://github.com/aaron-ragsdale/ShotTracker): backboard camera and microphone; Rev B PCB.
- [Ball Tracker](https://github.com/aaron-ragsdale/BallTracker): computer-vision-guided sideline phone mount with encoded DC gearmotor; Rev B PCB.
- [Reaction Pods](https://github.com/aaron-ragsdale/ReactionTimePods): four illuminated targets and local dashboard; working V1 prototype.
- [Motion Capture](https://github.com/aaron-ragsdale/MotionCaptureHub): wearable and equipment IMU sensing, plus the planned DIY GameBall extension.
- [PassRing](https://github.com/aaron-ragsdale/PassRing): basketball passing, speed and rim-impact sensing; Rev C PCB.
- [Speed Gates](https://github.com/aaron-ragsdale/SpeedGatesHub): modular infrared timing gates; Rev B PCB.

See the [hardware portfolio and integration roadmap](hub/README.md#hardware-projects)
for build links and current validation status. These project repositories retain
their designs and firmware. Hardware integration into the shared Hub remains
planned, and PCB revisions require physical testing.

### Hardware website

The [Hardware page](hardware.html) uses the six entries in `catalog.js` for
the gallery, homepage previews and developer build links. The checked-in
engineering previews in `assets/hardware/` come from the project repositories
(see [preview sources and photo instructions](assets/hardware/README.md)).
To add an assembled-build photo, place it in that directory and set the
corresponding entry's `photo` and `photoAlt` fields. The gallery automatically
uses the engineering preview if there is no photo or the photo fails to load.

## Deployment options

| Mode | Typical setup | Data and connectivity | Cost model |
| --- | --- | --- | --- |
| Browser only | Existing compatible laptop/tablet, webcam or local video | On-device processing and app-specific storage or manual exports where supported. No unified database or automatic cross-device synchronization. | Free public app access; optional equipment purchased separately. |
| Direct hardware (browser option) | Browser and supported BLE or local Wi-Fi equipment | Microcontroller sensing/event logic and browser visualization; no separate hub required for supported devices. | Free public app access; sensors and hardware purchased separately if needed. |
| Mobile local hub (planned) | Existing compatible computer, Raspberry Pi or mini PC, optional dedicated router, multiple clients and sensors | Shared local sessions, device bridging, locally hosted applications and models for supported offline activities. | Equipment and optional setup/support costs; no mandatory cloud subscription planned. |
| Optional cloud storage (planned add-on) | Browser or hub with opt-in cloud account | Hosted backup, cross-device synchronization and authorized remote access; internet required for sync. | Optional recurring service costs depending on storage and transfer usage. Pricing not set. |

A local hub is intended to bridge BLE devices to clients without Web Bluetooth, provide a shared local network, and reduce reliance on cloud services. An offline deployment needs preinstalled app dependencies, compatible model files, local HTTPS where browser permissions require a secure context, and validation with no internet connection. Local storage does not eliminate the need for authentication, network isolation, updates, consent or retention controls.

## Data portability (planned)

The [OpenSportSense SDK](https://github.com/aaron-ragsdale/OpenSportSense-SDK) provides the first storage library and versioned record/backup formats. The local Hub storage prototype implements that record and backup contract. Keep existing per-app CSV/JSON exports and local storage working. Add local profiles, longitudinal history and portable workspace backup/restore (including settings and projects, with optional recordings). Support validated imports, stable record IDs and duplicate-safe merges, then reuse the same interface for hub storage and explicitly opt-in cloud sync. No central storage or automatic data transfer is required for free browser access. These shared features are not yet implemented across all applications.

## Proposed integration roadmap

1. Keep individual applications independently usable and maintain their repository links in this catalog.
2. Introduce a shared, versioned app manifest for supported modes, hardware requirements, browser capabilities, model dependencies, data fields and offline readiness.
3. Establish the storage SDK and validate backup, restore and migration with ReactionTimeCV. Standardize transport adapters for direct browser BLE, local Wi-Fi and a hub relay. Keep game/analysis logic independent of transport.
4. Prototype a dedicated hub service for device registry, connection management, local app hosting and session export. Start with GameBall Studio, ReactionTimeCV and MotionCaptureHub.
5. Validate mixed classroom setups (Chromebook, iPad, laptop, and multiple physical sensors), secure local delivery, reconnect behavior, concurrency, performance and offline readiness before advertising fully supported deployments.
6. Package the hub for supported host architectures; make cloud services optional.

These are design goals, not a claim that the applications have already been integrated or that all models and hardware are production-ready.

## Source and deployment

This repository contains the public website and the initial Hub backend under [`hub/`](hub/README.md). Firmware and trained models remain in their separate repositories. The Hub is a Python process run independently on a Raspberry Pi or local computer, not part of the static website runtime. Keep the runtime database and tokens out of Git and the website deployment. The Hub can move to a dedicated repository later if its release and deployment needs diverge from the website.

## Hub storage prototype

See [`hub/README.md`](hub/README.md) for the setup, SQLite storage API, tests and Raspberry Pi first-run instructions. Run `cd hub` before following the setup commands. The prototype is loopback-only and has no live browser SDK adapter, device bridges, or cloud sync yet. Do not use it for real student records or expose it on a school network before the deployment and security work is completed.

## Reaction Time

Serve /reaction-time/ directly from this site. The GitHub Pages version remains available for existing bookmarks. Browser settings, camera permissions and scores are origin-specific. Use Export JSON and Import JSON in the game's high scores to transfer records.

To refresh from a reviewed ReactionTimeCV checkout, run `python3 scripts/sync-reaction-time.py ../ReactionTimeCV` and commit the changes. Review new runtime dependencies when updating the file list.
