import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DataService } from '../shared/services/data.service';

@Component({
  selector: 'app-hostel-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page-header">
      <div>
        <div class="page-title">Hostel Management</div>
        <div class="page-subtitle">Allocate hostel rooms, manage mess plans, and track hostel fee dues.</div>
      </div>
    </div>

    <div class="grid-4 mb-24">
      <div class="stat-card blue"><div class="stat-num">{{records().length}}</div><div class="stat-label">Residents</div><div class="stat-icon">🏠</div></div>
      <div class="stat-card green"><div class="stat-num">{{blockCount()}}</div><div class="stat-label">Blocks</div><div class="stat-icon">🧱</div></div>
      <div class="stat-card gold"><div class="stat-num">{{messPlans()}}</div><div class="stat-label">Mess Plans</div><div class="stat-icon">🍽️</div></div>
      <div class="stat-card red"><div class="stat-num">₹{{dueTotal()}}</div><div class="stat-label">Due Amount</div><div class="stat-icon">💸</div></div>
    </div>

    <div class="card mb-24">
      <div class="card-title">Allocate Hostel Room</div>
      <div class="form-row">
        <div class="form-group">
          <label>Student</label>
          <select [(ngModel)]="draft.studentId">
            <option value="">Select student</option>
            <option *ngFor="let student of students()" [value]="student.id">{{student.name}} · {{student.rollNo}}</option>
          </select>
        </div>
        <div class="form-group">
          <label>Block</label>
          <input [(ngModel)]="draft.block" placeholder="Block A" />
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>Room No</label>
          <input [(ngModel)]="draft.roomNo" placeholder="201" />
        </div>
        <div class="form-group">
          <label>Bed No</label>
          <input [(ngModel)]="draft.bedNo" placeholder="2" />
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>Mess Plan</label>
          <select [(ngModel)]="draft.messPlan">
            <option value="Veg">Veg</option>
            <option value="Veg + Breakfast">Veg + Breakfast</option>
            <option value="Regular">Regular</option>
          </select>
        </div>
        <div class="form-group">
          <label>Fee Due</label>
          <input type="number" [(ngModel)]="draft.feeDue" min="0" />
        </div>
      </div>
      <button class="btn btn-primary" (click)="addRecord()">Allocate Room</button>
      <div class="alert alert-success mt-16" *ngIf="message()">{{message()}}</div>
      <div class="alert alert-danger mt-16" *ngIf="error()">{{error()}}</div>
    </div>

    <div class="card">
      <div class="card-title">Resident Ledger</div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Student</th><th>Block</th><th>Room / Bed</th><th>Mess</th><th>Due</th><th>Action</th></tr></thead>
          <tbody>
            <tr *ngFor="let record of records()">
              <td>{{studentName(record.studentId)}}</td>
              <td>{{record.block}}</td>
              <td>{{record.roomNo}} / {{record.bedNo}}</td>
              <td>{{record.messPlan}}</td>
              <td style="width:140px"><input type="number" [ngModel]="draftDueValue(record.id, record.feeDue)" (ngModelChange)="setDue(record.id, $event)" min="0" /></td>
              <td><div class="flex gap-8 flex-wrap"><button class="btn btn-sm btn-secondary" (click)="saveDue(record.id)">Save Due</button><button class="btn btn-sm btn-outline" (click)="remove(record.id)">Remove</button></div></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class HostelManagementComponent {
  draft = { studentId: '', block: '', roomNo: '', bedNo: '', feeDue: 0, messPlan: 'Regular' };
  dueDraft = signal<Record<string, number>>({});
  message = signal('');
  error = signal('');

  constructor(public data: DataService) {}

  students = computed(() => this.data.approvedStudents());
  records = computed(() => this.data.hostelRecords());
  blockCount = computed(() => new Set(this.records().map(item => item.block)).size);
  messPlans = computed(() => new Set(this.records().map(item => item.messPlan)).size);
  dueTotal = computed(() => this.records().reduce((sum, item) => sum + item.feeDue, 0));

  studentName(id: string) {
    const student = this.data.getStudent(id);
    return student ? `${student.name} (${student.rollNo})` : id;
  }

  addRecord() {
    this.message.set('');
    this.error.set('');
    if (!this.draft.studentId || !this.draft.block.trim() || !this.draft.roomNo.trim() || !this.draft.bedNo.trim()) {
      this.error.set('Student, block, room, and bed are required.');
      return;
    }
    this.data.addHostelRecord({
      ...this.draft,
      block: this.draft.block.trim(),
      roomNo: this.draft.roomNo.trim(),
      bedNo: this.draft.bedNo.trim(),
      feeDue: Math.max(Number(this.draft.feeDue) || 0, 0),
    });
    this.message.set('Hostel room allocated successfully.');
    this.draft = { studentId: '', block: '', roomNo: '', bedNo: '', feeDue: 0, messPlan: 'Regular' };
  }

  setDue(id: string, value: number) {
    this.dueDraft.update(state => ({ ...state, [id]: Math.max(Number(value) || 0, 0) }));
  }

  draftDueValue(id: string, fallback: number) {
    const value = this.dueDraft()[id];
    return typeof value === 'number' ? value : fallback;
  }

  saveDue(id: string) {
    this.data.updateHostelRecord(id, { feeDue: this.dueDraft()[id] ?? 0 });
    this.message.set('Hostel due updated.');
  }

  remove(id: string) {
    this.data.removeHostelRecord(id);
    this.message.set('Hostel record removed.');
  }
}
