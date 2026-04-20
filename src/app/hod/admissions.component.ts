import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DataService, avatarColor, initials } from '../shared/services/data.service';

@Component({
  selector: 'app-admissions',
  standalone: true,
  imports: [CommonModule, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page-header">
      <div>
        <div class="page-title">Admissions & Approvals</div>
        <div class="page-subtitle">Run student intake, verify documents, allocate seats, and complete academic approvals from one place.</div>
      </div>
    </div>

    <div class="grid-4 mb-24">
      <div class="stat-card blue"><div class="stat-num">{{data.pendingAdmissions().length}}</div><div class="stat-label">Admission Requests</div><div class="stat-icon">🧾</div></div>
      <div class="stat-card green"><div class="stat-num">{{approvedToday()}}</div><div class="stat-label">Approved Admissions</div><div class="stat-icon">✅</div></div>
      <div class="stat-card gold"><div class="stat-num">{{seatFillRate()}}%</div><div class="stat-label">Seat Utilization</div><div class="stat-icon">🎓</div></div>
      <div class="stat-card red"><div class="stat-num">{{data.totalPending() + data.pendingAdmissions().length}}</div><div class="stat-label">Total Approvals</div><div class="stat-icon">⏳</div></div>
    </div>

    <div class="grid-2 mb-24">
      <div class="card">
        <div class="card-title">New Admission Form</div>
        <div class="form-row">
          <div class="form-group">
            <label>Applicant Name</label>
            <input [(ngModel)]="admissionDraft.name" placeholder="Full name" />
          </div>
          <div class="form-group">
            <label>Phone</label>
            <input [(ngModel)]="admissionDraft.phone" placeholder="Phone number" />
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>Email</label>
            <input [(ngModel)]="admissionDraft.email" placeholder="Email address" />
          </div>
          <div class="form-group">
            <label>Previous Score (%)</label>
            <input type="number" [(ngModel)]="admissionDraft.previousScore" min="0" max="100" />
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>Preferred Course</label>
            <select [(ngModel)]="admissionDraft.preferredCourse">
              <option *ngFor="let cls of classes()" [value]="cls">{{cls}}</option>
            </select>
          </div>
          <div class="form-group">
            <label>Section</label>
            <select [(ngModel)]="admissionDraft.preferredSection">
              <option *ngFor="let section of sections()" [value]="section">{{section}}</option>
            </select>
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>Session</label>
            <select [(ngModel)]="admissionDraft.session">
              <option *ngFor="let item of sessions()" [value]="item">{{item}}</option>
            </select>
          </div>
          <div class="form-group">
            <label>Documents</label>
            <div class="chip-row">
              <button type="button" class="chip-btn" *ngFor="let document of documentOptions" [class.active]="hasDocument(document)" (click)="toggleDocument(document)">{{document}}</button>
            </div>
          </div>
        </div>
        <div class="flex gap-8 flex-wrap">
          <button class="btn btn-primary" (click)="submitAdmission()">Submit Admission</button>
        </div>
        <div class="alert alert-success mt-16" *ngIf="message()">{{message()}}</div>
        <div class="alert alert-danger mt-16" *ngIf="error()">{{error()}}</div>
      </div>

      <div class="card">
        <div class="card-title">Admission Funnel</div>
        <div class="feature-list">
          <div class="feature-row"><span>Pending requests</span><b>{{data.pendingAdmissions().length}}</b></div>
          <div class="feature-row"><span>Approved applicants</span><b>{{approvedAdmissions().length}}</b></div>
          <div class="feature-row"><span>Rejected applicants</span><b>{{rejectedAdmissions().length}}</b></div>
          <div class="feature-row"><span>Students onboarded</span><b>{{data.approvedStudents().length}}</b></div>
        </div>
      </div>
    </div>

    <div class="flex gap-8 mb-24" style="flex-wrap:wrap">
      <button *ngFor="let tab of tabs; let i = index" class="btn" [class.btn-primary]="activeTab()===i" [class.btn-secondary]="activeTab()!==i" (click)="activeTab.set(i)">
        {{tab.label}}
        <span class="nav-badge" *ngIf="tab.count() > 0" style="margin-left:4px">{{tab.count()}}</span>
      </button>
    </div>

    <ng-container *ngIf="activeTab() === 0">
      <div class="card">
        <div class="card-title">Admission Review Queue</div>
        <div class="approval-list" *ngIf="data.admissionApplications().length; else emptyAdmissions">
          <div class="approval-item" *ngFor="let application of data.admissionApplications()">
            <div>
              <div class="approval-heading">{{application.name}}</div>
              <div class="approval-meta">{{application.preferredCourse}} · Section {{application.preferredSection}} · {{application.session}} · Score {{application.previousScore}}%</div>
              <div class="approval-copy">Documents: {{application.documents.join(', ') || 'No documents selected'}}</div>
            </div>
            <div class="flex gap-8 flex-wrap">
              <span class="badge" [class.badge-warning]="application.status==='pending'" [class.badge-success]="application.status==='approved'" [class.badge-danger]="application.status==='rejected'">{{application.status}}</span>
              <button class="btn btn-sm btn-success" *ngIf="application.status==='pending'" (click)="data.approveAdmissionApplication(application.id)">Approve & Onboard</button>
              <button class="btn btn-sm btn-danger" *ngIf="application.status==='pending'" (click)="data.rejectAdmissionApplication(application.id)">Reject</button>
            </div>
          </div>
        </div>
        <ng-template #emptyAdmissions>
          <div class="alert alert-success">No admission requests are waiting right now.</div>
        </ng-template>
      </div>
    </ng-container>

    <ng-container *ngIf="activeTab() === 1">
      <div class="table-wrap">
        <table>
          <thead><tr><th>Roll No</th><th>Name</th><th>Class</th><th>Section</th><th>Session</th><th>Phone</th><th>Teacher</th><th>Action</th></tr></thead>
          <tbody>
            <tr *ngFor="let s of data.pendingStudents()">
              <td><span class="font-mono text-sm text-info">{{s.rollNo}}</span></td>
              <td>
                <div class="flex flex-center gap-8">
                  <div class="avatar" [style.background]="avatarColor(s.name)" style="width:28px;height:28px;font-size:11px;color:#fff">{{initials(s.name)}}</div>
                  <b>{{s.name}}</b>
                </div>
              </td>
              <td>{{s.class}}</td><td>{{s.section}}</td><td>{{s.session}}</td><td>{{s.phone}}</td>
              <td>{{data.getTeacher(s.teacherId)?.name || 'N/A'}}</td>
              <td><div class="flex gap-4"><button class="btn btn-sm btn-success" (click)="data.approveStudent(s.id)">Approve</button><button class="btn btn-sm btn-danger" (click)="data.rejectStudent(s.id)">Reject</button></div></td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="alert alert-success" *ngIf="data.pendingStudents().length === 0">No pending student registrations.</div>
    </ng-container>

    <ng-container *ngIf="activeTab() === 2">
      <div class="table-wrap">
        <table>
          <thead><tr><th>Emp ID</th><th>Name</th><th>Dept</th><th>Type</th><th>Subjects</th><th>Email</th><th>Action</th></tr></thead>
          <tbody>
            <tr *ngFor="let t of data.pendingTeachers()">
              <td>{{t.empId}}</td>
              <td>{{t.name}}</td>
              <td>{{t.dept}}</td>
              <td>{{t.type}}</td>
              <td>{{t.subjects.join(', ')}}</td>
              <td>{{t.email}}</td>
              <td><div class="flex gap-4"><button class="btn btn-sm btn-success" (click)="data.approveTeacher(t.id)">Approve</button><button class="btn btn-sm btn-danger" (click)="data.rejectTeacher(t.id)">Reject</button></div></td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="alert alert-success" *ngIf="data.pendingTeachers().length === 0">No pending teacher applications.</div>
    </ng-container>

    <ng-container *ngIf="activeTab() === 3">
      <div class="table-wrap">
        <table>
          <thead><tr><th>Class</th><th>Day</th><th>Period</th><th>Subject</th><th>Teacher</th><th>Room</th><th>Action</th></tr></thead>
          <tbody>
            <tr *ngFor="let tt of data.pendingTT()">
              <td>{{tt.class}} {{tt.section}}</td>
              <td>{{tt.day}}</td>
              <td>{{tt.period}}</td>
              <td>{{tt.subject}}</td>
              <td>{{data.getTeacher(tt.teacherId)?.name}}</td>
              <td>#{{data.getRoom(tt.roomId)?.number}}</td>
              <td><div class="flex gap-4"><button class="btn btn-sm btn-success" (click)="data.approveTT(tt.id)">Approve</button><button class="btn btn-sm btn-danger" (click)="data.rejectTT(tt.id)">Reject</button></div></td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="alert alert-success" *ngIf="data.pendingTT().length === 0">All timetable entries are approved.</div>
    </ng-container>

    <ng-container *ngIf="activeTab() === 4">
      <div class="table-wrap">
        <table>
          <thead><tr><th>Teacher</th><th>Date</th><th>Purpose</th><th>Room</th><th>Time</th><th>Action</th></tr></thead>
          <tbody>
            <tr *ngFor="let ra of data.pendingRooms()">
              <td>{{data.getTeacher(ra.teacherId)?.name}}</td>
              <td>{{ra.date}}</td>
              <td>{{ra.purpose}}</td>
              <td>#{{data.getRoom(ra.roomId)?.number}}</td>
              <td>{{ra.startTime}} - {{ra.endTime}}</td>
              <td><div class="flex gap-4"><button class="btn btn-sm btn-success" (click)="data.approveRoom(ra.id)">Approve</button><button class="btn btn-sm btn-danger" (click)="data.rejectRoom(ra.id)">Reject</button></div></td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="alert alert-success" *ngIf="data.pendingRooms().length === 0">No room approvals are waiting.</div>
    </ng-container>
  `,
  styles: [`
    .feature-list,.approval-list{display:grid;gap:12px}
    .feature-row,.approval-item{display:flex;justify-content:space-between;gap:12px;padding:14px;border:1px solid var(--border);border-radius:16px;background:rgba(255,255,255,.03)}
    .approval-heading{font-size:14px;font-weight:700;color:var(--text)}
    .approval-meta,.approval-copy{margin-top:4px;font-size:12px;color:var(--text2)}
    .chip-row{display:flex;flex-wrap:wrap;gap:8px}
    .chip-btn{border:1px solid var(--border2);background:rgba(255,255,255,.04);color:var(--text2);padding:8px 12px;border-radius:999px;cursor:pointer}
    .chip-btn.active{background:rgba(73,220,177,.16);color:var(--text);border-color:rgba(73,220,177,.35)}
    @media (max-width:720px){.feature-row,.approval-item{flex-direction:column;align-items:flex-start}}
  `]
})
export class AdmissionsComponent {
  initials = initials;
  avatarColor = avatarColor;
  activeTab = signal(0);
  message = signal('');
  error = signal('');
  documentOptions = ['10th Marksheet', '12th Marksheet', 'ID Proof', 'Photo'];
  admissionDraft = {
    name: '',
    phone: '',
    email: '',
    preferredCourse: '',
    preferredSection: 'A',
    session: '',
    documents: [] as string[],
    previousScore: 0,
  };

  constructor(public data: DataService) {
    this.admissionDraft.preferredCourse = this.classes()[0] || '';
    this.admissionDraft.session = this.sessions()[0] || '';
  }

  tabs = [
    { label: 'Admission Queue', count: () => this.data.pendingAdmissions().length },
    { label: 'Student Approvals', count: () => this.data.pendingStudents().length },
    { label: 'Teacher Approvals', count: () => this.data.pendingTeachers().length },
    { label: 'Timetable Approval', count: () => this.data.pendingTT().length },
    { label: 'Room Allocation', count: () => this.data.pendingRooms().length },
  ];

  classes = computed(() => this.data.classes());
  sections = computed(() => this.data.sections());
  sessions = computed(() => this.data.sessions());
  approvedAdmissions = computed(() => this.data.admissionApplications().filter(item => item.status === 'approved'));
  rejectedAdmissions = computed(() => this.data.admissionApplications().filter(item => item.status === 'rejected'));

  approvedToday() {
    return this.approvedAdmissions().length;
  }

  seatFillRate() {
    const capacity = Math.max(this.classes().length * this.sections().length * 40, 1);
    return Math.min(100, Math.round(this.data.approvedStudents().length / capacity * 100));
  }

  hasDocument(document: string) {
    return this.admissionDraft.documents.includes(document);
  }

  toggleDocument(document: string) {
    this.admissionDraft.documents = this.hasDocument(document)
      ? this.admissionDraft.documents.filter(item => item !== document)
      : [...this.admissionDraft.documents, document];
  }

  submitAdmission() {
    this.message.set('');
    this.error.set('');
    if (!this.admissionDraft.name.trim() || !this.admissionDraft.phone.trim() || !this.admissionDraft.preferredCourse || !this.admissionDraft.session) {
      this.error.set('Name, phone, course, and session are required.');
      return;
    }
    this.data.addAdmissionApplication({
      ...this.admissionDraft,
      name: this.admissionDraft.name.trim(),
      phone: this.admissionDraft.phone.trim(),
      email: this.admissionDraft.email.trim(),
    });
    this.message.set('Admission application submitted to the review queue.');
    this.admissionDraft = {
      name: '',
      phone: '',
      email: '',
      preferredCourse: this.classes()[0] || '',
      preferredSection: this.sections()[0] || 'A',
      session: this.sessions()[0] || '',
      documents: [],
      previousScore: 0,
    };
  }
}
