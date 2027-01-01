import type {
  ApplicationRecord,
  GrievanceItem,
  LetterCategoryConfig,
  NotificationItem,
  PortalDynamicConfig,
  PortalSettings,
  PublicationItem,
  SemesterPerformance,
  StudentProfile,
} from '../types';

export const DEMO_STUDENT_PROFILE: StudentProfile = {
  name: 'Aarav Patel',
  enrollmentNo: 'DEMO-AIHER-2024-0412',
  department: 'Example Department (Pending Confirmation)',
  program: 'Sample Undergraduate Program',
  semester: 'Semester 5 (Demo)',
  academicYear: '2026–2027 (Example)',
  email: 'aarav.patel@demo.aiher.edu.in',
  phone: '+91 90000 00000 (Demo)',
  mentor: 'Faculty Mentor (Example Placeholder)',
  advisorNote:
    'All student records, departments, and workflow authorities shown here are placeholder demo data for this first draft.',
  isDemoData: true,
};

export const LETTER_CATEGORIES: LetterCategoryConfig[] = [
  {
    id: 'academic',
    label: 'Academic Letters',
    shortLabel: 'Academic',
    description:
      'Formal requests addressed to faculty, HOD, or academic office (e.g. attendance, lab access, project guidance).',
    exampleRecipients: [
      'Head of Department (Example)',
      'Faculty Advisor (Example)',
      'Class Coordinator (Example)',
      'Dean — Academic Affairs (Example)',
    ],
    pendingConfirmationNote: 'Recipient roles and routing steps are examples pending university confirmation.',
    templates: [
      {
        id: 'acad-hod',
        title: 'Letter to HOD (General Academic Request)',
        subject: 'Request for Academic Consideration — Semester 5',
        defaultRecipient: 'Head of Department (Example)',
        reasonHint: 'Briefly state the academic matter (e.g. makeup assessment, timetable conflict).',
        draftBody:
          'Respected Sir/Madam,\n\nI am writing to respectfully bring to your attention an academic request regarding my current semester coursework. Due to the reason stated above, I kindly request your guidance and approval for the necessary arrangement.\n\nAll supporting details are attached for your reference. I assure you of my continued commitment to my academic responsibilities.\n\nThank you for your time and consideration.',
      },
      {
        id: 'acad-makeup',
        title: 'Makeup Assessment / Internal Exam Request',
        subject: 'Request for Makeup Internal Assessment',
        defaultRecipient: 'Class Coordinator (Example)',
        reasonHint: 'Mention the missed exam date, course code, and reason.',
        draftBody:
          'Respected Sir/Madam,\n\nI was unable to appear for the scheduled internal assessment due to unavoidable circumstances. I kindly request permission to appear for a makeup assessment as per university guidelines.\n\nRelevant supporting documentation has been attached with this application.\n\nThank you for your understanding.',
      },
    ],
  },
  {
    id: 'leave',
    label: 'Leave Applications',
    shortLabel: 'Leave',
    description:
      'Medical, personal, family emergency, or academic event leave letters with supporting proof.',
    exampleRecipients: [
      'Class Coordinator (Example)',
      'Head of Department (Example)',
      'Faculty Mentor (Example)',
    ],
    pendingConfirmationNote: 'Leave duration limits and approval authorities are examples pending university confirmation.',
    templates: [
      {
        id: 'leave-medical',
        title: 'Medical Leave Application',
        subject: 'Application for Medical Leave',
        defaultRecipient: 'Class Coordinator (Example)',
        reasonHint: 'Specify the leave dates and brief medical reason.',
        draftBody:
          'Respected Sir/Madam,\n\nI am writing to formally request medical leave for the dates indicated in this application. I was advised rest by my physician and am attaching a supporting medical certificate placeholder for record.\n\nI will ensure that I catch up on all missed lectures and assignments promptly upon my return.\n\nThank you for your support.',
      },
      {
        id: 'leave-event',
        title: 'On-Duty / Academic Event Leave',
        subject: 'Request for On-Duty Leave — Conference / Competition',
        defaultRecipient: 'Head of Department (Example)',
        reasonHint: 'Include event name, dates, and organizing institution.',
        draftBody:
          'Respected Sir/Madam,\n\nI have been invited to participate in an academic event representing our institution. I kindly request on-duty leave for the specified dates so that my attendance record may be considered as per applicable guidelines.\n\nThe event invitation letter is attached for verification.',
      },
    ],
  },
  {
    id: 'permission',
    label: 'Permissions & Approvals',
    shortLabel: 'Permission',
    description:
      'Lab access, industrial visits, student event permissions, research equipment, or late-hour approvals.',
    exampleRecipients: [
      'Head of Department (Example)',
      'Lab In-Charge (Example)',
      'Dean — Student Affairs (Example)',
    ],
    pendingConfirmationNote: 'Permission categories are configurable placeholders pending university confirmation.',
    templates: [
      {
        id: 'perm-lab',
        title: 'Extended Lab / Research Access Permission',
        subject: 'Request for Laboratory Access Permission',
        defaultRecipient: 'Lab In-Charge (Example)',
        reasonHint: 'State project title, lab name, and requested time slot.',
        draftBody:
          'Respected Sir/Madam,\n\nI am currently working on my academic project and kindly request permission to access the laboratory during the proposed schedule. I will adhere to all safety instructions and logbook procedures.\n\nThank you for your cooperation.',
      },
      {
        id: 'perm-visit',
        title: 'Industrial Visit / Fieldwork Permission',
        subject: 'Permission Request for Industrial Visit / Field Study',
        defaultRecipient: 'Head of Department (Example)',
        reasonHint: 'Add organization name, visit date, and faculty coordinator if known.',
        draftBody:
          'Respected Sir/Madam,\n\nI request permission to undertake an academic visit / fieldwork session relevant to my ongoing coursework. I will submit a brief summary report upon completion.\n\nKindly review and advise on the next steps.',
      },
    ],
  },
  {
    id: 'document',
    label: 'Administrative Documents',
    shortLabel: 'Documents',
    description:
      'Requests for bonafide certificates, transcripts, migration/no-dues letters, or recommendation letters.',
    exampleRecipients: [
      'Academic Office / Registrar (Example)',
      'Student Section (Example)',
      'Faculty Mentor (Example)',
    ],
    pendingConfirmationNote: 'Official processing timelines, fees, and document formats are pending university confirmation.',
    templates: [
      {
        id: 'doc-bonafide',
        title: 'Bonafide Certificate Request',
        subject: 'Request for Bonafide Certificate',
        defaultRecipient: 'Student Section (Example)',
        reasonHint: 'Purpose (e.g. scholarship, internship, bank account, passport).',
        draftBody:
          'Respected Sir/Madam,\n\nI kindly request the issuance of a Bonafide Certificate confirming my current enrollment at the institute for the purpose mentioned above.\n\nPlease let me know if any additional verification or document copy is required from my side.\n\nThank you.',
      },
      {
        id: 'doc-lor',
        title: 'Letter of Recommendation Request',
        subject: 'Request for Letter of Recommendation',
        defaultRecipient: 'Faculty Mentor (Example)',
        reasonHint: 'Mention target program, internship, or fellowship and preferred deadline.',
        draftBody:
          'Respected Professor,\n\nI am applying for an academic opportunity and would be truly grateful if you could consider providing a Letter of Recommendation on my behalf. I have attached my updated resume summary for your convenience.\n\nThank you for your mentorship and guidance.',
      },
    ],
  },
  {
    id: 'financial',
    label: 'Financial Requests',
    shortLabel: 'Financial',
    description:
      'Fee installment requests, scholarship verification letters, or research/travel reimbursement inquiries.',
    exampleRecipients: [
      'Accounts / Finance Office (Example)',
      'Scholarship Cell (Example)',
      'Head of Department (Example)',
    ],
    pendingConfirmationNote: 'Financial policies, eligibility rules, and approval paths are pending university confirmation.',
    templates: [
      {
        id: 'fin-scholarship',
        title: 'Scholarship Verification Letter',
        subject: 'Request for Scholarship Enrollment Verification',
        defaultRecipient: 'Scholarship Cell (Example)',
        reasonHint: 'Mention scholarship scheme name and verification requirement.',
        draftBody:
          'Respected Sir/Madam,\n\nI am applying for an external/institutional scholarship and require enrollment verification from the university office. I have attached the reference form for your review.\n\nThank you for your assistance.',
      },
    ],
  },
  {
    id: 'other',
    label: 'Other Applications',
    shortLabel: 'Other',
    description:
      'General formal applications that do not fit the example categories above.',
    exampleRecipients: [
      'Student Support Desk (Example)',
      'Head of Department (Example)',
      'University Administration (Example)',
    ],
    pendingConfirmationNote: 'General routing rules will be confirmed by the university administration.',
    templates: [
      {
        id: 'other-general',
        title: 'General Formal Application',
        subject: 'Formal Student Application',
        defaultRecipient: 'Student Support Desk (Example)',
        reasonHint: 'Summarize your request clearly in one sentence.',
        draftBody:
          'Respected Sir/Madam,\n\nI am submitting this formal application to request your review and guidance regarding the matter described above. Please let me know if any supporting documents or clarifications are needed.\n\nThank you for your time.',
      },
    ],
  },
];

export const INITIAL_APPLICATIONS: ApplicationRecord[] = [
  {
    id: 'AIHER-APP-2026-1042',
    category: 'document',
    subType: 'Bonafide Certificate Request',
    subject: 'Bonafide Certificate for Summer Internship Application',
    reason: 'Required by hosting organization for internship verification.',
    body: 'Respected Sir/Madam,\n\nI kindly request a Bonafide Certificate confirming my current enrollment for my summer internship verification process.\n\nThank you.',
    recipient: 'Student Section (Example)',
    attachmentName: 'internship-offer-sample.pdf',
    submittedDate: '2026-12-21',
    lastUpdated: '2026-12-27',
    status: 'Approved',
    isExampleRecord: true,
    history: [
      {
        status: 'Submitted',
        date: '2026-12-21 10:15 AM',
        actor: 'Student (Demo)',
        remark: 'Application submitted via AIHER StudentConnect.',
      },
      {
        status: 'Under Review',
        date: '2026-12-23 02:40 PM',
        actor: 'Student Section (Example)',
        remark: 'Enrollment record checked in demo workflow.',
      },
      {
        status: 'Approved',
        date: '2026-12-27 11:05 AM',
        actor: 'Student Section (Example)',
        remark: 'Example approval remark: Ready for collection confirmation.',
      },
    ],
  },
  {
    id: 'AIHER-APP-2026-1045',
    category: 'leave',
    subType: 'Medical Leave Application',
    subject: 'Medical Leave for Viral Fever (2 Days)',
    reason: 'Advised rest for two days during Semester 5.',
    body: 'Respected Sir/Madam,\n\nI request medical leave for 22–23 Dec 2026 due to viral fever. Sample medical note attached.\n\nThank you.',
    recipient: 'Class Coordinator (Example)',
    attachmentName: 'medical-note-demo.pdf',
    submittedDate: '2026-12-24',
    lastUpdated: '2026-12-28',
    status: 'Under Review',
    isExampleRecord: true,
    history: [
      {
        status: 'Submitted',
        date: '2026-12-24 09:20 AM',
        actor: 'Student (Demo)',
        remark: 'Leave application submitted with supporting attachment.',
      },
      {
        status: 'Under Review',
        date: '2026-12-28 03:10 PM',
        actor: 'Class Coordinator (Example)',
        remark: 'Forwarded for routine review (example workflow).',
      },
    ],
  },
  {
    id: 'AIHER-APP-2026-1039',
    category: 'permission',
    subType: 'Extended Lab / Research Access Permission',
    subject: 'Evening Lab Access for Capstone Prototype',
    reason: 'Need equipment access for scheduled testing.',
    body: 'Respected Sir/Madam,\n\nRequesting permission to use the project lab from 5:00 PM to 7:00 PM for prototype validation.\n\nThank you.',
    recipient: 'Lab In-Charge (Example)',
    submittedDate: '2026-12-19',
    lastUpdated: '2026-12-26',
    status: 'Awaiting Clarification',
    isExampleRecord: true,
    history: [
      {
        status: 'Submitted',
        date: '2026-12-19 04:00 PM',
        actor: 'Student (Demo)',
        remark: 'Initial permission request filed.',
      },
      {
        status: 'Awaiting Clarification',
        date: '2026-12-26 12:30 PM',
        actor: 'Lab In-Charge (Example)',
        remark: 'Please specify the exact dates and supervising faculty name (example remark).',
      },
    ],
  },
  {
    id: 'AIHER-APP-2026-1028',
    category: 'academic',
    subType: 'Makeup Assessment / Internal Exam Request',
    subject: 'Makeup Quiz Request — Data Analytics Lab',
    reason: 'Conflict with official inter-university workshop.',
    body: 'Respected Sir/Madam,\n\nI missed the internal quiz due to workshop participation and request a makeup slot.\n\nThank you.',
    recipient: 'Head of Department (Example)',
    attachmentName: 'event-pass-sample.jpg',
    submittedDate: '2026-12-11',
    lastUpdated: '2026-12-16',
    status: 'Completed',
    isExampleRecord: true,
    history: [
      {
        status: 'Submitted',
        date: '2026-12-11 11:00 AM',
        actor: 'Student (Demo)',
        remark: 'Submitted with participation proof.',
      },
      {
        status: 'Approved',
        date: '2026-12-14 01:15 PM',
        actor: 'Head of Department (Example)',
        remark: 'Makeup slot approved (example record).',
      },
      {
        status: 'Completed',
        date: '2026-12-16 05:00 PM',
        actor: 'Academic Office (Example)',
        remark: 'Request closed in demo portal.',
      },
    ],
  },
  {
    id: 'AIHER-APP-2026-1019',
    category: 'financial',
    subType: 'Scholarship Verification Letter',
    subject: 'Fee Concession Inquiry — Late Submission',
    reason: 'Missed example deadline for prior term cycle.',
    body: 'Respected Sir/Madam,\n\nSubmitting a request to verify whether a late scholarship verification can be accepted.\n\nThank you.',
    recipient: 'Scholarship Cell (Example)',
    submittedDate: '2026-12-03',
    lastUpdated: '2026-12-09',
    status: 'Rejected',
    isExampleRecord: true,
    history: [
      {
        status: 'Submitted',
        date: '2026-12-03 10:45 AM',
        actor: 'Student (Demo)',
        remark: 'Application submitted.',
      },
      {
        status: 'Rejected',
        date: '2026-12-09 04:20 PM',
        actor: 'Scholarship Cell (Example)',
        remark: 'Example remark: Outside sample submission window. Please apply in the next cycle.',
      },
    ],
  },
  {
    id: 'AIHER-DRAFT-2026-2001',
    category: 'document',
    subType: 'Letter of Recommendation Request',
    subject: 'Draft: Recommendation Letter for Research Fellowship',
    reason: 'Preparing draft before attaching updated resume summary.',
    body: 'Respected Professor,\n\nI am preparing my application for a summer research fellowship and would be grateful for your recommendation letter.\n\n[Draft placeholder — review and edit before submitting.]',
    recipient: 'Faculty Mentor (Example)',
    submittedDate: '—',
    lastUpdated: '2026-12-28',
    status: 'Draft',
    isExampleRecord: true,
    history: [
      {
        status: 'Draft',
        date: '2026-12-28 08:15 PM',
        actor: 'Student (Demo)',
        remark: 'Saved locally as editable draft. Not submitted.',
      },
    ],
  },
  {
    id: 'AIHER-APP-2026-1047',
    category: 'other',
    subType: 'General Formal Application',
    subject: 'ID Card Replacement Guidance Request',
    reason: 'Misplaced campus ID card; requesting replacement steps.',
    body: 'Respected Sir/Madam,\n\nI misplaced my student ID card and would like to know the official procedure for requesting a replacement.\n\nThank you.',
    recipient: 'Student Support Desk (Example)',
    submittedDate: '2026-12-29',
    lastUpdated: '2026-12-29',
    status: 'Submitted',
    isExampleRecord: true,
    history: [
      {
        status: 'Submitted',
        date: '2026-12-29 09:05 AM',
        actor: 'Student (Demo)',
        remark: 'New submission awaiting initial review.',
      },
    ],
  },
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    title: 'Clarification Requested (Demo)',
    message: 'AIHER-APP-2026-1039 (Evening Lab Access) asks for exact dates and supervising faculty name.',
    category: 'Application',
    timestamp: '2 hours ago',
    read: false,
    linkedAppId: 'AIHER-APP-2026-1039',
  },
  {
    id: 'notif-2',
    title: 'Bonafide Certificate Approved (Demo)',
    message: 'Your sample request AIHER-APP-2026-1042 has been marked Approved in this preview.',
    category: 'Document',
    timestamp: '2 days ago',
    read: false,
    linkedAppId: 'AIHER-APP-2026-1042',
  },
  {
    id: 'notif-3',
    title: 'Draft Reminder',
    message: 'You have 1 saved draft (Letter of Recommendation Request) ready to review before submission.',
    category: 'Reminder',
    timestamp: '1 day ago',
    read: true,
    linkedAppId: 'AIHER-DRAFT-2026-2001',
  },
  {
    id: 'notif-4',
    title: 'Portal Notice — First Draft Environment',
    message: 'Categories, authorities, and timelines are example placeholders pending official university confirmation.',
    category: 'Announcement',
    timestamp: '3 days ago',
    read: true,
  },
];

export const INITIAL_PUBLICATIONS: PublicationItem[] = [
  {
    id: 'PUB-DEMO-01',
    title: 'Lightweight Edge Analytics for Smart Campus Energy Monitoring',
    venue: 'Example Student Research Symposium 2026',
    type: 'Conference Paper',
    authors: 'Aarav Patel, Co-Author (Demo)',
    submittedDate: '2026-12-10',
    status: 'Under Review',
    doiOrRef: 'Pending Reference',
  },
  {
    id: 'PUB-DEMO-02',
    title: 'Survey on Explainable Models in Higher Education Advising',
    venue: 'Sample Journal Manuscript Draft',
    type: 'Journal Paper',
    authors: 'Aarav Patel',
    submittedDate: '—',
    status: 'Draft',
    doiOrRef: 'Not assigned',
  },
];

export const INITIAL_GRIEVANCES: GrievanceItem[] = [
  {
    id: 'GRV-DEMO-101',
    topic: 'Classroom Projector Audio Feedback',
    category: 'Facilities',
    summary: 'Audio buzz noticed in Sample Hall B during afternoon lectures.',
    submittedDate: '2026-12-20',
    status: 'Under Review',
    lastRemark: 'Forwarded to Campus Support placeholder team.',
  },
  {
    id: 'GRV-DEMO-098',
    topic: 'Clarification on Electives Registration Window',
    category: 'Academic',
    summary: 'Requested confirmation on whether add/drop dates were extended.',
    submittedDate: '2026-12-08',
    status: 'Completed',
    lastRemark: 'Example response: Official circular will be shared by department.',
  },
];

export const SEMESTER_PERFORMANCE: SemesterPerformance[] = [
  {
    semester: 'Sem 1',
    sgpa: 8.1,
    credits: 20,
    attendance: 91,
    subjects: [],
  },
  {
    semester: 'Sem 2',
    sgpa: 8.4,
    credits: 22,
    attendance: 89,
    subjects: [],
  },
  {
    semester: 'Sem 3',
    sgpa: 8.2,
    credits: 22,
    attendance: 86,
    subjects: [],
  },
  {
    semester: 'Sem 4',
    sgpa: 8.7,
    credits: 21,
    attendance: 92,
    subjects: [],
  },
  {
    semester: 'Sem 5 (Est.)',
    sgpa: 8.8,
    credits: 21,
    attendance: 90,
    subjects: [
      { code: 'DEMO-501', name: 'Core Systems Design (Sample)', internal: 26, maxInternal: 30, predictedFinal: 86, gradeEstimate: 'A' },
      { code: 'DEMO-502', name: 'Applied Data Analytics (Sample)', internal: 24, maxInternal: 30, predictedFinal: 81, gradeEstimate: 'A-' },
      { code: 'DEMO-503', name: 'Research Methodology (Sample)', internal: 28, maxInternal: 30, predictedFinal: 90, gradeEstimate: 'A+' },
      { code: 'DEMO-504', name: 'Cloud Architecture Lab (Sample)', internal: 25, maxInternal: 30, predictedFinal: 84, gradeEstimate: 'A' },
    ],
  },
];

export const DEFAULT_SETTINGS: PortalSettings = {
  emailNotifications: true,
  statusSmsPreview: false,
  compactTable: false,
  highContrastTags: false,
  defaultDraftTone: 'Formal',
};

export const DEFAULT_PORTAL_CONFIG: PortalDynamicConfig = {
  topBanner: {
    enabled: false,
    label: 'SCHEDULED MAINTENANCE',
    message: 'Portal maintenance tonight from 11:00 PM to 11:30 PM IST.',
    tone: 'maintenance',
  },
  quickActions: [
    {
      id: 'qa-pub',
      title: 'Apply for Publication',
      subtitle: 'Log manuscripts & official A4 forms',
      enabled: true,
      actionType: 'route',
      target: 'publications',
    },
    {
      id: 'qa-doc',
      title: 'Request a Document',
      subtitle: 'Bonafide, LOR, transcripts',
      enabled: true,
      actionType: 'letter',
      target: 'document',
    },
    {
      id: 'qa-letter',
      title: 'Write a Letter',
      subtitle: 'Formal letters & drafts',
      enabled: true,
      highlight: true,
      actionType: 'letter',
      target: 'academic',
    },
    {
      id: 'qa-perm',
      title: 'Apply for Permission',
      subtitle: 'Lab, visit & event approvals',
      enabled: true,
      actionType: 'letter',
      target: 'permission',
    },
    {
      id: 'qa-grv',
      title: 'Submit a Grievance',
      subtitle: 'Raise campus or academic query',
      enabled: true,
      actionType: 'route',
      target: 'grievances',
    },
    {
      id: 'qa-perf',
      title: 'Academic Performance',
      subtitle: 'SGPA, CGPA & Attendance tools',
      enabled: true,
      actionType: 'route',
      target: 'performance',
    },
    {
      id: 'qa-apps',
      title: 'Track Applications',
      subtitle: 'Status history & remarks',
      enabled: true,
      actionType: 'route',
      target: 'applications',
    },
    {
      id: 'qa-ai',
      title: 'AI Student Assistant',
      subtitle: 'Helpdesk & letter guidance',
      enabled: true,
      actionType: 'helpdesk',
      target: 'helpdesk',
    },
  ],
  registrationLetter: {
    facultyTitle: 'FACULTY OF ENGINEERING AND TECHNOLOGY',
    facultySubtitle: '(A CONSTITUENT UNIT OF AIHER)',
    recipientLines:
      'To,\nThe Research Coordinator/Supervisor\nFaculty of Engineering and Technology, AIHER, Wardha, Maharashtra, India.',
    subjectLine:
      'Subject: Request for Approval and Permission to Proceed with Registration Fee Payment.',
    checklistLines: [
      'a) Duly filled application form',
      'b) First page of research paper',
      'c) Acceptance email & letter',
      'd) Registration fee page in INR',
      'e) Conference/Publisher account details',
      'f) Extension approval email copy for registration with date (If applicable)',
      'g) Scopus/SCI/IEEE/WoS proof (Verification email from R&D Cell)',
      'h) Conference/Journal first page',
    ],
  },
  processingForm: {
    universityTitle: 'Adani Institute of Higher Education & Research',
    departmentSubtitle: 'Research & Development',
    formTitle: 'CONFERENCE PROCEEDINGS PROCESSING FEES FORM',
    declarationText:
      'I hereby declare that above-mentioned information is true to my knowledge and that I am requesting conference proceedings of the said article for the first time. I acknowledge that if the publication is not reflected in Scopus the author will be responsible to payback the fees paid by the Institute',
    contactEmail: 'rd@aiher.edu.in',
    checklistItems: [
      'Manuscript Title Page',
      'Accepted Manuscript',
      'Acceptance Letter with Bank details and Processing Fees to be paid',
      'Journal / Publisher PAN Card',
    ],
  },
};

export function getCategoryLabel(categoryId: string): string {
  return LETTER_CATEGORIES.find((c) => c.id === categoryId)?.shortLabel ?? 'Other';
}

export function formatTodayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

export function formatTimestampNow(): string {
  const now = new Date();
  return `${now.toISOString().slice(0, 10)} ${now.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  })}`;
}

export function generateTrackingId(kind: 'APP' | 'DRAFT' | 'PUB' | 'GRV'): string {
  const suffix = Math.floor(1000 + Math.random() * 8999);
  return `AIHER-${kind}-2026-${suffix}`;
}
