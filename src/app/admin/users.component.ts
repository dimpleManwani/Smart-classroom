import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DataService } from '../shared/services/data.service';
import { CampusAccessRequest, User } from '../shared/models/models';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-header">
      <div>
        <div class="page-title">User Management</div>
        <div class="page-subtitle">Manage campus accounts, approvals, and new access requests</div>
      </div>
    </div>
    <div class="grid-4 mb-24">
      <div class="stat-card blue"><div class="stat-num">{{data.students().length}}</div><div class="stat-label">Students</div><div class="stat-icon">👨‍🎓</div></div>
      <div class="stat-card green"><div class="stat-num">{{data.teachers().length}}</div><div class="stat-label">Teachers</div><div class="stat-icon">👨‍🏫</div></div>
      <div class="stat-card gold"><div class="stat-num">{{data.accounts().length}}</div><div class="stat-label">Accounts</div><div class="stat-icon">👨‍👩‍👧</div></div>
      <div class="stat-card red"><div class="stat-num">{{data.totalPending()}}</div><div class="stat-label">Pending Actions</div><div class="stat-icon">🔐</div></div>
    </div>

    <div class="card mb-24">
      <div class="card-title">Create Live User Account</div>
      <div class="alert alert-success" *ngIf="createMessage()">{{createMessage()}}</div>
      <div class="alert alert-danger" *ngIf="createError()">{{createError()}}</div>
      <div class="form-row">
        <div class="form-group">
          <label>Role</label>
          <select [(ngModel)]="draft.role">
            <option value="admin">Admin</option>
            <option value="hod">HOD</option>
            <option value="teacher">Teacher</option>
            <option value="student">Student</option>
            <option value="parent">Parent</option>
          </select>
        </div>
        <div class="form-group">
          <label>{{draft.role === 'student' ? 'Roll Number' : 'Email / Login ID'}}</label>
          <input [(ngModel)]="draft.loginId" [placeholder]="draft.role === 'student' ? 'Enter roll number' : 'Enter login email'" />
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>Full Name</label>
          <input [(ngModel)]="draft.name" placeholder="Enter full name" />
        </div>
        <div class="form-group">
          <label>Temporary Password</label>
          <input [(ngModel)]="draft.password" type="password" placeholder="Minimum 6 characters" />
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>Mobile Number</label>
          <input [(ngModel)]="draft.phone" placeholder="Enter mobile number" />
        </div>
        <div class="form-group" *ngIf="draft.role === 'teacher' || draft.role === 'hod' || draft.role === 'admin'">
          <label>Employee ID</label>
          <input [(ngModel)]="draft.empId" placeholder="Enter employee ID" />
        </div>
      </div>
      <div class="form-row" *ngIf="draft.role === 'teacher' || draft.role === 'hod' || draft.role === 'admin'">
        <div class="form-group">
          <label>Department</label>
          <select [(ngModel)]="draft.dept">
            <option *ngFor="let dept of data.departments()" [value]="dept">{{dept}}</option>
          </select>
        </div>
      </div>
      <div class="form-row" *ngIf="draft.role === 'student'">
        <div class="form-group">
          <label>Class</label>
          <select [(ngModel)]="draft.class">
            <option *ngFor="let course of data.classes()" [value]="course">{{course}}</option>
          </select>
        </div>
        <div class="form-group">
          <label>Section</label>
          <select [(ngModel)]="draft.section">
            <option *ngFor="let section of data.sectionsForClass(draft.class)" [value]="section">{{section}}</option>
          </select>
        </div>
      </div>
      <div class="form-row" *ngIf="draft.role === 'student'">
        <div class="form-group">
          <label>Session</label>
          <select [(ngModel)]="draft.session">
            <option *ngFor="let session of data.sessions()" [value]="session">{{session}}</option>
          </select>
        </div>
        <div class="form-group">
          <label>Assigned Teacher</label>
          <select [(ngModel)]="draft.teacherId">
            <option value="">Not assigned</option>
            <option *ngFor="let teacher of data.approvedTeachers()" [value]="teacher.id">{{teacher.name}}</option>
          </select>
        </div>
      </div>
      <div class="form-row" *ngIf="draft.role === 'parent'">
        <div class="form-group">
          <label>Child Roll Number</label>
          <input [(ngModel)]="draft.childRollNo" placeholder="Enter approved child roll number" />
        </div>
      </div>
      <div class="flex justify-end">
        <button class="btn btn-primary" (click)="createAccount()">Create Account</button>
      </div>
    </div>

    <div class="card mb-24">
      <div class="card-title">Pending Access Requests</div>
      <div class="alert alert-info" *ngIf="data.pendingAccessRequests().length === 0">No pending access requests.</div>
      <div class="table-wrap" *ngIf="data.pendingAccessRequests().length > 0">
        <table>
          <thead><tr><th>Name</th><th>Requested Role</th><th>Login ID</th><th>Department / Class</th><th>Submitted</th><th>Action</th></tr></thead>
          <tbody>
            <tr *ngFor="let request of data.pendingAccessRequests()">
              <td>{{request.name}}</td>
              <td>{{request.role | titlecase}}</td>
              <td>{{request.loginId}}</td>
              <td>{{requestMeta(request)}}</td>
              <td>{{request.submittedAt}}</td>
              <td>
                <button class="btn btn-sm btn-success" (click)="data.approveAccessRequest(request.id)">Approve</button>
                <button class="btn btn-sm btn-danger" (click)="data.rejectAccessRequest(request.id)">Reject</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div class="card mb-24">
      <div class="card-title">Search & Filters</div>
      <div class="form-row">
        <div class="form-group">
          <label>Search</label>
          <input [(ngModel)]="query" placeholder="Search by name, email, or roll number" />
        </div>
        <div class="form-group">
          <label>User Type</label>
          <select [(ngModel)]="roleFilter">
            <option value="all">All</option>
            <option value="admin">Admins</option>
            <option value="hod">HOD</option>
            <option value="student">Students</option>
            <option value="teacher">Teachers</option>
            <option value="parent">Parents</option>
          </select>
        </div>
      </div>
    </div>

    <div class="card">
      <div class="alert alert-success" *ngIf="actionMessage()">{{actionMessage()}}</div>
      <div class="alert alert-danger" *ngIf="actionError()">{{actionError()}}</div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Name</th><th>Type</th><th>Email/ID</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>
            <tr *ngFor="let account of filteredAccounts()">
              <td>{{account.name}}</td><td>{{account.role | titlecase}}</td><td>{{account.loginId}}</td><td>{{account.active ? 'active' : 'inactive'}}</td>
              <td>
                <button class="btn btn-sm btn-danger" *ngIf="account.active" (click)="removeAccount(account.id, account.name)">Remove</button>
                <span class="text-muted" *ngIf="!account.active">Removed</span>
              </td>
            </tr>
            <tr *ngFor="let student of filteredStudents()">
              <td>{{student.name}}</td><td>Student</td><td>{{student.rollNo}}</td><td>{{student.status}}</td>
              <td>
                <button class="btn btn-sm btn-success" *ngIf="student.status === 'pending'" (click)="data.approveStudent(student.id)">Approve</button>
                <button class="btn btn-sm btn-danger" *ngIf="student.status === 'pending'" (click)="data.rejectStudent(student.id)">Reject</button>
                <button class="btn btn-sm btn-danger" *ngIf="student.status === 'approved' && linkedAccountIdForStudent(student.id)" (click)="removeAccount(linkedAccountIdForStudent(student.id)!, student.name)">Remove</button>
              </td>
            </tr>
            <tr *ngFor="let teacher of filteredTeachers()">
              <td>{{teacher.name}}</td><td>Teacher</td><td>{{teacher.email}}</td><td>{{teacher.status}}</td>
              <td>
                <button class="btn btn-sm btn-success" *ngIf="teacher.status === 'pending'" (click)="data.approveTeacher(teacher.id)">Approve</button>
                <button class="btn btn-sm btn-danger" *ngIf="teacher.status === 'pending'" (click)="data.rejectTeacher(teacher.id)">Reject</button>
                <button class="btn btn-sm btn-danger" *ngIf="teacher.status === 'approved' && linkedAccountIdForTeacher(teacher.id)" (click)="removeAccount(linkedAccountIdForTeacher(teacher.id)!, teacher.name)">Remove</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class UsersComponent {
  query = '';
  roleFilter = 'all';
  createMessage = signal('');
  createError = signal('');
  actionMessage = signal('');
  actionError = signal('');
  draft: {
    role: User['role'];
    loginId: string;
    password: string;
    name: string;
    phone: string;
    empId: string;
    dept: string;
    class: string;
    section: string;
    session: string;
    teacherId: string;
    childRollNo: string;
  } = this.getBlankDraft();
  constructor(public data: DataService) {}

  async createAccount() {
    this.createMessage.set('');
    this.createError.set('');
    const result = await this.data.createManagedAccount(this.draft);
    if (result.ok) {
      this.createMessage.set(result.message);
      this.draft = this.getBlankDraft();
      return;
    }
    this.createError.set(result.message);
  }

  async removeAccount(accountId: string, name: string) {
    this.actionMessage.set('');
    this.actionError.set('');
    if (typeof window !== 'undefined' && !window.confirm(`Remove ${name} from active college access?`)) {
      return;
    }
    const result = await this.data.deactivateManagedAccount(accountId);
    if (result.ok) {
      this.actionMessage.set(result.message);
      return;
    }
    this.actionError.set(result.message);
  }

  filteredStudents() {
    if (!['all', 'student'].includes(this.roleFilter)) return [];
    const q = this.query.trim().toLowerCase();
    return this.data.students().filter(item =>
      !q || item.name.toLowerCase().includes(q) || item.rollNo.toLowerCase().includes(q)
    );
  }

  filteredTeachers() {
    if (!['all', 'teacher'].includes(this.roleFilter)) return [];
    const q = this.query.trim().toLowerCase();
    return this.data.teachers().filter(item =>
      !q || item.name.toLowerCase().includes(q) || item.email.toLowerCase().includes(q)
    );
  }

  filteredAccounts() {
    if (!['all', 'admin', 'hod', 'parent'].includes(this.roleFilter)) return [];
    const q = this.query.trim().toLowerCase();
    return this.data.accounts().filter(item =>
      (this.roleFilter === 'all' ? ['admin', 'hod', 'parent'].includes(item.role) : item.role === this.roleFilter) &&
      (!q || item.name.toLowerCase().includes(q) || item.loginId.toLowerCase().includes(q))
    );
  }

  linkedAccountIdForStudent(studentId: string) {
    return this.data.accounts().find(item => item.linkedStudentId === studentId && item.active)?.id;
  }

  linkedAccountIdForTeacher(teacherId: string) {
    return this.data.accounts().find(item => item.linkedTeacherId === teacherId && item.active)?.id;
  }

  requestMeta(request: CampusAccessRequest) {
    if (request.dept) return request.dept;
    if (request.class) return `${request.class} ${request.section || ''}`.trim();
    if (request.childRollNo) return `Child: ${request.childRollNo}`;
    return '—';
  }

  private getBlankDraft(): {
    role: User['role'];
    loginId: string;
    password: string;
    name: string;
    phone: string;
    empId: string;
    dept: string;
    class: string;
    section: string;
    session: string;
    teacherId: string;
    childRollNo: string;
  } {
    const defaultClass = this.data.classes()[0] || '';
    return {
      role: 'student' as User['role'],
      loginId: '',
      password: '',
      name: '',
      phone: '',
      empId: '',
      dept: this.data.departments()[0] || '',
      class: defaultClass,
      section: this.data.sectionsForClass(defaultClass)[0] || 'A',
      session: this.data.sessions()[0] || '',
      teacherId: '',
      childRollNo: '',
    };
  }
}
