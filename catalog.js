const tools = [
  {
    "name": "ReactionTimeCV",
    "label": "Computer vision",
    "description": "Webcam-based reaction training with hand tracking and performance feedback.",
    "setup": "Camera + browser",
    "sport": "Multisport",
    "purpose": "Train",
    "gear": "Camera",
    "app": "https://aaron-ragsdale.github.io/ReactionTimeCV/",
    "source": "https://github.com/aaron-ragsdale/ReactionTimeCV",
    "play": true,
    "feature": true,
    "categories": [
      "vision",
      "browser"
    ]
  },
  {
    "name": "TennisReportCV",
    "label": "Computer vision",
    "description": "Experimental tennis film analysis, tracking and scouting workflows.",
    "setup": "Video + compatible browser or desktop",
    "sport": "Tennis",
    "purpose": "Analyze",
    "gear": "Video",
    "app": "https://aaron-ragsdale.github.io/TennisReportCV/",
    "source": "https://github.com/aaron-ragsdale/TennisReportCV",
    "play": false,
    "feature": true,
    "categories": [
      "vision",
      "browser"
    ]
  },
  {
    "name": "GameBallLab",
    "label": "Connected hardware",
    "description": "Explore smart ball acceleration, motion events and data recording.",
    "setup": "Compatible smart ball + Web Bluetooth",
    "sport": "Multisport",
    "purpose": "Analyze",
    "gear": "Smart ball",
    "app": "https://aaron-ragsdale.github.io/GameBallLab/",
    "source": "https://github.com/aaron-ragsdale/GameBallLab",
    "play": false,
    "feature": true,
    "categories": [
      "sensors"
    ]
  },
  {
    "name": "GameBallStudio",
    "label": "Connected hardware",
    "description": "Design and play sensor-driven games with visual programming.",
    "setup": "Compatible smart ball or simulator",
    "sport": "Multisport",
    "purpose": "Play",
    "gear": "Simulator",
    "app": "https://aaron-ragsdale.github.io/GameBallStudio/",
    "source": "https://github.com/aaron-ragsdale/GameBallStudio",
    "play": true,
    "feature": true,
    "categories": [
      "sensors",
      "browser"
    ]
  },
  {
    "name": "Reaction Pods",
    "label": "Connected hardware",
    "description": "Four illuminated, wired reaction targets for measuring reaction times and training quick responses.",
    "setup": "ESP32 + wired pods + local Wi-Fi dashboard",
    "sport": "Multisport",
    "purpose": "Train",
    "gear": "Sensors",
    "app": "",
    "source": "https://github.com/aaron-ragsdale/ReactionTimePods",
    "play": false,
    "feature": false,
    "stage": "Working V1 prototype",
    "hardware": true,
    "hardwareOrder": 3,
    "id": "reaction-pods",
    "preview": "assets/hardware/reaction-pod-button-cad.png",
    "previewAlt": "CAD rendering of the V1 3D-printable reaction-pod button top",
    "previewLabel": "V1 button-top CAD model",
    "resources": [
      {
        "label": "Build guide",
        "url": "https://github.com/aaron-ragsdale/ReactionTimePods/blob/main/versions/v1/BUILD_GUIDE.md"
      },
      {
        "label": "Firmware",
        "url": "https://github.com/aaron-ragsdale/ReactionTimePods/tree/main/versions/v1/firmware"
      },
      {
        "label": "3D-print files",
        "url": "https://github.com/aaron-ragsdale/ReactionTimePods/tree/main/versions/v1/stl"
      }
    ],
    "categories": [
      "hardware",
      "sensors"
    ],
    "photo": "",
    "photoAlt": ""
  },
  {
    "name": "MotionCaptureHub",
    "label": "Connected hardware",
    "description": "Wearable and equipment-mounted IMU sensing, with a planned DIY GameBall extension for motion-based activities.",
    "setup": "ESP32-S3 + IMU or supported XIAO board + web dashboard",
    "sport": "Multisport",
    "purpose": "Analyze",
    "gear": "Sensors",
    "app": "https://aaron-ragsdale.github.io/MotionCaptureHub/",
    "source": "https://github.com/aaron-ragsdale/MotionCaptureHub",
    "play": false,
    "feature": true,
    "stage": "Sensor prototypes · DIY GameBall planned",
    "hardware": true,
    "hardwareOrder": 4,
    "id": "motion-capture",
    "displayName": "Motion Capture + GameBall",
    "preview": "assets/hardware/motion-capture-wiring.svg",
    "previewAlt": "Wearable motion-sensor wiring diagram",
    "previewLabel": "Wearable wiring diagram",
    "resources": [
      {
        "label": "Board setup",
        "url": "https://github.com/aaron-ragsdale/MotionCaptureHub/blob/main/README.md"
      },
      {
        "label": "Firmware",
        "url": "https://github.com/aaron-ragsdale/MotionCaptureHub/tree/main/firmware"
      },
      {
        "label": "Wiring diagram",
        "url": "https://github.com/aaron-ragsdale/MotionCaptureHub/blob/main/hardware/wearable.svg"
      }
    ],
    "categories": [
      "hardware",
      "sensors"
    ],
    "photo": "",
    "photoAlt": ""
  },
  {
    "name": "Speed Gates",
    "label": "Hardware prototype",
    "description": "Modulated infrared timing gates designed to measure elapsed time, splits and speed between gates.",
    "setup": "ESP32 + IR emitter/receiver + reflector; simulated browser trials",
    "sport": "Multisport",
    "purpose": "Train",
    "gear": "Sensors",
    "app": "",
    "source": "https://github.com/aaron-ragsdale/SpeedGatesHub",
    "play": false,
    "feature": false,
    "stage": "Rev B PCB designed · live timing tests pending",
    "hardware": true,
    "hardwareOrder": 6,
    "id": "speed-gates",
    "preview": "assets/hardware/speed-gates-pcb.png",
    "previewAlt": "Rev B Speed Gates PCB design",
    "previewLabel": "Rev B PCB layout",
    "resources": [
      {
        "label": "Build notes",
        "url": "https://github.com/aaron-ragsdale/SpeedGatesHub/blob/main/BUILD.txt"
      },
      {
        "label": "Firmware",
        "url": "https://github.com/aaron-ragsdale/SpeedGatesHub/tree/main/firmware"
      },
      {
        "label": "Schematic",
        "url": "https://github.com/aaron-ragsdale/SpeedGatesHub/blob/main/Schematic.pdf"
      },
      {
        "label": "KiCad project",
        "url": "https://github.com/aaron-ragsdale/SpeedGatesHub/blob/main/speedgates.kicad_pro"
      }
    ],
    "categories": [
      "hardware",
      "sensors"
    ],
    "photo": "",
    "photoAlt": ""
  },
  {
    "name": "PassRing",
    "label": "Hardware prototype",
    "description": "A modular basketball passing target designed to count passes, estimate ball speed and detect rim impacts.",
    "setup": "ESP32 + infrared beams + piezo pickups + IMU + RGB LEDs",
    "sport": "Basketball",
    "purpose": "Train",
    "gear": "Sensors",
    "app": "https://aaron-ragsdale.github.io/PassRing/",
    "source": "https://github.com/aaron-ragsdale/PassRing",
    "play": false,
    "feature": false,
    "appLabel": "Open dashboard / demo",
    "stage": "Rev C PCB designed · bench tests pending",
    "hardware": true,
    "hardwareOrder": 5,
    "id": "pass-ring",
    "preview": "assets/hardware/pass-ring-pcb.png",
    "previewAlt": "Rev C PassRing PCB design",
    "previewLabel": "Rev C PCB layout",
    "resources": [
      {
        "label": "Build notes",
        "url": "https://github.com/aaron-ragsdale/PassRing/blob/main/README.md"
      },
      {
        "label": "Firmware",
        "url": "https://github.com/aaron-ragsdale/PassRing/tree/main/firmware"
      },
      {
        "label": "Schematic",
        "url": "https://github.com/aaron-ragsdale/PassRing/blob/main/Schematic.pdf"
      },
      {
        "label": "KiCad project",
        "url": "https://github.com/aaron-ragsdale/PassRing/blob/main/PassRing.kicad_pro"
      },
      {
        "label": "Wiring",
        "url": "https://github.com/aaron-ragsdale/PassRing/blob/main/Wiring.pdf"
      }
    ],
    "categories": [
      "hardware",
      "sensors"
    ],
    "photo": "",
    "photoAlt": ""
  },
  {
    "name": "CV Training Studio",
    "label": "Learning & development",
    "description": "Design computer vision pipelines, annotate data and prepare experiments.",
    "setup": "Browser workspace prototype",
    "sport": "Multisport",
    "purpose": "Build",
    "gear": "Video",
    "app": "https://aaron-ragsdale.github.io/CVTrainingStudio/",
    "source": "https://github.com/aaron-ragsdale/CVTrainingStudio",
    "play": false,
    "feature": false,
    "categories": [
      "vision",
      "browser"
    ]
  },
  {
    "name": "ML Studio",
    "label": "Learning & development",
    "description": "Explore datasets, prepare modeling workflows and export training notebooks.",
    "setup": "Browser workspace prototype",
    "sport": "Multisport",
    "purpose": "Build",
    "gear": "Dataset",
    "app": "https://aaron-ragsdale.github.io/MLStudio/",
    "source": "https://github.com/aaron-ragsdale/MLStudio",
    "play": false,
    "feature": true,
    "categories": [
      "browser"
    ]
  },
  {
    "label": "Hardware prototype",
    "play": false,
    "feature": false,
    "hardware": true,
    "name": "Shot Tracker",
    "description": "A backboard-mounted camera and digital microphone for detecting basketball shots, makes and misses.",
    "setup": "ESP32-S3 + 5 MP camera + I2S microphone",
    "sport": "Basketball",
    "purpose": "Analyze",
    "gear": "Camera",
    "app": "",
    "source": "https://github.com/aaron-ragsdale/ShotTracker",
    "stage": "Rev B PCB designed · bench tests pending",
    "hardwareOrder": 1,
    "id": "shot-tracker",
    "preview": "assets/hardware/shot-tracker-pcb.svg",
    "previewAlt": "Rev B front-side Shot Tracker PCB layout",
    "previewLabel": "Rev B PCB layout",
    "resources": [
      {
        "label": "Build guide",
        "url": "https://github.com/aaron-ragsdale/ShotTracker/tree/main/hardware/rev-b"
      },
      {
        "label": "Firmware",
        "url": "https://github.com/aaron-ragsdale/ShotTracker/tree/main/firmware/bringup"
      },
      {
        "label": "Schematic",
        "url": "https://github.com/aaron-ragsdale/ShotTracker/blob/main/hardware/rev-b/preview/schematic.pdf"
      },
      {
        "label": "KiCad files",
        "url": "https://github.com/aaron-ragsdale/ShotTracker/tree/main/hardware/rev-b"
      }
    ],
    "categories": [
      "hardware",
      "vision"
    ],
    "photo": "",
    "photoAlt": ""
  },
  {
    "label": "Hardware prototype",
    "play": false,
    "feature": false,
    "hardware": true,
    "name": "Ball Tracker",
    "description": "A motorized sideline phone mount designed to follow the ball using local computer vision.",
    "setup": "Phone + local computer + ESP32 + DC gearmotor and encoder",
    "sport": "Multisport",
    "purpose": "Analyze",
    "gear": "Camera",
    "app": "",
    "source": "https://github.com/aaron-ragsdale/BallTracker",
    "stage": "Rev B PCB designed · motion tests pending",
    "hardwareOrder": 2,
    "id": "ball-tracker",
    "preview": "assets/hardware/ball-tracker-pcb.svg",
    "previewAlt": "Rev B front-side Ball Tracker PCB layout",
    "previewLabel": "Rev B PCB layout",
    "resources": [
      {
        "label": "Build guide",
        "url": "https://github.com/aaron-ragsdale/BallTracker/tree/main/hardware/rev-b"
      },
      {
        "label": "Firmware plan",
        "url": "https://github.com/aaron-ragsdale/BallTracker/tree/main/firmware"
      },
      {
        "label": "Schematic",
        "url": "https://github.com/aaron-ragsdale/BallTracker/blob/main/hardware/rev-b/preview/schematic.pdf"
      },
      {
        "label": "KiCad files",
        "url": "https://github.com/aaron-ragsdale/BallTracker/tree/main/hardware/rev-b"
      }
    ],
    "categories": [
      "hardware",
      "vision"
    ],
    "photo": "",
    "photoAlt": ""
  }
];
