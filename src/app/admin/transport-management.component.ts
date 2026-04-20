import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DataService } from '../shared/services/data.service';

@Component({
  selector: 'app-transport-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page-header">
      <div>
        <div class="page-title">Transport Management</div>
        <div class="page-subtitle">Manage route allocations, pickup points, vehicle mapping, and transport dues.</div>
      </div>
    </div>

    <div class="grid-4 mb-24">
      <div class="stat-card blue"><div class="stat-num">{{records().length}}</div><div class="stat-label">Allocations</div><div class="stat-icon">🚌</div></div>
      <div class="stat-card green"><div class="stat-num">{{routeCount()}}</div><div class="stat-label">Routes</div><div class="stat-icon">🛣️</div></div>
      <div class="stat-card gold"><div class="stat-num">{{vehicleCount()}}</div><div class="stat-label">Vehicles</div><div class="stat-icon">🚐</div></div>
      <div class="stat-card red"><div class="stat-num">₹{{dueTotal()}}</div><div class="stat-label">Outstanding Due</div><div class="stat-icon">💸</div></div>
    </div>

    <div class="card mb-24">
      <div class="card-title">Add Transport Allocation</div>
      <div class="form-row">
        <div class="form-group">
          <label>Student</label>
          <select [(ngModel)]="draft.studentId">
            <option value="">Select student</option>
            <option *ngFor="let student of students()" [value]="student.id">{{student.name}} · {{student.rollNo}}</option>
          </select>
        </div>
        <div class="form-group">
          <label>Route Name</label>
          <input [(ngModel)]="draft.routeName" placeholder="North Campus Loop" />
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>Vehicle Number</label>
          <input [(ngModel)]="draft.vehicleNo" placeholder="MH12 AB 1201" />
        </div>
        <div class="form-group">
          <label>Pickup Point</label>
          <input [(ngModel)]="draft.pickupPoint" placeholder="Main Market Stop" />
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>Monthly Due</label>
          <input type="number" [(ngModel)]="draft.feeDue" min="0" />
        </div>
      </div>
      <div class="flex gap-8 flex-wrap">
        <button class="btn btn-primary" (click)="addAllocation()">Add Allocation</button>
      </div>
      <div class="alert alert-success mt-16" *ngIf="message()">{{message()}}</div>
      <div class="alert alert-danger mt-16" *ngIf="error()">{{error()}}</div>
    </div>

    <div class="card">
      <div class="card-title">Active Transport Allocations</div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Student</th><th>Route</th><th>Vehicle</th><th>Pickup</th><th>Due</th><th>Actions</th></tr></thead>
          <tbody>
            <tr *ngFor="let record of records()">
              <td>{{studentName(record.studentId)}}</td>
              <td>{{record.routeName}}</td>
              <td>{{record.vehicleNo}}</td>
              <td>{{record.pickupPoint}}</td>
              <td style="width:140px"><input type="number" [ngModel]="draftDueValue(record.id, record.feeDue)" (ngModelChange)="setDue(record.id, $event)" min="0" /></td>
              <td>
                <div class="flex gap-8 flex-wrap">
                  <button class="btn btn-sm btn-secondary" (click)="saveDue(record.id)">Save Due</button>
                  <button class="btn btn-sm btn-outline" (click)="remove(record.id)">Remove</button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="ops-mobile-list">
        <div class="ops-mobile-card" *ngFor="let record of records()">
          <div class="ops-mobile-row"><span>Student</span><strong>{{studentName(record.studentId)}}</strong></div>
          <div class="ops-mobile-row"><span>Route</span><strong>{{record.routeName}}</strong></div>
          <div class="ops-mobile-row"><span>Vehicle</span><strong>{{record.vehicleNo}}</strong></div>
          <div class="ops-mobile-row"><span>Pickup</span><strong>{{record.pickupPoint}}</strong></div>
          <div class="form-group">
            <label>Due</label>
            <input type="number" [ngModel]="draftDueValue(record.id, record.feeDue)" (ngModelChange)="setDue(record.id, $event)" min="0" />
          </div>
          <div class="flex gap-8 flex-wrap">
            <button class="btn btn-sm btn-secondary" (click)="saveDue(record.id)">Save Due</button>
            <button class="btn btn-sm btn-outline" (click)="remove(record.id)">Remove</button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .ops-mobile-list { display:none; }
    .ops-mobile-card { border:1px solid var(--border); border-radius:18px; padding:14px; background:rgba(255,255,255,.03); margin-top:12px; }
    .ops-mobile-row { display:flex; flex-direction:column; gap:4px; padding:10px 0; border-bottom:1px solid var(--border); }
    .ops-mobile-row:last-child { border-bottom:none; }
    .ops-mobile-row span { font-size:11px; color:var(--text2); text-transform:uppercase; letter-spacing:.06em; }
    @media (max-width: 720px) {
      .table-wrap { display:none; }
      .ops-mobile-list { display:block; }
    }
  `]
})
export class TransportManagementComponent {
  draft = { studentId: '', routeName: '', vehicleNo: '', pickupPoint: '', feeDue: 0 };
  dueDraft = signal<Record<string, number>>({});
  message = signal('');
  error = signal('');

  constructor(public data: DataService) {}

  students = computed(() => this.data.approvedStudents());
  records = computed(() => this.data.transportRecords());
  routeCount = computed(() => new Set(this.records().map(item => item.routeName)).size);
  vehicleCount = computed(() => new Set(this.records().map(item => item.vehicleNo)).size);
  dueTotal = computed(() => this.records().reduce((sum, item) => sum + item.feeDue, 0));

  studentName(studentId: string) {
    const student = this.data.getStudent(studentId);
    return student ? `${student.name} (${student.rollNo})` : studentId;
  }

  addAllocation() {
    this.message.set('');
    this.error.set('');
    if (!this.draft.studentId || !this.draft.routeName.trim() || !this.draft.vehicleNo.trim() || !this.draft.pickupPoint.trim()) {
      this.error.set('Student, route, vehicle number, and pickup point are required.');
      return;
    }
    this.data.addTransportRecord({
      studentId: this.draft.studentId,
      routeName: this.draft.routeName.trim(),
      vehicleNo: this.draft.vehicleNo.trim(),
      pickupPoint: this.draft.pickupPoint.trim(),
      feeDue: Math.max(Number(this.draft.feeDue) || 0, 0),
    });
    this.message.set('Transport allocation added successfully.');
    this.draft = { studentId: '', routeName: '', vehicleNo: '', pickupPoint: '', feeDue: 0 };
  }

  setDue(id: string, value: number) {
    this.dueDraft.update(state => ({ ...state, [id]: Math.max(Number(value) || 0, 0) }));
  }

  draftDueValue(id: string, fallback: number) {
    const value = this.dueDraft()[id];
    return typeof value === 'number' ? value : fallback;
  }

  saveDue(id: string) {
    this.data.updateTransportRecord(id, { feeDue: this.dueDraft()[id] ?? 0 });
    this.message.set('Transport due updated.');
    this.error.set('');
  }

  remove(id: string) {
    this.data.removeTransportRecord(id);
    this.message.set('Transport allocation removed.');
    this.error.set('');
  }
}
