// src/app/shared/models/models.ts

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'hod' | 'teacher' | 'student' | 'parent';
  empId?: string;
  rollNo?: string;
  class?: string;
  section?: string;
  childId?: string;
}

export interface CampusAccount {
  id: string;
  role: User['role'];
  loginId: string;
  password: string;
  name: string;
  email: string;
  empId?: string;
  rollNo?: string;
  class?: string;
  section?: string;
  linkedTeacherId?: string;
  linkedStudentId?: string;
  childId?: string;
  active: boolean;
}

export interface AccessRole {
  key: User['role'];
  name: string;
  icon: string;
  access: string[];
}

export interface CampusCatalog {
  classes: string[];
  sessions: string[];
  sections: string[];
  departments: string[];
  subjects: string[];
  roomPurposes: string[];
  roomTypes: string[];
  announcementAudiences: string[];
}

export interface InstitutionProfile {
  name: string;
  shortName: string;
  code: string;
  email: string;
  phone: string;
  city: string;
}

export interface PortalSettings {
  notifications: boolean;
  feeAlerts: boolean;
  autoBackup: boolean;
  maintenanceMode: boolean;
}

export interface CampusAccessRequest {
  id: string;
  role: User['role'];
  loginId: string;
  password: string;
  name: string;
  phone: string;
  class?: string;
  section?: string;
  session?: string;
  teacherId?: string;
  dept?: string;
  empId?: string;
  childRollNo?: string;
  status: 'pending' | 'approved' | 'rejected';
  submittedAt: string;
  reviewerNote?: string;
}

export interface AdmissionApplication {
  id: string;
  name: string;
  phone: string;
  email?: string;
  preferredCourse: string;
  preferredSection: string;
  session: string;
  documents: string[];
  previousScore: number;
  status: 'pending' | 'approved' | 'rejected';
  submittedAt: string;
  reviewerNote?: string;
  allocatedRollNo?: string;
}

export interface Teacher {
  id: string;
  name: string;
  empId: string;
  email: string;
  phone: string;
  dept: string;
  type: 'full' | 'part';
  salary: number;
  subjects: string[];
  status: 'pending' | 'approved' | 'rejected';
}

export interface Student {
  id: string;
  rollNo: string;
  name: string;
  class: string;
  section: string;
  session: string;
  teacherId: string;
  phone: string;
  status: 'pending' | 'approved' | 'rejected';
}

export interface TimetableEntry {
  id: string;
  class: string;
  section: string;
  day: string;
  period: number;
  time: string;
  subject: string;
  teacherId: string;
  roomId: string;
  approved: boolean;
}

export interface TimetableConflict {
  type: 'teacher' | 'room' | 'class';
  severity: 'high' | 'medium';
  day: string;
  period: number;
  message: string;
  entryIds: string[];
}

export interface TimetableSuggestion {
  day: string;
  period: number;
  time: string;
  teacherId: string;
  roomId: string;
  score: number;
  reasons: string[];
}

export interface Room {
  id: string;
  number: string;
  type: string;
  capacity: number;
  floor: number;
  status: 'available' | 'occupied';
  features: string[];
}

export interface RoomAllocation {
  id: string;
  roomId: string;
  teacherId: string;
  class: string;
  section: string;
  date: string;
  startTime: string;
  endTime: string;
  purpose: string;
  approved: boolean;
}

export interface AttendanceRecord {
  id: string;
  date: string;
  teacherId: string;
  timetableId: string;
  studentId: string;
  status: 'present' | 'absent';
  class: string;
  section: string;
}

export interface StudentPerformance {
  id: string;
  studentId: string;
  marksAverage: number;
  assignmentsSubmitted: number;
  assignmentsPending: number;
  punctuality: number;
  engagement: number;
}

export interface FeeRecord {
  id: string;
  studentId: string;
  term: string;
  totalAmount: number;
  paidAmount: number;
  dueAmount: number;
  dueDate: string;
  status: 'paid' | 'partial' | 'due';
  scholarshipAmount?: number;
  receiptNo?: string;
  paymentMode?: 'online' | 'cash' | 'bank';
  paymentStatus?: 'success' | 'pending' | 'failed';
}

export interface ExamSchedule {
  id: string;
  title: string;
  class: string;
  section: string;
  subject: string;
  date: string;
  startTime: string;
  endTime: string;
  roomId: string;
  invigilatorId: string;
  hallTicketPublished: boolean;
}

export interface ExamResult {
  id: string;
  studentId: string;
  examId: string;
  subject: string;
  marksObtained: number;
  maxMarks: number;
  grade: string;
}

export interface Assignment {
  id: string;
  title: string;
  subject: string;
  class: string;
  section: string;
  teacherId: string;
  dueDate: string;
  description: string;
  totalMarks: number;
  studyMaterial: string;
}

export interface AssignmentSubmission {
  id: string;
  assignmentId: string;
  studentId: string;
  submittedAt: string;
  status: 'submitted' | 'pending' | 'graded';
  marks?: number;
  feedback?: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  audience: string;
  type: 'info' | 'warning' | 'success' | 'danger';
  scheduledAt?: string;
  sentAt: string;
  fromName?: string;
}

export interface ComplaintTicket {
  id: string;
  raisedById: string;
  raisedByName: string;
  category: string;
  title: string;
  description: string;
  status: 'open' | 'in_progress' | 'resolved';
  priority: 'low' | 'medium' | 'high';
  createdAt: string;
  assignedDepartment?: string;
  resolutionNote?: string;
  updatedAt?: string;
}

export interface LibraryBook {
  id: string;
  title: string;
  author: string;
  category: string;
  availableCopies: number;
  totalCopies: number;
  finePerDay: number;
}

export interface LibraryIssue {
  id: string;
  bookId: string;
  userId: string;
  issuedOn: string;
  dueOn: string;
  returnedOn?: string;
  fineAmount: number;
}

export interface HostelRecord {
  id: string;
  studentId: string;
  block: string;
  roomNo: string;
  bedNo: string;
  feeDue: number;
  messPlan: string;
}

export interface TransportRecord {
  id: string;
  studentId: string;
  routeName: string;
  vehicleNo: string;
  pickupPoint: string;
  feeDue: number;
}

export interface CertificateRequest {
  id: string;
  studentId: string;
  type: 'bonafide' | 'transfer' | 'migration';
  status: 'pending' | 'approved' | 'rejected';
  requestedAt: string;
}

export interface EventItem {
  id: string;
  title: string;
  type: 'seminar' | 'workshop' | 'campus';
  date: string;
  venue: string;
  registrations: number;
}

export interface PlacementDrive {
  id: string;
  company: string;
  role: string;
  eligibleCourses: string[];
  driveDate: string;
  shortlisted: number;
}

export interface PayrollRecord {
  id: string;
  teacherId: string;
  month: string;
  baseSalary: number;
  deductions: number;
  bonus: number;
  netSalary: number;
  status: 'pending' | 'approved';
  payslipNo: string;
}

export interface LessonPlan {
  id: string;
  teacherId: string;
  date: string;
  class: string;
  section: string;
  subject: string;
  topic: string;
  objectives: string;
  status: 'planned' | 'completed';
}

export interface TeacherAttendance {
  id: string;
  date: string;
  teacherId: string;
  timetableId?: string;
  periodsCount: number;
  salary: number;
  status: 'pending' | 'approved' | 'rejected';
  submittedAt: string;
}

export interface Announcement {
  id: string;
  from: string;
  fromName: string;
  role: string;
  to: string;
  title: string;
  body: string;
  date: string;
  pinned: boolean;
}

export interface LeaveRequest {
  id: string;
  requesterId: string;
  requesterName: string;
  role: 'teacher' | 'student';
  fromDate: string;
  toDate: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  submittedAt: string;
  reviewerNote?: string;
}

export interface Permissions {
  teacher: {
    viewStudents: boolean;
    takeAttendance: boolean;
    viewAttendance: boolean;
    makeAnnouncements: boolean;
    viewTimetable: boolean;
    requestRoom: boolean;
    markSalary: boolean;
  };
  student: {
    viewTimetable: boolean;
    viewAttendance: boolean;
    viewAnnouncements: boolean;
  };
}
