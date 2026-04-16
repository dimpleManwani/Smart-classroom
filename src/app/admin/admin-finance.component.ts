import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DataService } from '../shared/services/data.service';

@Component({
  selector: 'app-admin-finance',
  standalone: true,
  imports: [CommonModule, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page-header">
      <div>
        <div class="page-title">Finance & Fee Control</div>
        <div class="page-subtitle">Manage collections, scholarships, reminders, and live due status</div>
      </div>
    </div>

    <div class="grid-4 mb-24">
      <div class="stat-card blue"><div class="stat-num">₹{{summary().total}}</div><div class="stat-label">Total Fee Booked</div><div class="stat-icon">💳</div></div>
      <div class="stat-card green"><div class="stat-num">₹{{summary().paid}}</div><div class="stat-label">Collected</div><div class="stat-icon">✅</div></div>
      <div class="stat-card red"><div class="stat-num">₹{{summary().due}}</div><div class="stat-label">Outstanding</div><div class="stat-icon">⏳</div></div>
      <div class="stat-card gold"><div class="stat-num">₹{{summary().scholarship}}</div><div class="stat-label">Scholarships</div><div class="stat-icon">🎓</div></div>
    </div>

    <div class="card mb-24">
      <div class="form-row mb-16">
        <div class="form-group">
          <label>Search</label>
          <input [(ngModel)]="search" placeholder="Search student or term" />
        </div>
        <div class="form-group">
          <label>Status</label>
          <select [(ngModel)]="statusFilter">
            <option value="all">All</option>
            <option value="paid">Paid</option>
            <option value="partial">Partial</option>
            <option value="due">Due</option>
          </select>
        </div>
      </div>
      <div class="card-title">Fee Ledger Control</div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Student</th><th>Term</th><th>Status</th><th>Due</th><th>Scholarship</th><th>Action</th></tr></thead>
          <tbody>
            <tr *ngFor="let fee of filteredFees()">
              <td>{{data.getStudent(fee.studentId)?.name}}</td>
              <td>{{fee.term}}</td>
              <td>{{fee.status}}</td>
              <td>₹{{fee.dueAmount}}</td>
              <td style="width:150px"><input type="number" [ngModel]="draftScholarship()[fee.id] || fee.scholarshipAmount || 0" (ngModelChange)="setScholarship(fee.id, $event)" /></td>
              <td>
                <div class="flex gap-8 flex-wrap">
                  <button class="btn btn-sm btn-secondary" (click)="applyScholarship(fee.id)">Save Scholarship</button>
                  <button class="btn btn-sm btn-primary" *ngIf="fee.dueAmount > 0" (click)="sendReminder(fee.studentId, fee.term, fee.dueAmount)">Send Reminder</button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="finance-mobile-list">
        <div class="finance-mobile-card" *ngFor="let fee of filteredFees()">
          <div class="finance-mobile-head">
            <div>
              <div class="finance-mobile-name">{{data.getStudent(fee.studentId)?.name}}</div>
              <div class="finance-mobile-meta">{{fee.term}} · {{fee.status}}</div>
            </div>
            <div class="finance-mobile-due">₹{{fee.dueAmount}}</div>
          </div>
          <div class="form-group">
            <label>Scholarship</label>
            <input type="number" [ngModel]="draftScholarship()[fee.id] || fee.scholarshipAmount || 0" (ngModelChange)="setScholarship(fee.id, $event)" />
          </div>
          <div class="flex gap-8 flex-wrap">
            <button class="btn btn-sm btn-secondary" (click)="applyScholarship(fee.id)">Save Scholarship</button>
            <button class="btn btn-sm btn-primary" *ngIf="fee.dueAmount > 0" (click)="sendReminder(fee.studentId, fee.term, fee.dueAmount)">Send Reminder</button>
          </div>
        </div>
      </div>
      <div class="alert alert-success mt-16" *ngIf="message()">{{message()}}</div>
    </div>

    <div class="card">
      <div class="card-title">Collection Snapshot</div>
      <div class="feature-list">
        <div class="feature-row"><span>Students fully paid</span><b>{{summary().paidCount}}</b></div>
        <div class="feature-row"><span>Students with outstanding dues</span><b>{{summary().dueCount}}</b></div>
        <div class="feature-row"><span>Recent finance notifications</span><b>{{financeNotifications()}}</b></div>
      </div>
    </div>
  `,
  styles: [`
    .feature-list { display:grid; gap:10px; }
    .feature-row { display:flex; justify-content:space-between; padding:12px 0; border-bottom:1px solid var(--border); color:var(--text); }
    .feature-row:last-child { border-bottom:none; }
    .finance-mobile-list { display:none; }
    .finance-mobile-card {
      border:1px solid var(--border);
      border-radius:18px;
      padding:14px;
      background:rgba(255,255,255,.03);
      margin-top:12px;
    }
    .finance-mobile-head {
      display:flex;
      justify-content:space-between;
      gap:12px;
      align-items:flex-start;
      margin-bottom:14px;
    }
    .finance-mobile-name { font-size:14px; font-weight:700; color:var(--text); }
    .finance-mobile-meta { font-size:12px; color:var(--text2); margin-top:4px; }
    .finance-mobile-due { font-size:16px; font-weight:700; color:var(--warning); }
    @media (max-width: 720px) {
      .table-wrap { display:none; }
      .finance-mobile-list { display:block; }
      .feature-row { flex-direction:column; align-items:flex-start; gap:4px; }
    }
  `]
})
export class AdminFinanceComponent {
  draftScholarship = signal<Record<string, number>>({});
  message = signal('');
  statusFilter = 'all';
  search = '';

  constructor(public data: DataService) {}

  summary = computed(() => this.data.getFeeCollectionSummary());
  financeNotifications = computed(() => this.data.notifications().filter(item => item.fromName === 'Finance Office').length);
  filteredFees() {
    const q = this.search.trim().toLowerCase();
    return this.data.fees().filter(fee => {
      const student = this.data.getStudent(fee.studentId);
      const matchesSearch = !q || !!student?.name.toLowerCase().includes(q) || !!student?.rollNo.toLowerCase().includes(q) || fee.term.toLowerCase().includes(q);
      const matchesStatus = this.statusFilter === 'all' || fee.status === this.statusFilter;
      return matchesSearch && matchesStatus;
    });
  }

  setScholarship(id: string, value: number) {
    this.draftScholarship.update(state => ({ ...state, [id]: Number(value) || 0 }));
  }

  applyScholarship(id: string) {
    const amount = this.draftScholarship()[id] ?? 0;
    this.data.updateFeeScholarship(id, amount);
    this.message.set('Scholarship updated successfully.');
  }

  sendReminder(studentId: string, term: string, amount: number) {
    this.data.sendFeeReminder(studentId, term, amount);
    this.message.set('Fee reminder sent to the student/parent inbox.');
  }
}
