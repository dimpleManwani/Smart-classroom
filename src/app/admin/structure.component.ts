import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DataService } from '../shared/services/data.service';

@Component({
  selector: 'app-admin-structure',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-header">
      <div>
        <div class="page-title">Academic Setup</div>
        <div class="page-subtitle">Manage departments, streams, sessions, sections, and academic structure for the college</div>
      </div>
    </div>

    <div class="grid-4 mb-24">
      <div class="stat-card blue"><div class="stat-num">{{data.departments().length}}</div><div class="stat-label">Departments</div><div class="stat-icon">🏛️</div></div>
      <div class="stat-card green"><div class="stat-num">{{data.classes().length}}</div><div class="stat-label">Streams</div><div class="stat-icon">🎓</div></div>
      <div class="stat-card gold"><div class="stat-num">{{data.sessions().length}}</div><div class="stat-label">Sessions</div><div class="stat-icon">🗓️</div></div>
      <div class="stat-card red"><div class="stat-num">{{data.sections().length}}</div><div class="stat-label">Sections</div><div class="stat-icon">📚</div></div>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-title">Add Academic Values</div>
        <div class="form-row">
          <div class="form-group">
            <label>Type</label>
            <select [(ngModel)]="form.type">
              <option value="departments">Department</option>
              <option value="classes">Stream / Course</option>
              <option value="sessions">Session</option>
              <option value="sections">Section</option>
              <option value="subjects">Subject</option>
            </select>
          </div>
          <div class="form-group">
            <label>Value</label>
            <input [(ngModel)]="form.value" placeholder="Example: BCA / 2026-27 / Section D" />
          </div>
        </div>
        <button class="btn btn-primary" (click)="addValue()">Add Value</button>
      </div>

      <div class="card">
        <div class="card-title">College Structure Snapshot</div>
        <div class="feature-list">
          <div class="feature-row">Departments: {{data.departments().join(', ')}}</div>
          <div class="feature-row">Streams: {{data.classes().join(', ')}}</div>
          <div class="feature-row">Sessions: {{data.sessions().join(', ')}}</div>
          <div class="feature-row">Sections: {{data.sections().join(', ')}}</div>
        </div>
      </div>
    </div>

    <div class="grid-2 mt-24">
      <div class="card">
        <div class="card-title">Departments & Streams</div>
        <div class="feature-list">
          <div class="feature-row" *ngFor="let item of data.departments()">
            <span>{{item}}</span>
            <button class="btn btn-sm btn-danger" (click)="data.removeCatalogValue('departments', item)">Remove</button>
          </div>
          <div class="feature-row" *ngFor="let item of data.classes()">
            <span>{{item}}</span>
            <button class="btn btn-sm btn-danger" (click)="data.removeCatalogValue('classes', item)">Remove</button>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-title">Sessions, Sections & Subjects</div>
        <div class="feature-list">
          <div class="feature-row" *ngFor="let item of data.sessions()">
            <span>{{item}}</span>
            <button class="btn btn-sm btn-danger" (click)="data.removeCatalogValue('sessions', item)">Remove</button>
          </div>
          <div class="feature-row" *ngFor="let item of data.sections()">
            <span>{{item}}</span>
            <button class="btn btn-sm btn-danger" (click)="data.removeCatalogValue('sections', item)">Remove</button>
          </div>
          <div class="feature-row" *ngFor="let item of data.subjects().slice(0, 12)">
            <span>{{item}}</span>
            <button class="btn btn-sm btn-danger" (click)="data.removeCatalogValue('subjects', item)">Remove</button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .feature-list { display:grid; gap:10px; }
    .feature-row {
      display:flex;
      align-items:center;
      justify-content:space-between;
      gap:12px;
      padding:12px;
      border:1px solid var(--border);
      border-radius:16px;
      color:var(--text);
      background:rgba(255,255,255,.03);
    }
  `]
})
export class StructureComponent {
  form: { type: 'departments' | 'classes' | 'sessions' | 'sections' | 'subjects'; value: string } = { type: 'departments', value: '' };

  constructor(public data: DataService) {}

  addValue() {
    if (!this.form.value.trim()) {
      return;
    }
    this.data.addCatalogValue(this.form.type, this.form.value);
    this.form.value = '';
  }
}
