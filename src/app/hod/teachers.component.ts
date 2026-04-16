// src/app/hod/teachers.component.ts
import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DataService, initials, avatarColor } from '../shared/services/data.service';
import { Teacher } from '../shared/models/models';

@Component({
  selector: 'app-teachers',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-header">
      <div>
        <div class="page-title">Teachers ({{data.approvedTeachers().length}})</div>
        <div class="page-subtitle">Approved faculty members</div>
      </div>
      <button class="btn btn-primary" (click)="openAdd()">+ Add Teacher</button>
    </div>

    <div class="alert alert-success" *ngIf="message()">{{message()}}</div>
    <div class="alert alert-danger" *ngIf="error()">{{error()}}</div>

    <div class="grid-2 mb-24">
      <div class="stat-card green">
        <div class="stat-num">{{fullTimeCount()}}</div>
        <div class="stat-label">Full-Time</div>
        <div class="stat-icon">🧑‍💼</div>
      </div>
      <div class="stat-card gold">
        <div class="stat-num">{{partTimeCount()}}</div>
        <div class="stat-label">Part-Time</div>
        <div class="stat-icon">⏰</div>
      </div>
    </div>

    <div class="table-wrap">
      <table>
        <thead><tr><th>Emp ID</th><th>Name</th><th>Type</th><th>Salary/Day</th><th>Subjects</th><th>Email</th><th>Phone</th><th>Action</th></tr></thead>
        <tbody>
          <tr *ngFor="let t of data.approvedTeachers()">
            <td><span class="font-mono text-sm">{{t.empId}}</span></td>
            <td>
              <div class="flex flex-center gap-8">
                <div class="avatar" [style.background]="avatarColor(t.name)" style="width:28px;height:28px;font-size:11px;color:#fff">{{initials(t.name)}}</div>
                <b>{{t.name}}</b>
              </div>
            </td>
            <td>
              <span class="badge"
                [class.badge-success]="isFullTime(t)"
                [class.badge-warning]="isPartTime(t)">
                {{t.type === 'full' ? 'Full-Time' : 'Part-Time'}}
              </span>
            </td>
            <td><span class="font-mono">₹{{t.salary}}</span></td>
            <td>{{subjectPreview(t)}}</td>
            <td>{{t.email}}</td>
            <td>{{t.phone}}</td>
            <td>
              <div class="flex gap-4">
                <button class="btn btn-sm btn-secondary" (click)="view(t)">View</button>
                <button class="btn btn-sm btn-info"      (click)="editSalary(t)">₹ Salary</button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- View Modal -->
    <div class="modal-overlay" *ngIf="selected()" (click)="selected.set(null)">
      <div class="modal" (click)="$event.stopPropagation()">
        <ng-container *ngIf="selected() as t">
          <div class="modal-header">
            <div class="modal-title">Teacher Details</div>
            <button class="modal-close" (click)="selected.set(null)">✕</button>
          </div>
          <div class="flex flex-center gap-12 mb-16">
            <div class="avatar" [style.background]="avatarColor(t.name)" style="width:52px;height:52px;font-size:20px;color:#fff">{{initials(t.name)}}</div>
            <div>
              <div style="font-size:17px;font-weight:700">{{t.name}}</div>
              <div class="text-sm text-muted">{{t.empId}} · {{t.dept}}</div>
            </div>
          </div>
          <div *ngFor="let row of teacherRows(t)" class="flex flex-center justify-between" style="padding:8px 0;border-bottom:1px solid var(--border)">
            <span class="text-sm text-muted">{{row.label}}</span>
            <span style="font-size:13px;font-weight:500">{{row.value}}</span>
          </div>
        </ng-container>
      </div>
    </div>

    <!-- Salary Edit Modal -->
    <div class="modal-overlay" *ngIf="salaryTeacher()" (click)="salaryTeacher.set(null)">
      <div class="modal" (click)="$event.stopPropagation()">
        <ng-container *ngIf="salaryTeacher() as t">
          <div class="modal-header">
            <div class="modal-title">Edit Salary — {{t.name}}</div>
            <button class="modal-close" (click)="salaryTeacher.set(null)">✕</button>
          </div>
          <div class="form-group">
            <label>Daily Salary (₹)</label>
            <input type="number" [(ngModel)]="newSalary" />
          </div>
          <div class="alert alert-info">Per period: ₹{{perPeriod()}}</div>
          <div class="modal-footer">
            <button class="btn btn-secondary" (click)="salaryTeacher.set(null)">Cancel</button>
            <button class="btn btn-primary" (click)="saveSalary(t.id)">Update Salary</button>
          </div>
        </ng-container>
      </div>
    </div>

    <!-- Add Modal -->
    <div class="modal-overlay" *ngIf="showAdd()" (click)="showAdd.set(false)">
      <div class="modal" (click)="$event.stopPropagation()">
        <div class="modal-header">
          <div class="modal-title">+ Add Teacher</div>
          <button class="modal-close" (click)="showAdd.set(false)">✕</button>
        </div>
        <div class="form-row">
          <div class="form-group"><label>Full Name</label><input [(ngModel)]="nt.name" placeholder="Prof. Name" /></div>
          <div class="form-group"><label>Employee ID</label><input [(ngModel)]="nt.empId" placeholder="EMP105" /></div>
        </div>
        <div class="form-row">
          <div class="form-group"><label>Email</label><input [(ngModel)]="nt.email" type="email" /></div>
          <div class="form-group"><label>Phone</label><input [(ngModel)]="nt.phone" /></div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>Type</label>
            <select [(ngModel)]="nt.type" (change)="onTypeChange()">
              <option value="full">Full-Time</option>
              <option value="part">Part-Time</option>
            </select>
          </div>
          <div class="form-group"><label>Daily Salary (₹)</label><input [(ngModel)]="nt.salary" type="number" /></div>
        </div>
        <div class="form-group">
          <label>Subjects (Ctrl+click to multi-select)</label>
          <select multiple style="height:100px" (change)="onSubjectSelect($event)">
            <option *ngFor="let s of data.subjects()" [value]="s">{{s}}</option>
          </select>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" (click)="showAdd.set(false)">Cancel</button>
          <button class="btn btn-primary" (click)="addTeacher()">Add Teacher</button>
        </div>
      </div>
    </div>
  `
})
export class TeachersComponent {
  initials = initials;
  avatarColor = avatarColor;
  selected = signal<Teacher | null>(null);
  salaryTeacher = signal<Teacher | null>(null);
  showAdd = signal(false);
  message = signal('');
  error = signal('');
  newSalary = 3200;
  nt: any = { name:'', empId:'', email:'', phone:'', dept:'Computer Science', type:'full', salary:3200, subjects:[], status:'approved' };

  constructor(public data: DataService) {}

  fullTimeCount() { return this.data.approvedTeachers().filter(t => t.type === 'full').length; }
  partTimeCount() { return this.data.approvedTeachers().filter(t => t.type === 'part').length; }
  isFullTime(t: Teacher) { return t.type === 'full'; }
  isPartTime(t: Teacher) { return t.type === 'part'; }
  subjectPreview(t: Teacher) { return t.subjects.slice(0, 2).join(', ') + (t.subjects.length > 2 ? ' …' : ''); }
  perPeriod() { return (this.newSalary / 8).toFixed(0); }

  view(t: Teacher)       { this.selected.set(t); }
  editSalary(t: Teacher) { this.newSalary = t.salary; this.salaryTeacher.set(t); }
  saveSalary(id: string) {
    this.data.updateTeacherSalary(id, this.newSalary);
    this.salaryTeacher.set(null);
    this.message.set('Teacher salary updated successfully.');
  }
  openAdd()              {
    this.nt = { name:'', empId:'', email:'', phone:'', dept:'Computer Science', type:'full', salary:3200, subjects:[], status:'approved' };
    this.error.set('');
    this.showAdd.set(true);
  }
  onTypeChange()         { this.nt.salary = this.nt.type === 'full' ? 3200 : 1800; }
  onSubjectSelect(e: Event) { this.nt.subjects = Array.from((e.target as HTMLSelectElement).selectedOptions).map(o => o.value); }

  addTeacher() {
    this.message.set('');
    this.error.set('');
    if (!this.nt.name || !this.nt.empId) {
      this.error.set('Teacher name and employee ID are required.');
      return;
    }
    this.data.addTeacher(this.nt);
    this.showAdd.set(false);
    this.message.set('Teacher added successfully.');
  }

  teacherRows(t: Teacher) {
    const students = this.data.approvedStudents().filter(s => s.teacherId === t.id).length;
    return [
      { label: 'Type',             value: t.type === 'full' ? 'Full-Time' : 'Part-Time' },
      { label: 'Email',            value: t.email },
      { label: 'Phone',            value: t.phone },
      { label: 'Daily Salary',     value: '₹' + t.salary },
      { label: 'Subjects',         value: t.subjects.join(', ') },
      { label: 'Assigned Students',value: String(students) },
    ];
  }
}
