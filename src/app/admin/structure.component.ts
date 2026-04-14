import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-admin-structure',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-header">
      <div>
        <div class="page-title">Academic Setup</div>
        <div class="page-subtitle">Manage departments, courses, sections, and session structure</div>
      </div>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-title">Add Department</div>
        <div class="form-group"><label>Department Name</label><input [(ngModel)]="department" placeholder="Computer Science" /></div>
        <button class="btn btn-primary" (click)="addDepartment()">Add Department</button>
      </div>

      <div class="card">
        <div class="card-title">Department List</div>
        <div class="feature-list">
          <div class="feature-row" *ngFor="let item of departments()">
            <span>{{item}}</span>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .feature-list { display:grid; gap:10px; }
    .feature-row { padding:12px; border:1px solid var(--border); border-radius:16px; color:var(--text); background:rgba(255,255,255,.03); }
  `]
})
export class StructureComponent {
  department = '';
  departments = signal<string[]>(JSON.parse(localStorage.getItem('smart-campus:departments') || '["Computer Science","Management"]'));
  addDepartment() {
    const value = this.department.trim();
    if (!value) return;
    this.departments.update(arr => [...arr, value]);
    localStorage.setItem('smart-campus:departments', JSON.stringify(this.departments()));
    this.department = '';
  }
}
