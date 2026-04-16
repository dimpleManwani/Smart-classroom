// src/app/hod/students.component.ts
import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DataService, initials, avatarColor } from '../shared/services/data.service';
import { Student } from '../shared/models/models';

@Component({
  selector: 'app-students',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-header">
      <div>
        <div class="page-title">Students ({{filtered().length}})</div>
        <div class="page-subtitle">Approved and enrolled students</div>
      </div>
      <button class="btn btn-primary" (click)="openAdd()">+ Add Student</button>
    </div>

    <div class="alert alert-success" *ngIf="message()">{{message()}}</div>
    <div class="alert alert-danger" *ngIf="error()">{{error()}}</div>

    <div class="flex gap-8 mb-16" style="flex-wrap:wrap">
      <div class="search-bar">
        <span>🔍</span>
        <input [(ngModel)]="search" placeholder="Search by name or roll no..." />
      </div>
      <select style="width:140px" [(ngModel)]="filterClass">
        <option value="">All Classes</option>
        <option *ngFor="let c of data.classes()" [value]="c">{{c}}</option>
      </select>
      <select style="width:120px" [(ngModel)]="filterSection">
        <option value="">All Sections</option>
        <option value="A">A</option>
        <option value="B">B</option>
        <option value="C">C</option>
      </select>
      <select style="width:140px" [(ngModel)]="filterSession">
        <option value="">All Sessions</option>
        <option *ngFor="let s of data.sessions()" [value]="s">{{s}}</option>
      </select>
      <button class="btn btn-secondary" (click)="clearFilters()">Clear</button>
    </div>

    <div class="alert alert-info" *ngIf="filtered().length === 0">No students found matching criteria.</div>

    <div class="table-wrap" *ngIf="filtered().length > 0">
      <table>
        <thead>
          <tr><th>Roll No</th><th>Name</th><th>Class</th><th>Section</th><th>Session</th><th>Teacher</th><th>Phone</th><th>Status</th><th>Action</th></tr>
        </thead>
        <tbody>
          <tr *ngFor="let s of filtered()">
            <td><span class="font-mono text-sm text-info">{{s.rollNo}}</span></td>
            <td>
              <div class="flex flex-center gap-8">
                <div class="avatar" [style.background]="avatarColor(s.name)" style="width:28px;height:28px;font-size:11px;color:#fff">{{initials(s.name)}}</div>
                <b>{{s.name}}</b>
              </div>
            </td>
            <td>{{s.class}}</td>
            <td>{{s.section}}</td>
            <td>{{s.session}}</td>
            <td>{{teacherFirstName(s.teacherId)}}</td>
            <td>{{s.phone}}</td>
            <td><span class="badge badge-success">✓ Active</span></td>
            <td><button class="btn btn-sm btn-secondary" (click)="viewStudent(s)">View</button></td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- View Modal -->
    <div class="modal-overlay" *ngIf="selected()" (click)="selected.set(null)">
      <div class="modal" (click)="$event.stopPropagation()">
        <ng-container *ngIf="selected() as s">
          <div class="modal-header">
            <div class="modal-title">Student Details</div>
            <button class="modal-close" (click)="selected.set(null)">✕</button>
          </div>
          <div class="flex flex-center gap-12 mb-16">
            <div class="avatar" [style.background]="avatarColor(s.name)" style="width:52px;height:52px;font-size:20px;color:#fff">{{initials(s.name)}}</div>
            <div>
              <div style="font-size:17px;font-weight:700">{{s.name}}</div>
              <div class="text-sm text-muted">{{s.rollNo}}</div>
            </div>
          </div>
          <div *ngFor="let row of studentRows(s)" class="flex flex-center justify-between" style="padding:8px 0;border-bottom:1px solid var(--border)">
            <span class="text-sm text-muted">{{row.label}}</span>
            <span style="font-size:13px;font-weight:500">{{row.value}}</span>
          </div>
        </ng-container>
      </div>
    </div>

    <!-- Add Modal -->
    <div class="modal-overlay" *ngIf="showAdd()" (click)="showAdd.set(false)">
      <div class="modal" (click)="$event.stopPropagation()">
        <div class="modal-header">
          <div class="modal-title">+ Add Student</div>
          <button class="modal-close" (click)="showAdd.set(false)">✕</button>
        </div>
        <div class="form-row">
          <div class="form-group"><label>Roll Number</label><input [(ngModel)]="ns.rollNo" placeholder="MCA2024010" /></div>
          <div class="form-group"><label>Full Name</label><input [(ngModel)]="ns.name" placeholder="Student Name" /></div>
        </div>
        <div class="form-row-3">
          <div class="form-group">
            <label>Class</label>
            <select [(ngModel)]="ns.class">
              <option *ngFor="let c of data.classes()" [value]="c">{{c}}</option>
            </select>
          </div>
          <div class="form-group">
            <label>Section</label>
            <select [(ngModel)]="ns.section">
              <option *ngFor="let section of data.sectionsForClass(ns.class)" [value]="section">{{section}}</option>
            </select>
          </div>
          <div class="form-group">
            <label>Session</label>
            <select [(ngModel)]="ns.session">
              <option *ngFor="let s of data.sessions()" [value]="s">{{s}}</option>
            </select>
          </div>
        </div>
        <div class="form-row">
          <div class="form-group"><label>Mobile Number</label><input [(ngModel)]="ns.phone" placeholder="9876543210" /></div>
          <div class="form-group">
            <label>Assign Teacher</label>
            <select [(ngModel)]="ns.teacherId">
              <option value="">None</option>
              <option *ngFor="let t of data.approvedTeachers()" [value]="t.id">{{t.name}}</option>
            </select>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" (click)="showAdd.set(false)">Cancel</button>
          <button class="btn btn-primary" (click)="addStudent()">Add Student</button>
        </div>
      </div>
    </div>
  `
})
export class StudentsComponent {
  initials = initials;
  avatarColor = avatarColor;
  search = '';
  filterClass = '';
  filterSection = '';
  filterSession = '';
  selected = signal<Student | null>(null);
  showAdd = signal(false);
  message = signal('');
  error = signal('');
  ns: any = { rollNo:'', name:'', class:'', section:'A', session:'', teacherId:'', phone:'', status:'approved' };

  constructor(public data: DataService) {}

  filtered() {
    const q = this.search.toLowerCase();
    return this.data.approvedStudents().filter(s =>
      (!q || s.name.toLowerCase().includes(q) || s.rollNo.toLowerCase().includes(q)) &&
      (!this.filterClass   || s.class   === this.filterClass) &&
      (!this.filterSection || s.section === this.filterSection) &&
      (!this.filterSession || s.session === this.filterSession)
    );
  }

  teacherFirstName(tid: string) {
    const t = this.data.getTeacher(tid);
    return t ? t.name.split(' ')[0] : 'N/A';
  }

  clearFilters() { this.search = ''; this.filterClass = ''; this.filterSection = ''; this.filterSession = ''; }
  viewStudent(s: Student) { this.selected.set(s); }
  openAdd() {
    const defaultClass = this.data.classes()[0] || '';
    this.ns = { rollNo:'', name:'', class: defaultClass, section: this.data.sectionsForClass(defaultClass)[0] || 'A', session: this.data.sessions()[0] || '', teacherId:'', phone:'', status:'approved' };
    this.error.set('');
    this.showAdd.set(true);
  }
  addStudent() {
    this.message.set('');
    this.error.set('');
    if (!this.ns.rollNo || !this.ns.name) {
      this.error.set('Roll number and student name are required.');
      return;
    }
    this.data.addStudent(this.ns);
    this.showAdd.set(false);
    this.message.set('Student added successfully.');
  }

  studentRows(s: Student) {
    const t = this.data.getTeacher(s.teacherId);
    const att = this.data.getAttendanceStats(s.id);
    return [
      { label: 'Class',      value: s.class + ' — Section ' + s.section },
      { label: 'Session',    value: s.session },
      { label: 'Phone',      value: s.phone },
      { label: 'Teacher',    value: t ? t.name : 'N/A' },
      { label: 'Attendance', value: att.present + '/' + att.total + ' (' + att.rate + '%)' },
    ];
  }
}
