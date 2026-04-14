import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DataService } from '../shared/services/data.service';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-header">
      <div>
        <div class="page-title">User Management</div>
        <div class="page-subtitle">Manage student, teacher, and parent-facing accounts</div>
      </div>
    </div>
    <div class="grid-4 mb-24">
      <div class="stat-card blue"><div class="stat-num">{{data.students().length}}</div><div class="stat-label">Students</div><div class="stat-icon">👨‍🎓</div></div>
      <div class="stat-card green"><div class="stat-num">{{data.teachers().length}}</div><div class="stat-label">Teachers</div><div class="stat-icon">👨‍🏫</div></div>
      <div class="stat-card gold"><div class="stat-num">1</div><div class="stat-label">Parents</div><div class="stat-icon">👨‍👩‍👧</div></div>
      <div class="stat-card red"><div class="stat-num">{{data.totalPending()}}</div><div class="stat-label">Pending Actions</div><div class="stat-icon">🔐</div></div>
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
            <option value="student">Students</option>
            <option value="teacher">Teachers</option>
          </select>
        </div>
      </div>
    </div>

    <div class="card">
      <div class="table-wrap">
        <table>
          <thead><tr><th>Name</th><th>Type</th><th>Email/ID</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>
            <tr *ngFor="let student of filteredStudents()">
              <td>{{student.name}}</td><td>Student</td><td>{{student.rollNo}}</td><td>{{student.status}}</td>
              <td>
                <button class="btn btn-sm btn-success" *ngIf="student.status === 'pending'" (click)="data.approveStudent(student.id)">Approve</button>
                <button class="btn btn-sm btn-danger" *ngIf="student.status === 'pending'" (click)="data.rejectStudent(student.id)">Reject</button>
              </td>
            </tr>
            <tr *ngFor="let teacher of filteredTeachers()">
              <td>{{teacher.name}}</td><td>Teacher</td><td>{{teacher.email}}</td><td>{{teacher.status}}</td>
              <td>
                <button class="btn btn-sm btn-success" *ngIf="teacher.status === 'pending'" (click)="data.approveTeacher(teacher.id)">Approve</button>
                <button class="btn btn-sm btn-danger" *ngIf="teacher.status === 'pending'" (click)="data.rejectTeacher(teacher.id)">Reject</button>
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
  constructor(public data: DataService) {}

  filteredStudents() {
    if (this.roleFilter === 'teacher') return [];
    const q = this.query.trim().toLowerCase();
    return this.data.students().filter(item =>
      !q || item.name.toLowerCase().includes(q) || item.rollNo.toLowerCase().includes(q)
    );
  }

  filteredTeachers() {
    if (this.roleFilter === 'student') return [];
    const q = this.query.trim().toLowerCase();
    return this.data.teachers().filter(item =>
      !q || item.name.toLowerCase().includes(q) || item.email.toLowerCase().includes(q)
    );
  }
}
