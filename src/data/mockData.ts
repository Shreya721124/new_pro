export interface Employee {
  id: string;
  name: string;
  email: string;
  phone: string;
  photo: string;
  dob: string;
  gender: string;
  bloodGroup: string;
  nationality: string;
  maritalStatus: string;
  department: 'Engineering' | 'Product' | 'HR' | 'Sales' | 'Finance' | 'Marketing';
  designation: string;
  reportingManager: string;
  joiningDate: string;
  employmentType: 'Full-Time' | 'Part-Time' | 'Contract' | 'Intern';
  status: 'Active' | 'On-Leave' | 'Terminated';
  skills: string[];
  experienceYears: number;
  education: string;
  certifications: string[];
  salary: {
    basic: number;
    hra: number;
    allowances: number;
    deductions: number;
    tax: number;
    net: number;
    pf: number;
    esi: number;
    insurance: number;
  };
  emergencyContact: {
    name: string;
    relationship: string;
    phone: string;
  };
  bankDetails: {
    accountName: string;
    accountNumber: string;
    bankName: string;
    ifscCode: string;
  };
  assets: {
    id: string;
    type: string;
    name: string;
    serialNumber: string;
    assignedDate: string;
  }[];
}

export interface Job {
  id: string;
  title: string;
  department: string;
  location: string;
  type: string;
  status: 'Open' | 'Closed' | 'Draft';
  applicantsCount: number;
  description: string;
  salaryRange: string;
}

export interface Candidate {
  id: string;
  name: string;
  email: string;
  phone: string;
  jobTitle: string;
  status: 'Applied' | 'Screened' | 'Interview' | 'Offered' | 'Rejected';
  experienceYears: number;
  resumeUrl: string;
  aiScore: number; // 0-100
  aiScreeningSummary: string;
  interviews: {
    round: string;
    date: string;
    interviewer: string;
    feedback: string;
    rating: number; // 1-5
  }[];
}

export interface LeaveRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  department: string;
  leaveType: 'Casual' | 'Sick' | 'Earned' | 'Maternity' | 'Paternity' | 'Work From Home' | 'Comp Off' | 'Unpaid';
  startDate: string;
  endDate: string;
  days: number;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  appliedDate: string;
}

export interface AttendanceRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  date: string;
  checkIn: string;
  checkOut: string | null;
  status: 'Present' | 'Late' | 'Absent' | 'On-Leave';
  overtimeMinutes: number;
  breakMinutes: number;
  location: string;
  device: string;
  correctionRequested: boolean;
  correctionDetails?: {
    proposedCheckIn: string;
    proposedCheckOut: string;
    reason: string;
  };
}

export interface Goal {
  id: string;
  employeeId: string;
  title: string;
  type: 'OKR' | 'KPI' | 'Personal';
  target: string;
  progress: number; // 0-100
  status: 'Not-Started' | 'In-Progress' | 'Completed' | 'Deferred';
  dueDate: string;
}

export interface Course {
  id: string;
  title: string;
  category: string;
  duration: string;
  modulesCount: number;
  enrolledCount: number;
  rating: number;
  image: string;
}

export interface Ticket {
  id: string;
  employeeName: string;
  title: string;
  category: 'IT support' | 'HR Query' | 'Payroll issues' | 'Facilities';
  priority: 'Low' | 'Medium' | 'High';
  status: 'Open' | 'In-Progress' | 'Resolved' | 'Closed';
  assignedTo: string;
  createdDate: string;
}

export interface Asset {
  id: string;
  name: string;
  type: 'Laptop' | 'Mobile' | 'Monitor' | 'Accessories' | 'License';
  serialNumber: string;
  value: number;
  status: 'Assigned' | 'Available' | 'Under-Maintenance' | 'Scrapped';
  assignedTo?: string;
  purchaseDate: string;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  author: string;
  date: string;
  category: 'General' | 'Event' | 'Policy' | 'Alert';
}

export interface AuditLog {
  id: string;
  user: string;
  role: string;
  action: string;
  ipAddress: string;
  timestamp: string;
  status: 'Success' | 'Failed';
}

// ---------------- MOCK DATA ARRAYS ----------------

export const mockEmployees: Employee[] = [
  {
    id: "EMP-2026-001",
    name: "Sarah Jenkins",
    email: "sarah.j@helixhrms.com",
    phone: "+1 (555) 019-2834",
    photo: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150",
    dob: "1990-05-12",
    gender: "Female",
    bloodGroup: "O+",
    nationality: "American",
    maritalStatus: "Married",
    department: "Engineering",
    designation: "Principal Engineer",
    reportingManager: "Marcus Vance (VP Engineering)",
    joiningDate: "2021-03-15",
    employmentType: "Full-Time",
    status: "Active",
    skills: ["React", "TypeScript", "Node.js", "PostgreSQL", "System Architecture", "AWS"],
    experienceYears: 8,
    education: "M.S. in Computer Science, Stanford University",
    certifications: ["AWS Solutions Architect", "Scrum Master"],
    salary: {
      basic: 7500,
      hra: 3000,
      allowances: 1500,
      deductions: 800,
      tax: 1200,
      net: 10000,
      pf: 450,
      esi: 150,
      insurance: 200
    },
    emergencyContact: {
      name: "David Jenkins",
      relationship: "Spouse",
      phone: "+1 (555) 019-5839"
    },
    bankDetails: {
      accountName: "Sarah Jenkins",
      accountNumber: "**********4829",
      bankName: "Chase Bank",
      ifscCode: "CHASUS33"
    },
    assets: [
      { id: "AST-9832", type: "Laptop", name: "MacBook Pro M3 Max 16\"", serialNumber: "C02XYZ8392K", assignedDate: "2024-01-10" },
      { id: "AST-1049", type: "Monitor", name: "Dell UltraSharp 32\" 4K", serialNumber: "CN-039KDL-18302", assignedDate: "2021-03-20" }
    ]
  },
  {
    id: "EMP-2026-002",
    name: "Alex Rivera",
    email: "alex.r@helixhrms.com",
    phone: "+1 (555) 021-9382",
    photo: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150",
    dob: "1988-11-22",
    gender: "Male",
    bloodGroup: "A-",
    nationality: "Canadian",
    maritalStatus: "Single",
    department: "Product",
    designation: "Senior Product Manager",
    reportingManager: "Diana Chen (CPO)",
    joiningDate: "2022-06-01",
    employmentType: "Full-Time",
    status: "Active",
    skills: ["Product Roadmap", "SQL", "Agile", "User Research", "A/B Testing"],
    experienceYears: 10,
    education: "B.B.A. in Marketing, University of Toronto",
    certifications: ["Pragmatic Institute Certified (Level VI)"],
    salary: {
      basic: 6800,
      hra: 2700,
      allowances: 1300,
      deductions: 700,
      tax: 1100,
      net: 9000,
      pf: 400,
      esi: 120,
      insurance: 180
    },
    emergencyContact: {
      name: "Maria Rivera",
      relationship: "Mother",
      phone: "+1 (555) 021-3948"
    },
    bankDetails: {
      accountName: "Alex Rivera",
      accountNumber: "**********9283",
      bankName: "Royal Bank of Canada",
      ifscCode: "ROYACAC2"
    },
    assets: [
      { id: "AST-9281", type: "Laptop", name: "ThinkPad X1 Carbon Gen 11", serialNumber: "L3-KJD8291", assignedDate: "2022-06-01" }
    ]
  },
  {
    id: "EMP-2026-003",
    name: "Emily Watson",
    email: "emily.w@helixhrms.com",
    phone: "+1 (555) 018-4920",
    photo: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150",
    dob: "1994-03-08",
    gender: "Female",
    bloodGroup: "B+",
    nationality: "British",
    maritalStatus: "Single",
    department: "HR",
    designation: "HR Operations Lead",
    reportingManager: "Sophia Martinez (CHRO)",
    joiningDate: "2023-01-15",
    employmentType: "Full-Time",
    status: "Active",
    skills: ["Onboarding", "Conflict Resolution", "Workday", "Compensation & Benefits"],
    experienceYears: 5,
    education: "B.A. in Human Resources, University of Manchester",
    certifications: ["SHRM-CP"],
    salary: {
      basic: 4500,
      hra: 1800,
      allowances: 900,
      deductions: 500,
      tax: 700,
      net: 6000,
      pf: 300,
      esi: 100,
      insurance: 150
    },
    emergencyContact: {
      name: "Arthur Watson",
      relationship: "Father",
      phone: "+44 7911 123456"
    },
    bankDetails: {
      accountName: "Emily Watson",
      accountNumber: "**********2831",
      bankName: "Barclays Bank",
      ifscCode: "BARCGB22"
    },
    assets: [
      { id: "AST-8291", type: "Laptop", name: "MacBook Air M2 13\"", serialNumber: "C02DK928K", assignedDate: "2023-01-15" }
    ]
  },
  {
    id: "EMP-2026-004",
    name: "Vikram Mehta",
    email: "vikram.m@helixhrms.com",
    phone: "+91 98765 43210",
    photo: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150",
    dob: "1992-08-25",
    gender: "Male",
    bloodGroup: "AB+",
    nationality: "Indian",
    maritalStatus: "Married",
    department: "Engineering",
    designation: "Senior Frontend Engineer",
    reportingManager: "Sarah Jenkins (Principal Engineer)",
    joiningDate: "2023-09-01",
    employmentType: "Full-Time",
    status: "Active",
    skills: ["React", "Next.js", "Tailwind CSS", "TypeScript", "State Management"],
    experienceYears: 6,
    education: "B.Tech in Computer Science, IIT Bombay",
    certifications: [],
    salary: {
      basic: 5200,
      hra: 2100,
      allowances: 1000,
      deductions: 600,
      tax: 800,
      net: 6900,
      pf: 350,
      esi: 110,
      insurance: 160
    },
    emergencyContact: {
      name: "Pooja Mehta",
      relationship: "Spouse",
      phone: "+91 98765 43211"
    },
    bankDetails: {
      accountName: "Vikram Mehta",
      accountNumber: "**********938291",
      bankName: "HDFC Bank",
      ifscCode: "HDFC0000104"
    },
    assets: [
      { id: "AST-8239", type: "Laptop", name: "MacBook Pro M3 Pro 14\"", serialNumber: "C02FLK832L", assignedDate: "2023-09-01" },
      { id: "AST-1044", type: "Accessories", name: "Apple Magic Keyboard & Mouse", serialNumber: "KYBD928392", assignedDate: "2023-09-01" }
    ]
  },
  {
    id: "EMP-2026-005",
    name: "Marcus Vance",
    email: "marcus.v@helixhrms.com",
    phone: "+1 (555) 039-4829",
    photo: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150",
    dob: "1980-04-18",
    gender: "Male",
    bloodGroup: "O-",
    nationality: "American",
    maritalStatus: "Married",
    department: "Engineering",
    designation: "VP Engineering",
    reportingManager: "Julia Roberts (CEO)",
    joiningDate: "2019-10-01",
    employmentType: "Full-Time",
    status: "Active",
    skills: ["Engineering leadership", "Budgeting", "Cloud Architecture", "Agile Scaling"],
    experienceYears: 18,
    education: "MBA, Harvard Business School; B.S. in Software Engineering, MIT",
    certifications: [],
    salary: {
      basic: 12000,
      hra: 4500,
      allowances: 2500,
      deductions: 1200,
      tax: 2300,
      net: 15500,
      pf: 600,
      esi: 180,
      insurance: 250
    },
    emergencyContact: {
      name: "Helen Vance",
      relationship: "Spouse",
      phone: "+1 (555) 039-4920"
    },
    bankDetails: {
      accountName: "Marcus Vance",
      accountNumber: "**********0394",
      bankName: "Chase Bank",
      ifscCode: "CHASUS33"
    },
    assets: [
      { id: "AST-7291", type: "Laptop", name: "MacBook Pro M3 Max 16\"", serialNumber: "C02HLX920L", assignedDate: "2024-01-10" },
      { id: "AST-9021", type: "Mobile", name: "iPhone 15 Pro Max 256GB", serialNumber: "IPH15PM9823", assignedDate: "2023-09-25" }
    ]
  },
  {
    id: "EMP-2026-006",
    name: "Chloe Dubois",
    email: "chloe.d@helixhrms.com",
    phone: "+33 6 1234 5678",
    photo: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150",
    dob: "1993-07-30",
    gender: "Female",
    bloodGroup: "A+",
    nationality: "French",
    maritalStatus: "Single",
    department: "Sales",
    designation: "Enterprise Account Executive",
    reportingManager: "George Lawson (VP Sales)",
    joiningDate: "2024-02-15",
    employmentType: "Full-Time",
    status: "On-Leave",
    skills: ["Enterprise Sales", "Negotiation", "CRM", "B2B Marketing"],
    experienceYears: 7,
    education: "Master in Management, HEC Paris",
    certifications: [],
    salary: {
      basic: 5000,
      hra: 2000,
      allowances: 2200, // Sales commission mock
      deductions: 600,
      tax: 900,
      net: 7700,
      pf: 300,
      esi: 100,
      insurance: 150
    },
    emergencyContact: {
      name: "Jean Dubois",
      relationship: "Brother",
      phone: "+33 6 9876 5432"
    },
    bankDetails: {
      accountName: "Chloe Dubois",
      accountNumber: "**********9283",
      bankName: "Société Générale",
      ifscCode: "SOGEFRPP"
    },
    assets: [
      { id: "AST-2039", type: "Laptop", name: "HP EliteBook 840 G10", serialNumber: "HP840G10-928", assignedDate: "2024-02-15" }
    ]
  }
];

export const mockJobs: Job[] = [
  {
    id: "JOB-101",
    title: "Senior Backend Developer (Node.js)",
    department: "Engineering",
    location: "San Francisco, CA / Remote",
    type: "Full-Time",
    status: "Open",
    applicantsCount: 34,
    description: "Looking for an experienced Node.js developer to design and scale serverless APIs and manage PostgreSQL databases using Prisma.",
    salaryRange: "$130,000 - $160,000"
  },
  {
    id: "JOB-102",
    title: "Staff Product Designer",
    department: "Product",
    location: "New York, NY / Hybrid",
    type: "Full-Time",
    status: "Open",
    applicantsCount: 18,
    description: "Lead UI/UX design efforts for our enterprise B2B portal. Experience in high-fidelity prototyping, design systems, and user research is required.",
    salaryRange: "$150,000 - $185,000"
  },
  {
    id: "JOB-103",
    title: "Talent Acquisition Manager",
    department: "HR",
    location: "London, UK / Hybrid",
    type: "Full-Time",
    status: "Draft",
    applicantsCount: 0,
    description: "Manage end-to-end recruitment lifecycle and lead a team of tech recruiters.",
    salaryRange: "£65,000 - £75,000"
  },
  {
    id: "JOB-104",
    title: "Lead Devops Engineer",
    department: "Engineering",
    location: "Remote (US/Canada)",
    type: "Full-Time",
    status: "Open",
    applicantsCount: 42,
    description: "Manage Terraform infrastructure on AWS, build CI/CD pipelines, and administer Kubernetes clusters.",
    salaryRange: "$160,000 - $190,000"
  }
];

export const mockCandidates: Candidate[] = [
  {
    id: "CAN-001",
    name: "James Thorne",
    email: "james.thorne@gmail.com",
    phone: "+1 (555) 839-2810",
    jobTitle: "Senior Backend Developer (Node.js)",
    status: "Interview",
    experienceYears: 7,
    resumeUrl: "james_thorne_resume.pdf",
    aiScore: 92,
    aiScreeningSummary: "Strong candidate matching 92% of requirements. Demonstrated expertise in Node.js, Express, Postgres, and AWS. Strong experience in system design. Minor gap: limited experience with Redis caching.",
    interviews: [
      { round: "HR Screening", date: "2026-06-20", interviewer: "Emily Watson", feedback: "Excellent communicator, aligns well with company culture, salary expectations are within budget.", rating: 5 },
      { round: "Technical Round", date: "2026-06-25", interviewer: "Sarah Jenkins", feedback: "Deep understanding of Node event loop, SQL indexing, and database locks. Solved coding problems with clean, O(N) complexity solutions.", rating: 4 }
    ]
  },
  {
    id: "CAN-002",
    name: "Elena Rostova",
    email: "e.rostova@techy.io",
    phone: "+1 (555) 728-1930",
    jobTitle: "Senior Backend Developer (Node.js)",
    status: "Applied",
    experienceYears: 5,
    resumeUrl: "elena_r_backend.pdf",
    aiScore: 78,
    aiScreeningSummary: "Good Node.js experience, but resume focuses heavily on Python/Django. Skills match around 78%. Recommended for further screening.",
    interviews: []
  },
  {
    id: "CAN-003",
    name: "Ryan Reynolds",
    email: "ryan.r@designhub.co",
    phone: "+1 (555) 302-8491",
    jobTitle: "Staff Product Designer",
    status: "Offered",
    experienceYears: 12,
    resumeUrl: "ryan_reynolds_portfolio.pdf",
    aiScore: 96,
    aiScreeningSummary: "Outstanding design portfolio showing complex enterprise dashboards. Expert in Figma, design systems, and product strategy. Recommended for immediate hire.",
    interviews: [
      { round: "Portfolio Review", date: "2026-06-15", interviewer: "Alex Rivera", feedback: "Exemplary presentation. Highlighted clear business outcomes for design modifications. Strong visual and interaction design chops.", rating: 5 },
      { round: "C-Level Interview", date: "2026-06-22", interviewer: "Diana Chen", feedback: "Visionary product thinker. Fits perfectly into the product organization leadership.", rating: 5 }
    ]
  },
  {
    id: "CAN-004",
    name: "Michael Chang",
    email: "m.chang@devops.pro",
    phone: "+1 (555) 482-0192",
    jobTitle: "Lead Devops Engineer",
    status: "Rejected",
    experienceYears: 4,
    resumeUrl: "michael_chang_ops.pdf",
    aiScore: 54,
    aiScreeningSummary: "Candidate lacks required AWS architecture experience (only 1 year). Incomplete details on Kubernetes administration. Skills match 54%. Not recommended.",
    interviews: []
  }
];

export const mockLeaveRequests: LeaveRequest[] = [
  {
    id: "LV-201",
    employeeId: "EMP-2026-004",
    employeeName: "Vikram Mehta",
    department: "Engineering",
    leaveType: "Casual",
    startDate: "2026-07-10",
    endDate: "2026-07-12",
    days: 3,
    reason: "Family gathering in hometown",
    status: "Pending",
    appliedDate: "2026-07-02"
  },
  {
    id: "LV-202",
    employeeId: "EMP-2026-006",
    employeeName: "Chloe Dubois",
    department: "Sales",
    leaveType: "Sick",
    startDate: "2026-07-03",
    endDate: "2026-07-05",
    days: 3,
    reason: "Severe viral fever",
    status: "Approved",
    appliedDate: "2026-07-03"
  },
  {
    id: "LV-203",
    employeeId: "EMP-2026-002",
    employeeName: "Alex Rivera",
    department: "Product",
    leaveType: "Earned",
    startDate: "2026-08-15",
    endDate: "2026-08-25",
    days: 8,
    reason: "Summer vacation with family",
    status: "Pending",
    appliedDate: "2026-07-01"
  },
  {
    id: "LV-204",
    employeeId: "EMP-2026-003",
    employeeName: "Emily Watson",
    department: "HR",
    leaveType: "Casual",
    startDate: "2026-06-15",
    endDate: "2026-06-16",
    days: 2,
    reason: "Personal work",
    status: "Approved",
    appliedDate: "2026-06-12"
  }
];

export const mockLeaveBalances = {
  "EMP-2026-001": { Casual: 8, Sick: 10, Earned: 22, Maternity: 0, Paternity: 0, WFH: 15 },
  "EMP-2026-002": { Casual: 6, Sick: 8, Earned: 14, Maternity: 0, Paternity: 0, WFH: 12 },
  "EMP-2026-003": { Casual: 9, Sick: 12, Earned: 18, Maternity: 0, Paternity: 0, WFH: 20 },
  "EMP-2026-004": { Casual: 7, Sick: 5, Earned: 11, Maternity: 0, Paternity: 10, WFH: 18 },
  "EMP-2026-005": { Casual: 10, Sick: 14, Earned: 28, Maternity: 0, Paternity: 0, WFH: 30 },
  "EMP-2026-006": { Casual: 5, Sick: 9, Earned: 10, Maternity: 80, Paternity: 0, WFH: 10 }
};

export const mockAttendanceRecords: AttendanceRecord[] = [
  {
    id: "ATT-1001",
    employeeId: "EMP-2026-001",
    employeeName: "Sarah Jenkins",
    date: "2026-07-03",
    checkIn: "08:55",
    checkOut: "18:05",
    status: "Present",
    overtimeMinutes: 0,
    breakMinutes: 60,
    location: "Main HQ, Office Block B (Geofenced)",
    device: "Biometric Portal - 03",
    correctionRequested: false
  },
  {
    id: "ATT-1002",
    employeeId: "EMP-2026-004",
    employeeName: "Vikram Mehta",
    date: "2026-07-03",
    checkIn: "09:45",
    checkOut: "18:15",
    status: "Late",
    overtimeMinutes: 0,
    breakMinutes: 45,
    location: "Remote (Work From Home)",
    device: "Web Clock-In (GPS: 19.076, 72.877)",
    correctionRequested: false
  },
  {
    id: "ATT-1003",
    employeeId: "EMP-2026-002",
    employeeName: "Alex Rivera",
    date: "2026-07-03",
    checkIn: "09:05",
    checkOut: "18:30",
    status: "Present",
    overtimeMinutes: 30,
    breakMinutes: 50,
    location: "Main HQ, Office Block B (Geofenced)",
    device: "QR Scan App",
    correctionRequested: false
  },
  {
    id: "ATT-1004",
    employeeId: "EMP-2026-003",
    employeeName: "Emily Watson",
    date: "2026-07-03",
    checkIn: "08:50",
    checkOut: null,
    status: "Late", // Missing checkout anomaly
    overtimeMinutes: 0,
    breakMinutes: 60,
    location: "Main HQ, Office Block B (Geofenced)",
    device: "Biometric Portal - 01",
    correctionRequested: true,
    correctionDetails: {
      proposedCheckIn: "08:50",
      proposedCheckOut: "18:00",
      reason: "Forgot to check out while rushing to an emergency HR meeting."
    }
  }
];

export const mockGoals: Goal[] = [
  { id: "G-301", employeeId: "EMP-2026-001", title: "Migrate database instance to multi-region cluster", type: "OKR", target: "Zero downtime migration completed", progress: 85, status: "In-Progress", dueDate: "2026-07-31" },
  { id: "G-302", employeeId: "EMP-2026-004", title: "Implement new dashboard components with 95% test coverage", type: "OKR", target: "Coverage > 95% in Vitest", progress: 60, status: "In-Progress", dueDate: "2026-08-15" },
  { id: "G-303", employeeId: "EMP-2026-002", title: "Launch employee onboarding redesign", type: "OKR", target: "Decrease onboarding churn by 15%", progress: 100, status: "Completed", dueDate: "2026-06-30" },
  { id: "G-304", employeeId: "EMP-2026-003", title: "Optimize hiring pipeline metrics", type: "KPI", target: "Time-to-hire under 25 days", progress: 40, status: "In-Progress", dueDate: "2026-09-30" }
];

export const mockCourses: Course[] = [
  { id: "CRS-01", title: "Introduction to Enterprise Security Practices", category: "Security & Compliance", duration: "2h 30m", modulesCount: 5, enrolledCount: 145, rating: 4.8, image: "https://images.unsplash.com/photo-1563986768609-322da13575f3?w=300" },
  { id: "CRS-02", title: "React 19 & Next.js Advanced Architecture", category: "Technical Development", duration: "6h 45m", modulesCount: 12, enrolledCount: 68, rating: 4.9, image: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=300" },
  { id: "CRS-03", title: "Effective Interviewing & Unbiased Feedback", category: "Leadership & Management", duration: "3h 15m", modulesCount: 6, enrolledCount: 22, rating: 4.7, image: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=300" }
];

export const mockTickets: Ticket[] = [
  { id: "TCK-8021", employeeName: "Vikram Mehta", title: "External monitor displaying black screen", category: "IT support", priority: "Medium", status: "In-Progress", assignedTo: "Dave Miller (IT Support)", createdDate: "2026-07-03" },
  { id: "TCK-8022", employeeName: "Sarah Jenkins", title: "Tax deduction mismatched on June payslip", category: "Payroll issues", priority: "High", status: "Open", assignedTo: "Finance Team", createdDate: "2026-07-04" },
  { id: "TCK-8023", employeeName: "Chloe Dubois", title: "Requesting access token for HubSpot CRM", category: "IT support", priority: "Low", status: "Resolved", assignedTo: "Dave Miller (IT Support)", createdDate: "2026-06-28" }
];

export const mockAssets: Asset[] = [
  { id: "AST-9832", name: "MacBook Pro 16\" M3 Max", type: "Laptop", serialNumber: "C02XYZ8392K", value: 3499, status: "Assigned", assignedTo: "Sarah Jenkins", purchaseDate: "2024-01-05" },
  { id: "AST-9281", name: "ThinkPad X1 Carbon Gen 11", type: "Laptop", serialNumber: "L3-KJD8291", value: 1899, status: "Assigned", assignedTo: "Alex Rivera", purchaseDate: "2022-06-01" },
  { id: "AST-8239", name: "MacBook Pro 14\" M3 Pro", type: "Laptop", serialNumber: "C02FLK832L", value: 2499, status: "Assigned", assignedTo: "Vikram Mehta", purchaseDate: "2023-09-01" },
  { id: "AST-4091", name: "Apple Studio Display 27\"", type: "Monitor", serialNumber: "STD-DISP-9382", value: 1599, status: "Available", purchaseDate: "2023-09-01" },
  { id: "AST-1049", name: "Dell UltraSharp 32\" 4K", type: "Monitor", serialNumber: "CN-039KDL-18302", value: 899, status: "Assigned", assignedTo: "Sarah Jenkins", purchaseDate: "2021-03-20" },
  { id: "AST-7722", name: "iPad Pro 11\" M2 Wifi", type: "Mobile", serialNumber: "IPD-M2-8392", value: 799, status: "Under-Maintenance", purchaseDate: "2023-05-15" }
];

export const mockAnnouncements: Announcement[] = [
  { id: "ANN-501", title: "Q3 Townhall & Product Strategy Update", content: "Join us this coming Friday at 10:00 AM EST for our global Q3 Townhall meeting. Julia Roberts (CEO) and Diana Chen (CPO) will share business progress and product roadmap details.", author: "Sophia Martinez (CHRO)", date: "2026-07-03", category: "Event" },
  { id: "ANN-502", title: "New Remote Work & Office Hotdesking Policy", content: "We are introducing an updated Hotdesking reservation portal on Helix for hybrid workers. Commencing July 15th, please book your seat before visiting office Block B.", author: "Emily Watson (HR Lead)", date: "2026-07-02", category: "Policy" },
  { id: "ANN-503", title: "Urgent: Scheduled Maintenance on VPN Services", content: "IT Security will be conducting maintenance on primary VPN nodes on Saturday, July 5th, from 02:00 to 06:00 UTC. Expect transient network disruptions.", author: "IT Security Operations", date: "2026-07-04", category: "Alert" }
];

export const mockNotifications = [
  { id: "NTF-01", title: "Leave Request Approved", message: "Your WFH request for July 8th has been approved by Marcus Vance.", type: "Success", time: "2 hours ago", read: false },
  { id: "NTF-02", title: "Pending Leave Approval", message: "Vikram Mehta applied for Casual Leave from July 10-12. Action required.", type: "Warning", time: "3 hours ago", read: false },
  { id: "NTF-03", title: "IT Ticket Update", message: "Dave Miller changed status of ticket TCK-8021 to 'In-Progress'.", type: "Info", time: "5 hours ago", read: true },
  { id: "NTF-04", title: "System Notification", message: "Audit logs backup successfully completed.", type: "Success", time: "1 day ago", read: true }
];

export const mockAuditLogs: AuditLog[] = [
  { id: "AUD-9901", user: "Sarah Jenkins", role: "Principal Engineer", action: "User Login (2FA Verified)", ipAddress: "192.168.1.45", timestamp: "2026-07-04 09:05:12", status: "Success" },
  { id: "AUD-9902", user: "Emily Watson", role: "HR Manager", action: "Generated Offers Letter for CAN-003", ipAddress: "192.168.1.12", timestamp: "2026-07-04 08:32:00", status: "Success" },
  { id: "AUD-9903", user: "Vikram Mehta", role: "Employee", action: "Attempted access to System Settings", ipAddress: "10.0.4.155", timestamp: "2026-07-04 07:15:33", status: "Failed" },
  { id: "AUD-9904", user: "Marcus Vance", role: "Department Manager", action: "Approved Attendance correction for EMP-2026-003", ipAddress: "192.168.1.8", timestamp: "2026-07-03 18:22:10", status: "Success" },
  { id: "AUD-9905", user: "Alex Rivera", role: "Employee", action: "Updated bank details account number", ipAddress: "192.168.1.23", timestamp: "2026-07-03 15:10:44", status: "Success" }
];
