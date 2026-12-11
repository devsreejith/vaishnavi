export const PROFILE = {
  name: 'VAISHNAVI S.J.',
  shortName: 'Vaishnavi S.J.',
  title: 'AI & Computer Vision Engineer',
  introLabel: 'AI & COMPUTER VISION ENGINEER',
  heroHeadlineBefore: 'I build intelligent systems that ',
  heroHeadlineHighlight: 'see beyond the ordinary.',
  heroDescription:
    'Building intelligent vision systems, 3D LiDAR pipelines and medical imaging platforms — from deep learning models to production-ready applications.',
  location: 'India',
  email: 'vaishnavisivakumar97@gmail.com',
  linkedin: 'https://www.linkedin.com/in/vaishnavi-sj/',
  github: 'https://github.com/vaishnavi-sreeji/',
  resumeUrl: './Vaishnavi_SJ_Resume.pdf',
  portraitUrl: './photov3.webp',
  referenceUrl: 'https://jtheta.ai/',
  education: [
    {
      degree: 'M.E. in Communication Systems',
      institution: 'Anna University, Chennai',
      period: '2018 – 2020'
    },
    {
      degree: 'B.E. in Electronics & Communication Engineering',
      institution: 'Anna University, Chennai',
      period: '2014 – 2018'
    }
  ],
  experience: [
    {
      role: 'AI/ML Engineer',
      company: 'JTheta.Ai',
      employmentType: 'Full-time',
      period: 'Mar 2025 – Present · 1 yr 10 months',
      url: 'https://jtheta.ai/',
      summary:
        'Engineering end-to-end 3D LiDAR point-cloud perception, volumetric clinical DICOM segmentation, and multi-planar medical image annotation platforms with AI-assisted workflows at JTheta.Ai.'
    },
    {
      role: 'Software Engineer',
      company: 'Klivolks Private Limited',
      period: '2023 – 2025',
      summary:
        'Researched and developed full-stack annotation suites, internal preconfigured-image software management tooling, and JWT-secured Flask microservices for Keralotsavam 2023 and Online Sports Booking System.'
    },
    {
      role: 'Computer Vision Engineer',
      company: 'Invendoi AI Solutions',
      period: '2022 – 2023',
      summary:
        'Developed real-time object detection, tracking, and recognition pipelines using YOLOv5, OpenCV, and DeepSORT on Nvidia Jetson Nano, reducing thermal false positives by 20%.'
    }
  ],
  metrics: [
    { value: '3+', label: 'Years Exp' },
    { value: '10+', label: 'AI Systems' },
    { value: '3', label: 'Platforms' },
    { value: '20%', label: 'Noise Cut' }
  ]
};

export const PROJECTS = [
  {
    id: 'medical-imaging-annotation',
    num: '01',
    sceneMode: 'medical',
    title: 'Medical Imaging Annotation Platform',
    subtitle: 'CT, MRI, X-Ray · DICOM',
    year: '2025',
    existingUrl: 'https://jtheta.ai/',
    hash: '#medical-imaging-annotation',
    image: './media/medical-dicom.jpg',
    shortDesc:
      'Annotate CT, MRI, X-Ray and DICOM datasets with segmentation masks, polygon annotation, keypoint metrics and clinical review workflows.',
    fullDesc:
      'Designed for clinical AI teams working with multi-modality radiology studies. Supports native DICOM ingestion across Brain MRI polygon segmentation, Chest X-Ray bounding boxes & scoliosis keypoints, Axial CT organ/lesion segmentation masks, AI-assisted pre-labeling via SAM and Mask R-CNN, and clinician quality assurance.',
    features: [
      'DICOM Support',
      'Segmentation Masks',
      'Polygon Annotation',
      'Keypoint Metrics',
      'AI Assisted Labeling'
    ],
    tags: ['Python', 'Django', 'SAM', 'Mask R-CNN', 'DICOM'],
    telemetry: 'BRAIN MRI · NEURAL MESH · THORACIC 3D'
  },
  {
    id: 'lidar-annotation',
    num: '02',
    sceneMode: 'lidar',
    title: 'LiDAR Annotation Platform',
    subtitle: '3D Point Clouds · AI Labeling',
    year: '2025',
    existingUrl: 'https://jtheta.ai/',
    hash: '#lidar-annotation',
    image: './media/lidar-platform.jpg',
    shortDesc:
      'Annotate 3D point clouds with cuboids, multi-camera synchronization, interpolation, and AI-assisted workflows.',
    fullDesc:
      'Built to accelerate autonomous-driving and spatial perception datasets. Operators label 3D bounding cuboids directly inside synchronized point-cloud frames while projecting boxes onto calibrated multi-camera views, running PointPillars pre-labeling, interpolating trajectories across sequences, and exporting cleanly to KITTI and NuScenes schemas.',
    features: [
      'Cuboid Annotation',
      'Multi-Camera Support',
      'AI Assisted Labeling',
      'Interpolation',
      'KITTI & NuScenes Export'
    ],
    tags: ['Python', 'FastAPI', 'OpenPCDet', 'PointPillars', 'PyTorch'],
    telemetry: '64-CH LIDAR · MULTI-CAM SYNC · KITTI / NUSCENES'
  },
  {
    id: 'image-annotation-platform',
    num: '03',
    sceneMode: 'vision',
    title: 'Image Annotation Platform',
    subtitle: 'Computer Vision · Datasets',
    year: '2024',
    existingUrl: 'https://jtheta.ai/',
    hash: '#image-annotation-platform',
    image: './media/image-annotation.jpg',
    shortDesc:
      'Create bounding boxes, polygons, masks and keypoint annotations with end-to-end dataset management.',
    fullDesc:
      'A unified workspace for general and geospatial vision projects. Teams manage datasets, assign tasks by role, run YOLOv8 and SAM-assisted predictions, log model-versus-human corrections for active learning, and export clean COCO, Pascal VOC, and YOLO training splits.',
    features: [
      'Bounding Boxes',
      'Segmentation Masks',
      'Polygons',
      'Keypoints',
      'Dataset Management'
    ],
    tags: ['Python', 'Django REST', 'YOLOv8', 'OpenCV', 'MongoDB', 'Docker'],
    telemetry: 'COCO · PASCAL VOC · YOLO · ACTIVE LEARNING'
  },
  {
    id: 'ir-guard-edge-vision',
    num: '04',
    sceneMode: 'edge',
    title: 'IR-Guard & Edge Vision',
    subtitle: 'Thermal YOLOv5 · Jetson Nano',
    year: '2023',
    existingUrl: 'https://jtheta.ai/',
    hash: '#ir-guard-edge-vision',
    image: './media/edge-thermal.jpg',
    shortDesc:
      'Real-time thermal animal detection and person line-crossing tracking on Nvidia Jetson Nano with a 20% false-positive reduction.',
    fullDesc:
      'At Invendoi AI Solutions, optimized YOLOv5 on thermal camera feeds with systematic hyperparameter tuning and evaluation, achieving a 20% reduction in false positives alongside a DeepSORT line-crossing tracker and InsightFace recognition for reliable perimeter monitoring on edge hardware.',
    features: [
      'Thermal Camera Feeds',
      '20% False-Positive Reduction',
      'DeepSORT Line Crossing',
      'Nvidia Jetson Nano',
      'InsightFace Recognition'
    ],
    tags: ['Python', 'YOLOv5', 'DeepSORT', 'OpenCV', 'TensorFlow', 'Jetson Nano'],
    telemetry: 'THERMAL IR · DEEPSORT TRAJECTORIES · JETSON NANO'
  }
];

export const EXTRA_SYSTEMS = {
  id: 'keralotsavam-microservices',
  num: '05',
  title: 'Keralotsavam & Sports Microservices',
  subtitle: 'Microservices · Flask & JWT',
  year: '2024',
  existingUrl: 'https://jtheta.ai/',
  image: './media/microservices-arch.jpg',
  shortDesc:
    'High-performance microservices platforms with JWT authentication, role-based access control and containerized deployment.',
  fullDesc:
    'Architected and delivered production Flask microservices for Keralotsavam 2023 and an Online Sports Booking System at Klivolks Private Limited, alongside an internal preconfigured-image software management tool.',
  tags: ['Python', 'Flask', 'JWT', 'MongoDB', 'Docker', 'REST APIs']
};

export const MEDICAL_PIPELINE = [
  { num: '01', title: 'DICOM Ingestion', desc: 'Native CT, MRI & X-Ray study parsing' },
  { num: '02', title: 'Multi-Planar MPR', desc: 'Synchronized Axial · Coronal · Sagittal' },
  { num: '03', title: 'Organ Segmentation', desc: 'Polygon contours & pixel-level masks' },
  { num: '04', title: 'AI Pre-Labeling', desc: 'SAM & Mask R-CNN assisted inference' },
  { num: '05', title: 'Quality Review', desc: 'Clinician verification & audit trails' }
];

export const CAPABILITIES = [
  {
    id: 'spatial',
    num: '01',
    tag: 'SPATIAL PERCEPTION',
    title: '3D & Spatial AI',
    summary:
      '3D point-cloud labeling workflows, multi-camera calibration synchronization and AI pre-labeling built for autonomous perception.',
    skills: [
      'LiDAR annotation',
      'PointPillars',
      'OpenPCDet',
      'Point-cloud processing',
      'Multi-camera synchronization',
      'KITTI and NuScenes'
    ],
    stack: 'Python · PyTorch · Three.js · Open3D'
  },
  {
    id: 'medical-vision',
    num: '02',
    tag: 'CLINICAL & 2D VISION',
    title: 'Medical & 2D Vision',
    summary:
      'High-precision segmentation engines and multi-stage quality review loops across volumetric radiology studies and vision datasets.',
    skills: [
      'DICOM',
      'MONAI',
      'YOLO',
      'SAM',
      'Mask R-CNN',
      'OpenCV',
      'Segmentation workflows'
    ],
    stack: 'Python · PyTorch · TensorFlow · OpenCV'
  },
  {
    id: 'backend-mlops',
    num: '03',
    tag: 'INFRASTRUCTURE & EDGE',
    title: 'Backend & MLOps',
    summary:
      'Scalable inference APIs, JWT-secured Python microservices, containerized pipelines and edge deployment on embedded hardware.',
    skills: [
      'Python',
      'Django',
      'FastAPI',
      'Docker',
      'JWT',
      'Model deployment',
      'Inference microservices'
    ],
    stack: 'FastAPI · Django · Flask · Docker · MongoDB'
  }
];

export const CHAPTERS = [
  { id: 'hero', code: 'FIG. 00', label: 'OVERVIEW — SPATIAL VISION' },
  { id: 'work', code: 'FIG. 01', label: 'SELECTED WORK — 4 SYSTEMS' },
  { id: 'capabilities', code: 'FIG. 02', label: 'CAPABILITIES — 3 DIMENSIONS' },
  { id: 'about', code: 'FIG. 03', label: 'ABOUT — ENGINEER PROFILE' },
  { id: 'contact', code: 'FIG. 04', label: 'CONTACT — COLLABORATE' }
];
