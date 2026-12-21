export const PROJECTS = [
  {
    id: 'educore-lms',
    featured: true,
    category: 'MERN Stack',
    year: '2026',
    title: 'EduCore – Learning Management System',
    tagline: 'Multi-role LMS with authentication, role-based access, email alerts & Razorpay.',
    summary:
      'Contributed to a full-stack Learning Management System featuring secure authentication, role-based access control, course management, automated email notifications, and Razorpay payment integration.',
    metrics: [
      { value: 'MERN', label: 'Core Architecture' },
      { value: 'RBAC', label: 'Multi-Role Auth' },
      { value: 'AWS', label: 'Docker & CI/CD' },
    ],
    stack: ['MongoDB', 'Express.js', 'React', 'Node.js', 'REST APIs', 'Razorpay', 'Docker', 'AWS', 'CI/CD'],
    accentGradient: 'from-amber-400/20 via-stone-900/40 to-orange-500/20',
    visualMotif: 'workspace',
    liveUrl: '#contact',
    repoUrl: 'https://github.com/Nouriensha',
    caseStudy: {
      challenge:
        'Delivering a unified multi-role learning platform capable of separating student, instructor, and admin permissions while handling course enrollments, payments, and transactional notifications reliably.',
      solution:
        'Built REST API and database-backed workflows using MongoDB, Express.js, React, and Node.js, integrating Razorpay for payments, automated email notifications, and containerized AWS deployments via Docker.',
      outcomes: [
        'Implemented multi-role authentication and role-based access control across course workflows.',
        'Integrated Razorpay checkout and automated email notification pipelines.',
        'Containerized services with Docker and supported environment setup, AWS deployment, and CI/CD.',
      ],
      architecture: [
        'React client UI → Express.js REST APIs with role-based auth middleware',
        'MongoDB database-backed models for users, courses, enrollments, and payment records',
        'Dockerized services deployed on AWS with CI/CD workflow automation',
      ],
    },
  },
  {
    id: 'coarasco-lms-platform',
    featured: false,
    category: 'Industry Internship',
    year: '2026',
    title: 'Coarasco Enterprise LMS Engineering',
    tagline: 'Production MERN feature delivery, cross-stack debugging & AWS DevOps workflows.',
    summary:
      'Developed and maintained full-stack LMS modules during a 10-month Associate Software Developer internship at Coarasco Software Solutions in an Agile engineering team.',
    metrics: [
      { value: '10 mo', label: 'Internship Tenure' },
      { value: 'Full-Stack', label: 'MERN + REST' },
      { value: 'Agile', label: 'Team Delivery' },
    ],
    stack: ['React', 'Node.js', 'Express.js', 'MongoDB', 'AWS', 'Docker', 'CI/CD'],
    accentGradient: 'from-amber-500/20 via-stone-900/50 to-amber-300/15',
    visualMotif: 'telemetry',
    liveUrl: '#contact',
    repoUrl: 'https://github.com/Nouriensha',
    caseStudy: {
      challenge:
        'Maintaining feature velocity and reliability across frontend components, backend APIs, database queries, and deployment environments.',
      solution:
        'Collaborated with cross-functional developers to build authentication, RBAC, and course management APIs while investigating and resolving defects across the entire stack.',
      outcomes: [
        'Delivered production-ready LMS features using MongoDB, Express.js, React, and Node.js.',
        'Resolved defects spanning React UI, REST endpoints, database interactions, and deployment configs.',
        'Supported Docker-based workflows, AWS application deployment, and CI/CD practices.',
      ],
      architecture: [
        'Modular React frontend consuming authenticated Express.js REST APIs',
        'MongoDB data layer with validated schemas and role-scoped queries',
        'Docker Compose & AWS deployment pipelines supporting Agile sprints',
      ],
    },
  },
  {
    id: 'fullstack-rest-suite',
    featured: false,
    category: 'Full-Stack Web',
    year: '2024',
    title: 'Full-Stack REST & Responsive Web Suite',
    tagline: 'End-to-end web components, REST API integration & responsive UI engineering.',
    summary:
      'Built and debugged full-stack web components, integrated REST API workflows, and improved responsiveness across remote engagements at Pantech Solutions and CodSoft.',
    metrics: [
      { value: 'REST', label: 'API Integration' },
      { value: 'Responsive', label: 'Cross-Device UI' },
      { value: '2024', label: 'Remote Delivery' },
    ],
    stack: ['JavaScript', 'React', 'Node.js', 'Express.js', 'MySQL', 'MongoDB', 'Git'],
    accentGradient: 'from-stone-700/30 via-stone-900/60 to-amber-500/20',
    visualMotif: 'mesh',
    liveUrl: '#contact',
    repoUrl: 'https://github.com/Nouriensha',
    caseStudy: {
      challenge:
        'Improving web application responsiveness, resolving frontend/backend integration bugs, and delivering clean user workflows across remote projects.',
      solution:
        'Engineered responsive web pages paired with supporting backend endpoints, debugging REST data flows and optimizing UI behavior across screen sizes.',
      outcomes: [
        'Developed and debugged both frontend and backend application components.',
        'Integrated REST API workflows and improved overall application responsiveness.',
      ],
      architecture: [
        'Responsive client views backed by modular Node.js/Express REST endpoints',
        'Structured relational (MySQL) and NoSQL (MongoDB) data integration',
      ],
    },
  },
]
