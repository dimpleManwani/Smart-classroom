// src/app/shared/services/data.service.ts
import { Injectable, effect, signal } from '@angular/core';
import {
  Teacher, Student, TimetableEntry, Room, RoomAllocation,
  AttendanceRecord, TeacherAttendance, Announcement, Permissions, LeaveRequest, StudentPerformance, FeeRecord,
  ExamSchedule, ExamResult, Assignment, AssignmentSubmission, NotificationItem, ComplaintTicket,
  LibraryBook, LibraryIssue, HostelRecord, TransportRecord, CertificateRequest, EventItem,
  PlacementDrive, PayrollRecord, LessonPlan, CampusAccount, AccessRole, CampusCatalog
} from '../models/models';
import { environment } from '../../../environments/environment';

function uid(): string { return 'id' + Math.random().toString(36).substr(2, 9); }
export function today(): string { return new Date().toISOString().split('T')[0]; }
export function nowStr(): string { return new Date().toLocaleString(); }
export function initials(name: string): string { return name.split(' ').map(w => w[0]).join('').substr(0, 2).toUpperCase(); }
export function avatarColor(name: string): string {
  const colors = ['#e94560','#00b4d8','#06d6a0','#f5a623','#7b2d8b','#0f3460'];
  return colors[name.charCodeAt(0) % colors.length];
}

export const DAYS = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
export const PERIODS = [1,2,3,4,5,6];
export const PERIOD_TIMES: Record<number,string> = {1:'9:00-10:00',2:'10:00-11:00',3:'11:00-12:00',4:'12:00-13:00',5:'14:00-15:00',6:'15:00-16:00'};
export const TT_COLORS = ['#1a3a5c','#1a4a3c','#4a1a3c','#3a3a1a','#1a1a4a','#4a1a1a','#2a1a4a','#4a2a1a'];
const STORAGE_PREFIX = 'smart-campus:';
const API_BASE = environment.apiBase;

@Injectable({ providedIn: 'root' })
export class DataService {

  teachers = signal<Teacher[]>([]);
  students = signal<Student[]>([]);
  rooms = signal<Room[]>([]);
  timetable = signal<TimetableEntry[]>([]);
  attendance = signal<AttendanceRecord[]>([]);
  teacherAttendance = signal<TeacherAttendance[]>([]);
  announcements = signal<Announcement[]>([]);
  studentPerformance = signal<StudentPerformance[]>([]);
  fees = signal<FeeRecord[]>([]);
  exams = signal<ExamSchedule[]>([]);
  examResults = signal<ExamResult[]>([]);
  assignments = signal<Assignment[]>([]);
  assignmentSubmissions = signal<AssignmentSubmission[]>([]);
  notifications = signal<NotificationItem[]>([]);
  complaints = signal<ComplaintTicket[]>([]);
  libraryBooks = signal<LibraryBook[]>([]);
  libraryIssues = signal<LibraryIssue[]>([]);
  hostelRecords = signal<HostelRecord[]>([]);
  transportRecords = signal<TransportRecord[]>([]);
  certificateRequests = signal<CertificateRequest[]>([]);
  events = signal<EventItem[]>([]);
  placements = signal<PlacementDrive[]>([]);
  payroll = signal<PayrollRecord[]>([]);
  lessonPlans = signal<LessonPlan[]>([]);
  leaveRequests = signal<LeaveRequest[]>([]);
  roomAllocations = signal<RoomAllocation[]>([]);
  accounts = signal<CampusAccount[]>([]);
  roleAccess = signal<AccessRole[]>([]);
  catalog = signal<CampusCatalog>({
    classes: [],
    sessions: [],
    subjects: [],
    roomPurposes: [],
    roomTypes: [],
    announcementAudiences: [],
  });

  permissions = signal<Permissions>({
    teacher: { viewStudents:true, takeAttendance:true, viewAttendance:true, makeAnnouncements:true, viewTimetable:true, requestRoom:true, markSalary:true },
    student: { viewTimetable:true, viewAttendance:true, viewAnnouncements:true },
  });

  constructor() {
    this.hydrateSignal('teachers', this.teachers);
    this.hydrateSignal('students', this.students);
    this.hydrateSignal('timetable', this.timetable);
    this.hydrateSignal('attendance', this.attendance);
    this.hydrateSignal('teacherAttendance', this.teacherAttendance);
    this.hydrateSignal('announcements', this.announcements);
    this.hydrateSignal('studentPerformance', this.studentPerformance);
    this.hydrateSignal('fees', this.fees);
    this.hydrateSignal('exams', this.exams);
    this.hydrateSignal('examResults', this.examResults);
    this.hydrateSignal('assignments', this.assignments);
    this.hydrateSignal('assignmentSubmissions', this.assignmentSubmissions);
    this.hydrateSignal('notifications', this.notifications);
    this.hydrateSignal('complaints', this.complaints);
    this.hydrateSignal('certificateRequests', this.certificateRequests);
    this.hydrateSignal('leaveRequests', this.leaveRequests);
    this.hydrateSignal('payroll', this.payroll);
    this.hydrateSignal('lessonPlans', this.lessonPlans);
    this.hydrateSignal('accounts', this.accounts);
    this.hydrateSignal('roleAccess', this.roleAccess);
    this.hydrateSignal('catalog', this.catalog);

    this.persistSignal('teachers', this.teachers);
    this.persistSignal('students', this.students);
    this.persistSignal('timetable', this.timetable);
    this.persistSignal('attendance', this.attendance);
    this.persistSignal('teacherAttendance', this.teacherAttendance);
    this.persistSignal('announcements', this.announcements);
    this.persistSignal('studentPerformance', this.studentPerformance);
    this.persistSignal('fees', this.fees);
    this.persistSignal('exams', this.exams);
    this.persistSignal('examResults', this.examResults);
    this.persistSignal('assignments', this.assignments);
    this.persistSignal('assignmentSubmissions', this.assignmentSubmissions);
    this.persistSignal('notifications', this.notifications);
    this.persistSignal('complaints', this.complaints);
    this.persistSignal('certificateRequests', this.certificateRequests);
    this.persistSignal('leaveRequests', this.leaveRequests);
    this.persistSignal('payroll', this.payroll);
    this.persistSignal('lessonPlans', this.lessonPlans);
    this.persistSignal('accounts', this.accounts);
    this.persistSignal('roleAccess', this.roleAccess);
    this.persistSignal('catalog', this.catalog);
    void this.loadFromBackend();
  }

  // ---- Helpers ----
  getTeacher(id: string) { return this.teachers().find(t => t.id === id); }
  getRoom(id: string)    { return this.rooms().find(r => r.id === id); }
  getStudent(id: string) { return this.students().find(s => s.id === id); }
  getAccount(loginId: string, role: CampusAccount['role']) { return this.accounts().find(account => account.active && account.role === role && account.loginId === loginId); }

  classes() {
    const merged = new Set([
      ...this.catalog().classes,
      ...this.students().map(item => item.class),
      ...this.timetable().map(item => item.class),
      ...this.exams().map(item => item.class),
      ...this.assignments().map(item => item.class),
    ]);
    return Array.from(merged).filter(Boolean).sort();
  }

  sessions() {
    const merged = new Set([...this.catalog().sessions, ...this.students().map(item => item.session)]);
    return Array.from(merged).filter(Boolean).sort();
  }

  sectionsForClass(cls: string) {
    const sections = new Set(
      this.students()
        .filter(item => !cls || item.class === cls)
        .map(item => item.section)
        .concat(
          this.timetable()
            .filter(item => !cls || item.class === cls)
            .map(item => item.section),
        ),
    );
    return Array.from(sections).filter(Boolean).sort();
  }

  subjects() {
    const merged = new Set([
      ...this.catalog().subjects,
      ...this.timetable().map(item => item.subject),
      ...this.assignments().map(item => item.subject),
      ...this.exams().map(item => item.subject),
      ...this.teachers().flatMap(item => item.subjects),
    ]);
    return Array.from(merged).filter(Boolean).sort();
  }

  roomPurposes() {
    return this.catalog().roomPurposes.length > 0 ? this.catalog().roomPurposes : ['Lecture', 'Lab Session', 'Exam', 'Meeting', 'Event'];
  }

  roomTypes() {
    const merged = new Set([...this.catalog().roomTypes, ...this.rooms().map(item => item.type)]);
    return Array.from(merged).filter(Boolean).sort();
  }

  announcementTargets(role: 'hod' | 'teacher' = 'hod') {
    const merged = new Set<string>(this.catalog().announcementAudiences);
    merged.add('all');
    if (role === 'hod') {
      merged.add('teachers');
      merged.add('students');
    }
    this.classes().forEach(cls => {
      this.sectionsForClass(cls).forEach(section => merged.add(`${cls}-${section}`));
    });
    return Array.from(merged).filter(Boolean).sort((a, b) => a.localeCompare(b));
  }

  approvedTeachers() { return this.teachers().filter(t => t.status === 'approved'); }
  approvedStudents() { return this.students().filter(s => s.status === 'approved'); }
  pendingStudents()  { return this.students().filter(s => s.status === 'pending'); }
  pendingTeachers()  { return this.teachers().filter(t => t.status === 'pending'); }
  pendingTT()        { return this.timetable().filter(t => !t.approved); }
  pendingRooms()     { return this.roomAllocations().filter(r => !r.approved); }
  pendingSalary()    { return this.teacherAttendance().filter(a => a.status === 'pending'); }
  pendingLeaves()    { return this.leaveRequests().filter(r => r.status === 'pending'); }
  totalPending()     { return this.pendingStudents().length + this.pendingTeachers().length + this.pendingTT().length + this.pendingRooms().length + this.pendingSalary().length + this.pendingLeaves().length; }

  // ---- Actions ----
  approveStudent(id: string) { this.students.update(arr => arr.map(s => s.id === id ? {...s, status:'approved'} : s)); this.syncResource('students', this.students()); }
  rejectStudent(id: string)  { this.students.update(arr => arr.filter(s => s.id !== id)); this.syncResource('students', this.students()); }
  approveTeacher(id: string) { this.teachers.update(arr => arr.map(t => t.id === id ? {...t, status:'approved'} : t)); this.syncResource('teachers', this.teachers()); }
  rejectTeacher(id: string)  { this.teachers.update(arr => arr.filter(t => t.id !== id)); this.syncResource('teachers', this.teachers()); }
  approveTT(id: string)      { this.timetable.update(arr => arr.map(t => t.id === id ? {...t, approved:true} : t)); this.syncResource('timetable', this.timetable()); }
  rejectTT(id: string)       { this.timetable.update(arr => arr.filter(t => t.id !== id)); this.syncResource('timetable', this.timetable()); }
  deleteTT(id: string)       { this.timetable.update(arr => arr.filter(t => t.id !== id)); this.syncResource('timetable', this.timetable()); }
  approveRoom(id: string)    { this.roomAllocations.update(arr => arr.map(r => r.id === id ? {...r, approved:true} : r)); this.syncResource('roomAllocations', this.roomAllocations()); }
  rejectRoom(id: string)     { this.roomAllocations.update(arr => arr.filter(r => r.id !== id)); this.syncResource('roomAllocations', this.roomAllocations()); }
  approveSalary(id: string)  { this.teacherAttendance.update(arr => arr.map(a => a.id === id ? {...a, status:'approved'} : a)); this.syncResource('teacherAttendance', this.teacherAttendance()); }
  rejectSalary(id: string)   { this.teacherAttendance.update(arr => arr.map(a => a.id === id ? {...a, status:'rejected'} : a)); this.syncResource('teacherAttendance', this.teacherAttendance()); }
  approveLeave(id: string, reviewerNote = 'Approved') {
    this.leaveRequests.update(arr => arr.map(r => r.id === id ? { ...r, status:'approved', reviewerNote } : r));
    this.syncResource('leaveRequests', this.leaveRequests());
  }
  rejectLeave(id: string, reviewerNote = 'Rejected') {
    this.leaveRequests.update(arr => arr.map(r => r.id === id ? { ...r, status:'rejected', reviewerNote } : r));
    this.syncResource('leaveRequests', this.leaveRequests());
  }

  addStudent(data: Omit<Student,'id'>) { this.students.update(arr => [...arr, {...data, id:uid()}]); this.syncResource('students', this.students()); }
  addTeacher(data: Omit<Teacher,'id'>) { this.teachers.update(arr => [...arr, {...data, id:uid()}]); this.syncResource('teachers', this.teachers()); }
  addTimetable(data: Omit<TimetableEntry,'id'>) { this.timetable.update(arr => [...arr, {...data, id:uid()}]); this.syncResource('timetable', this.timetable()); }
  addRoom(data: Omit<Room,'id'>) { this.rooms.update(arr => [...arr, {...data, id:uid()}]); this.syncResource('rooms', this.rooms()); }
  addRoomAllocation(data: Omit<RoomAllocation,'id'>) { this.roomAllocations.update(arr => [...arr, {...data, id:uid()}]); this.syncResource('roomAllocations', this.roomAllocations()); }
  addAnnouncement(data: Omit<Announcement,'id'>) { this.announcements.update(arr => [{...data, id:uid()}, ...arr]); this.syncResource('announcements', this.announcements()); }
  addLeaveRequest(data: Omit<LeaveRequest,'id'|'submittedAt'|'status'>) {
    this.leaveRequests.update(arr => [{ ...data, id: uid(), submittedAt: nowStr(), status: 'pending' }, ...arr]);
    this.syncResource('leaveRequests', this.leaveRequests());
  }
  addNotification(data: Omit<NotificationItem,'id'|'sentAt'>) {
    this.notifications.update(arr => [{ ...data, id: uid(), sentAt: nowStr() }, ...arr]);
    this.syncResource('notifications', this.notifications());
  }
  addComplaint(data: Omit<ComplaintTicket,'id'|'createdAt'|'status'>) {
    this.complaints.update(arr => [{ ...data, id: uid(), createdAt: nowStr(), status: 'open' }, ...arr]);
    this.syncResource('complaints', this.complaints());
  }
  updateComplaintStatus(id: string, status: ComplaintTicket['status']) {
    this.complaints.update(arr => arr.map(item => item.id === id ? { ...item, status } : item));
    this.syncResource('complaints', this.complaints());
  }
  addCertificateRequest(data: Omit<CertificateRequest,'id'|'requestedAt'|'status'>) {
    this.certificateRequests.update(arr => [{ ...data, id: uid(), requestedAt: nowStr(), status: 'pending' }, ...arr]);
    this.syncResource('certificateRequests', this.certificateRequests());
  }
  updateCertificateStatus(id: string, status: CertificateRequest['status']) {
    this.certificateRequests.update(arr => arr.map(item => item.id === id ? { ...item, status } : item));
    this.syncResource('certificateRequests', this.certificateRequests());
  }
  addLessonPlan(data: Omit<LessonPlan,'id'>) {
    this.lessonPlans.update(arr => [{ ...data, id: uid() }, ...arr]);
    this.syncResource('lessonPlans', this.lessonPlans());
  }
  updateLessonPlanStatus(id: string, status: LessonPlan['status']) {
    this.lessonPlans.update(arr => arr.map(item => item.id === id ? { ...item, status } : item));
    this.syncResource('lessonPlans', this.lessonPlans());
  }
  makeFeePayment(id: string, amount: number, paymentMode: FeeRecord['paymentMode']) {
    this.fees.update(arr => arr.map(item => {
      if (item.id !== id) {
        return item;
      }
      const safeAmount = Math.min(Math.max(amount, 0), item.dueAmount);
      const dueAmount = Math.max(item.dueAmount - safeAmount, 0);
      return {
        ...item,
        paidAmount: item.paidAmount + safeAmount,
        dueAmount,
        status: dueAmount === 0 ? 'paid' : 'partial',
        paymentMode,
        paymentStatus: 'success',
        receiptNo: `RCPT-${Math.random().toString().slice(2, 8)}`
      };
    }));

    const updatedRecord = this.fees().find(item => item.id === id);
    if (updatedRecord) {
      const student = this.getStudent(updatedRecord.studentId);
      this.addNotification({
        title: 'Fee Payment Received',
        body: `Payment of Rs ${amount} recorded for ${updatedRecord.term}. Receipt ${updatedRecord.receiptNo}.`,
        audience: student ? `${student.class}-${student.section}` : 'students',
        type: 'success',
        fromName: 'Finance Office',
      });
      this.syncResource('fees', this.fees());
    }
  }

  updateFeeScholarship(id: string, scholarshipAmount: number) {
    this.fees.update(arr => arr.map(item => {
      if (item.id !== id) {
        return item;
      }
      const safeScholarship = Math.max(scholarshipAmount, 0);
      const dueAmount = Math.max(item.totalAmount - safeScholarship - item.paidAmount, 0);
      return {
        ...item,
        scholarshipAmount: safeScholarship,
        dueAmount,
        status: dueAmount === 0 ? 'paid' : item.paidAmount > 0 ? 'partial' : 'due',
      };
    }));
    this.syncResource('fees', this.fees());
  }

  sendFeeReminder(studentId: string, term: string, amount: number) {
    const student = this.getStudent(studentId);
    const audience = student ? `${student.class}-${student.section}` : 'students';
    this.addNotification({
      title: 'Fee Reminder',
      body: `Pending due of Rs ${amount} for ${term}. Please complete payment before the due date.`,
      audience,
      type: 'warning',
      fromName: 'Finance Office',
    });
  }

  getFeeCollectionSummary() {
    return this.fees().reduce((summary, item) => ({
      total: summary.total + item.totalAmount,
      paid: summary.paid + item.paidAmount,
      due: summary.due + item.dueAmount,
      scholarship: summary.scholarship + (item.scholarshipAmount || 0),
      paidCount: summary.paidCount + (item.status === 'paid' ? 1 : 0),
      dueCount: summary.dueCount + (item.dueAmount > 0 ? 1 : 0),
    }), { total: 0, paid: 0, due: 0, scholarship: 0, paidCount: 0, dueCount: 0 });
  }

  updateTeacherSalary(id: string, salary: number) { this.teachers.update(arr => arr.map(t => t.id === id ? {...t, salary} : t)); }
  updatePermission(role: 'teacher'|'student', key: string, val: boolean) {
    this.permissions.update(p => ({...p, [role]: {...p[role], [key]: val}}));
    this.syncResource('permissions', this.permissions());
  }

  submitStudentAttendance(records: Omit<AttendanceRecord,'id'>[]) {
    this.attendance.update(arr => [...arr, ...records.map(r => ({...r, id:uid()}))]);
  }

  submitTeacherPeriod(teacherId: string, periods: number, salary: number) {
    this.teacherAttendance.update(arr => [...arr, {
      id: uid(), date: today(), teacherId, periodsCount: periods,
      salary, status: 'pending', submittedAt: nowStr()
    }]);
  }

  getTimetableFor(cls: string, section: string, approvedOnly = true) {
    return this.timetable().filter(tt => tt.class === cls && tt.section === section && (!approvedOnly || tt.approved));
  }

  getStudentsFor(cls: string, section: string) {
    return this.students().filter(s => s.class === cls && s.section === section && s.status === 'approved');
  }

  getAttendanceStats(studentId: string) {
    const records = this.attendance().filter(a => a.studentId === studentId);
    const present = records.filter(a => a.status === 'present').length;
    const absent  = records.filter(a => a.status === 'absent').length;
    const rate    = records.length > 0 ? Math.round(present / records.length * 100) : 0;
    return { present, absent, total: records.length, rate };
  }

  getTeacherEarnings(teacherId: string) {
    const approved = this.teacherAttendance().filter(ta => ta.teacherId === teacherId && ta.status === 'approved');
    return approved.reduce((sum, ta) => sum + ta.salary, 0);
  }

  getTodayPeriods(teacherId: string) {
    return this.teacherAttendance().filter(ta => ta.teacherId === teacherId && ta.date === today())
               .reduce((sum, ta) => sum + ta.periodsCount, 0);
  }

  getStudentPerformance(studentId: string) {
    return this.studentPerformance().find(item => item.studentId === studentId);
  }

  getFeeSummary(studentId: string) {
    const records = this.fees().filter(item => item.studentId === studentId);
    return records.reduce((summary, record) => ({
      total: summary.total + record.totalAmount,
      paid: summary.paid + record.paidAmount,
      due: summary.due + record.dueAmount,
      recordsCount: summary.recordsCount + 1,
    }), { total: 0, paid: 0, due: 0, recordsCount: 0 });
  }

  getExamResultsForStudent(studentId: string) {
    return this.examResults().filter(item => item.studentId === studentId);
  }

  getAssignmentsForClass(cls: string, section: string) {
    return this.assignments().filter(item => item.class === cls && item.section === section);
  }

  getSubmissionsForAssignment(assignmentId: string) {
    return this.assignmentSubmissions().filter(item => item.assignmentId === assignmentId);
  }

  getStudentAssignmentView(studentId: string) {
    const student = this.getStudent(studentId);
    if (!student) {
      return [];
    }

    return this.getAssignmentsForClass(student.class, student.section).map(assignment => {
      const submission = this.assignmentSubmissions().find(item => item.assignmentId === assignment.id && item.studentId === studentId);
      return { assignment, submission };
    });
  }

  getUpcomingExamsFor(cls: string, section: string) {
    return this.exams()
      .filter(item => item.class === cls && item.section === section)
      .sort((a, b) => `${a.date}${a.startTime}`.localeCompare(`${b.date}${b.startTime}`));
  }

  getTeacherExamDuties(teacherId: string) {
    return this.exams().filter(item => item.invigilatorId === teacherId);
  }

  getNotificationsFor(audience: string[]) {
    return this.notifications().filter(item => audience.includes(item.audience) || item.audience === 'all');
  }

  getPayrollSummary() {
    const records = this.payroll();
    return records.reduce((summary, record) => ({
      base: summary.base + record.baseSalary,
      deductions: summary.deductions + record.deductions,
      bonus: summary.bonus + record.bonus,
      net: summary.net + record.netSalary,
      pending: summary.pending + (record.status === 'pending' ? 1 : 0),
    }), { base: 0, deductions: 0, bonus: 0, net: 0, pending: 0 });
  }

  getTeacherPayroll(teacherId: string) {
    return this.payroll().filter(item => item.teacherId === teacherId);
  }

  getTeacherClassSummary(teacherId: string) {
    const classes = this.timetable().filter(item => item.teacherId === teacherId && item.approved);
    const uniqueGroups = new Set(classes.map(item => `${item.class}-${item.section}`));
    return {
      totalPeriods: classes.length,
      classesHandled: uniqueGroups.size,
      subjects: new Set(classes.map(item => item.subject)).size,
    };
  }

  getTeacherLessonPlans(teacherId: string) {
    return this.lessonPlans().filter(item => item.teacherId === teacherId)
      .sort((a, b) => `${b.date}${b.subject}`.localeCompare(`${a.date}${a.subject}`));
  }

  private storageAvailable() {
    return typeof window !== 'undefined' && !!window.localStorage;
  }

  private hydrateSignal<T>(key: string, store: { set: (value: T) => void }) {
    if (!this.storageAvailable()) {
      return;
    }

    const saved = window.localStorage.getItem(`${STORAGE_PREFIX}${key}`);
    if (!saved) {
      return;
    }

    try {
      store.set(JSON.parse(saved));
    } catch {
      window.localStorage.removeItem(`${STORAGE_PREFIX}${key}`);
    }
  }

  private persistSignal<T>(key: string, store: () => T) {
    if (!this.storageAvailable()) {
      return;
    }

    effect(() => {
      window.localStorage.setItem(`${STORAGE_PREFIX}${key}`, JSON.stringify(store()));
    });
  }

  private async loadFromBackend() {
    if (typeof fetch === 'undefined') {
      return;
    }

    try {
      const response = await fetch(`${API_BASE}/bootstrap`);
      if (!response.ok) {
        return;
      }
      const db = await response.json();
      this.applyBackendState(db);
    } catch {
      // Fall back to locally persisted state when backend is not running.
    }
  }

  private applyBackendState(db: Record<string, unknown>) {
    if (db['teachers']) this.teachers.set(db['teachers'] as Teacher[]);
    if (db['students']) this.students.set(db['students'] as Student[]);
    if (db['rooms']) this.rooms.set(db['rooms'] as Room[]);
    if (db['timetable']) this.timetable.set(db['timetable'] as TimetableEntry[]);
    if (db['attendance']) this.attendance.set(db['attendance'] as AttendanceRecord[]);
    if (db['teacherAttendance']) this.teacherAttendance.set(db['teacherAttendance'] as TeacherAttendance[]);
    if (db['announcements']) this.announcements.set(db['announcements'] as Announcement[]);
    if (db['studentPerformance']) this.studentPerformance.set(db['studentPerformance'] as StudentPerformance[]);
    if (db['fees']) this.fees.set(db['fees'] as FeeRecord[]);
    if (db['exams']) this.exams.set(db['exams'] as ExamSchedule[]);
    if (db['examResults']) this.examResults.set(db['examResults'] as ExamResult[]);
    if (db['assignments']) this.assignments.set(db['assignments'] as Assignment[]);
    if (db['assignmentSubmissions']) this.assignmentSubmissions.set(db['assignmentSubmissions'] as AssignmentSubmission[]);
    if (db['notifications']) this.notifications.set(db['notifications'] as NotificationItem[]);
    if (db['complaints']) this.complaints.set(db['complaints'] as ComplaintTicket[]);
    if (db['libraryBooks']) this.libraryBooks.set(db['libraryBooks'] as LibraryBook[]);
    if (db['libraryIssues']) this.libraryIssues.set(db['libraryIssues'] as LibraryIssue[]);
    if (db['hostelRecords']) this.hostelRecords.set(db['hostelRecords'] as HostelRecord[]);
    if (db['transportRecords']) this.transportRecords.set(db['transportRecords'] as TransportRecord[]);
    if (db['certificateRequests']) this.certificateRequests.set(db['certificateRequests'] as CertificateRequest[]);
    if (db['events']) this.events.set(db['events'] as EventItem[]);
    if (db['placements']) this.placements.set(db['placements'] as PlacementDrive[]);
    if (db['payroll']) this.payroll.set(db['payroll'] as PayrollRecord[]);
    if (db['lessonPlans']) this.lessonPlans.set(db['lessonPlans'] as LessonPlan[]);
    if (db['leaveRequests']) this.leaveRequests.set(db['leaveRequests'] as LeaveRequest[]);
    if (db['roomAllocations']) this.roomAllocations.set(db['roomAllocations'] as RoomAllocation[]);
    if (db['permissions']) this.permissions.set(db['permissions'] as Permissions);
    if (db['accounts']) this.accounts.set(db['accounts'] as CampusAccount[]);
    if (db['roleAccess']) this.roleAccess.set(db['roleAccess'] as AccessRole[]);
    if (db['catalog']) this.catalog.set(db['catalog'] as CampusCatalog);
  }

  private async syncResource(key: string, value: unknown) {
    if (typeof fetch === 'undefined') {
      return;
    }

    try {
      await fetch(`${API_BASE}/resource/${key}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(value),
      });
    } catch {
      // Keep local state working even if backend is not running.
    }
  }
}
