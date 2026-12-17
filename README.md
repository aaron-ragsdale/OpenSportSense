# OpenSportSense

Public platform and product directory for [opensportsense.com](https://opensportsense.com/).

We make tools that help people measure, understand and improve how they play or train. The platform is designed around sports technology customers can own, operate locally and expand over time without a mandatory subscription.

## Website

The website in this repository is static HTML/CSS/JavaScript. Open `index.html` in a browser or serve the repository root. The custom domain is in `CNAME`; product applications remain in their own repositories. A Cloudflare-backed deployment can continue serving this site without a build step.

The product directory has optional client-side filters. Listings distinguish apps, hardware projects and prototypes. Website links are not a unified runtime, and the dedicated hub is not yet implemented in this repository.

## Deployment options

| Mode | Typical setup | Where computation happens |
| --- | --- | --- |
| Browser only | Laptop/tablet, webcam or local video, compatible browser | Browser/device; internet may be needed for initial app and model loading |
| Direct hardware | Browser and supported BLE or local Wi-Fi equipment | Microcontroller sensing/event logic and browser visualization |
| Dedicated hub (planned) | Local Raspberry Pi or mini PC, optional dedicated Wi-Fi router, multiple clients and sensors | Hub coordinates device connections, app hosting and shared sessions; inference can stay on capable clients |

A local hub is intended to bridge BLE devices to clients without Web Bluetooth, provide a shared local network, and reduce reliance on cloud services. An offline deployment needs preinstalled app dependencies, compatible model files, local HTTPS where browser permissions require a secure context, and validation with no internet connection. Local storage does not eliminate the need for authentication, network isolation, updates, consent or retention controls.

## Proposed integration roadmap

1. Keep individual applications independently usable and maintain their repository links in this catalog.
2. Introduce a shared, versioned app manifest for supported modes, hardware requirements, browser capabilities, model dependencies, data fields and offline readiness.
3. Standardize transport adapters for direct browser BLE, local Wi-Fi and a hub relay. Keep game/analysis logic independent of transport.
4. Prototype a dedicated hub service for device registry, connection management, local app hosting and session export. Start with GameBall Studio, ReactionTimeCV and MotionCaptureHub.
5. Validate mixed classroom setups (Chromebook, iPad, laptop, and multiple physical sensors), secure local delivery, reconnect behavior, concurrency, performance and offline readiness before advertising fully supported deployments.
6. Package the hub for supported host architectures; make cloud services optional.

These are design goals, not a claim that the applications have already been integrated or that all models and hardware are production-ready.

## Source and deployment

This repository contains the public website, not firmware, trained models or the hub service. Preserve the separate app repositories and their existing deployments. Future hub runtime code may live in a separate repository so the marketing website remains lightweight and independently deployable.
