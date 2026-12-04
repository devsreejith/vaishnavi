/**
 * Centralized copy & project metadata for VAISHNAVI S.J.
 * Edit this file to update brand copy, projects, services, or links.
 */
window.PORTFOLIO_CONTENT = {
  brand: {
    name: 'VAISHNAVI S.J.',
    role: 'AI & Computer Vision Engineer',
    location: 'India',
    timezone: 'Asia/Kolkata',
    tzLabel: 'IST',
    cityCode: 'IND',
    coords: '20.5937° N, 78.9629° E',
    email: 'vaishnavisivakumar97@gmail.com',
    linkedin: 'https://www.linkedin.com/in/vaishnavi-sj/',
    github: 'https://github.com/vaishnavi-sreeji/',
    availability: 'Open to AI & CV roles'
  },
  projects: [
    {
      id: 'lidar-annotation',
      num: '01',
      title: 'LiDAR Annotation Platform',
      category: '3D Point Clouds · AI Labeling',
      filter: 'lidar',
      year: '2025',
      previewLabel: '01 / 3D LIDAR POINT CLOUDS',
      previewImage: 'media/lidar-platform.jpg',
      summary: 'Annotate 3D point clouds with cuboids, multi-camera synchronization, interpolation, and AI-assisted workflows.',
      features: [
        'Cuboid Annotation',
        'Multi-Camera Support',
        'AI Assisted Labeling',
        'Interpolation',
        'KITTI & NuScenes Export'
      ],
      stack: ['Python', 'FastAPI', 'OpenPCDet', 'PointPillars', 'Three.js', 'WebGL']
    },
    {
      id: 'medical-imaging-annotation',
      num: '02',
      title: 'Medical Imaging Annotation',
      category: 'CT, MRI, X-Ray · DICOM',
      filter: 'medical',
      year: '2025',
      previewLabel: '02 / MEDICAL IMAGING DICOM',
      previewImage: 'media/medical-dicom.jpg',
      summary: 'Annotate CT, MRI, X-Ray and DICOM datasets with segmentation and review workflows.',
      features: [
        'DICOM Support',
        'Segmentation Masks',
        'Polygon Annotation',
        'Quality Review',
        'AI Assisted Labeling'
      ],
      stack: ['Python', 'Django', 'SAM', 'Mask R-CNN', 'Cornerstone', 'DICOM']
    },
    {
      id: 'image-annotation-platform',
      num: '03',
      title: 'Image Annotation Platform',
      category: 'Computer Vision · Datasets',
      filter: 'vision',
      year: '2024',
      previewLabel: '03 / COMPUTER VISION DATASETS',
      previewImage: 'media/image-annotation.jpg',
      summary: 'Create bounding boxes, polygons, masks and keypoint annotations for computer vision projects.',
      features: [
        'Bounding Boxes',
        'Segmentation Masks',
        'Polygons',
        'Keypoints',
        'Dataset Management'
      ],
      stack: ['Python', 'Django REST', 'YOLOv8', 'OpenCV', 'MongoDB', 'Docker']
    },
    {
      id: 'ir-guard-edge-vision',
      num: '04',
      title: 'IR-Guard & Edge Vision',
      category: 'Thermal YOLOv5 · Jetson Nano',
      filter: 'vision',
      year: '2023',
      previewLabel: '04 / THERMAL & EDGE INFERENCE',
      previewImage: 'media/edge-thermal.jpg',
      summary: 'Real-time thermal animal detection and line-crossing person tracking on Nvidia Jetson Nano with a 20% reduction in false positives.',
      features: [
        'Thermal YOLOv5 Optimization',
        'DeepSORT Person Tracking',
        'Nvidia Jetson Nano Edge',
        '20% False-Positive Reduction',
        'Real-Time Alert Pipeline'
      ],
      stack: ['Python', 'YOLOv5', 'OpenCV', 'DeepSORT', 'Jetson Nano', 'PyTorch']
    }
  ]
};
