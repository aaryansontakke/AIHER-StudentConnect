export type NavRoute =
  | 'dashboard'
  | 'profile'
  | 'letters'
  | 'publications'
  | 'documents'
  | 'leave'
  | 'grievances'
  | 'performance'
  | 'helpdesk'
  | 'applications'
  | 'notifications'
  | 'settings'
  | 'admin';

export type ApplicationStatus =
  | 'Draft'
  | 'Submitted'
  | 'Under Review'
  | 'Awaiting Clarification'
  | 'Approved'
  | 'Rejected'
  | 'Completed';

export type LetterCategoryId =
  | 'academic'
  | 'leave'
  | 'permission'
  | 'document'
  | 'financial'
  | 'other';

export interface StudentProfile {
  uid?: string;
  role?: 'student' | 'admin';
  photoURL?: string;
  name: string;
  enrollmentNo: string;
  department: string;
  program: string;
  semester: string;
  academicYear: string;
  email: string;
  phone: string;
  mentor: string;
  advisorNote: string;
  isDemoData?: boolean;
}

export interface LetterCategoryConfig {
  id: LetterCategoryId;
  label: string;
  shortLabel: string;
  description: string;
  exampleRecipients: string[];
  templates: {
    id: string;
    title: string;
    subject: string;
    defaultRecipient: string;
    reasonHint: string;
    draftBody: string;
  }[];
  pendingConfirmationNote: string;
}

export interface StatusHistoryEntry {
  status: ApplicationStatus;
  date: string;
  actor: string;
  remark: string;
}

export interface ApplicationRecord {
  id: string;
  studentId?: string;
  studentName?: string;
  studentEmail?: string;
  category: LetterCategoryId;
  subType: string;
  subject: string;
  reason: string;
  body: string;
  recipient: string;
  attachmentName?: string;
  attachmentUrl?: string;
  submittedDate: string;
  lastUpdated: string;
  status: ApplicationStatus;
  history: StatusHistoryEntry[];
  isExampleRecord?: boolean;
}

export interface NotificationItem {
  id: string;
  targetUserId?: string;
  title: string;
  message: string;
  category: 'Application' | 'Document' | 'Announcement' | 'Reminder';
  timestamp: string;
  read: boolean;
  linkedAppId?: string;
  fromAdmin?: boolean;
  isOnAir?: boolean;
}

export interface QuickActionConfig {
  id: string;
  title: string;
  subtitle: string;
  enabled: boolean;
  highlight?: boolean;
  actionType: 'route' | 'letter' | 'helpdesk';
  target: string;
}

export interface RegistrationLetterTemplateConfig {
  facultyTitle: string;
  facultySubtitle: string;
  recipientLines: string;
  subjectLine: string;
  checklistLines: string[];
}

export interface ProcessingFormTemplateConfig {
  universityTitle: string;
  departmentSubtitle: string;
  formTitle: string;
  declarationText: string;
  contactEmail: string;
  checklistItems: string[];
}

export interface TopBannerConfig {
  enabled: boolean;
  label: string;
  message: string;
  tone: 'info' | 'maintenance' | 'urgent';
}

export interface PortalDynamicConfig {
  topBanner?: TopBannerConfig;
  quickActions: QuickActionConfig[];
  registrationLetter: RegistrationLetterTemplateConfig;
  processingForm: ProcessingFormTemplateConfig;
}

export interface PublicationItem {
  id: string;
  studentId?: string;
  title: string;
  venue: string;
  type: 'Journal Paper' | 'Conference Paper' | 'Patent / IP' | 'Book Chapter';
  authors: string;
  submittedDate: string;
  status: 'Draft' | 'Under Review' | 'Submitted' | 'Approved';
  doiOrRef: string;
}

export interface GrievanceItem {
  id: string;
  studentId?: string;
  topic: string;
  category: 'Academic' | 'Examination' | 'Facilities' | 'Hostel / Campus' | 'Other';
  summary: string;
  submittedDate: string;
  status: 'Submitted' | 'Under Review' | 'Awaiting Clarification' | 'Completed';
  lastRemark: string;
}

export interface SemesterPerformance {
  semester: string;
  sgpa: number;
  credits: number;
  attendance: number;
  subjects: {
    code: string;
    name: string;
    internal: number;
    maxInternal: number;
    predictedFinal: number;
    gradeEstimate: string;
  }[];
}

export interface PortalSettings {
  emailNotifications: boolean;
  statusSmsPreview: boolean;
  compactTable: boolean;
  highContrastTags: boolean;
  defaultDraftTone: 'Formal' | 'Concise' | 'Detailed';
}
