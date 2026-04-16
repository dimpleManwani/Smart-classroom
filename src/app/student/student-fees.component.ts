import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../shared/services/auth.service';
import { DataService } from '../shared/services/data.service';

@Component({
  selector: 'app-student-fees',
  standalone: true,
  imports: [CommonModule, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page-header">
      <div>
        <div class="page-title">Fee Portal</div>
        <div class="page-subtitle">View fee records, receipts, scholarships, and payment reminders</div>
      </div>
    </div>

    <div class="grid-4 mb-24">
      <div class="stat-card blue"><div class="stat-num">₹{{summary().total}}</div><div class="stat-label">Total Fee</div><div class="stat-icon">🏫</div></div>
      <div class="stat-card green"><div class="stat-num">₹{{summary().paid}}</div><div class="stat-label">Paid</div><div class="stat-icon">✅</div></div>
      <div class="stat-card red"><div class="stat-num">₹{{summary().due}}</div><div class="stat-label">Due</div><div class="stat-icon">⏰</div></div>
      <div class="stat-card gold"><div class="stat-num">₹{{scholarship()}}</div><div class="stat-label">Scholarship</div><div class="stat-icon">🎓</div></div>
    </div>

    <div class="card mb-24" *ngIf="summary().due > 0">
      <div class="alert alert-warning">Fee reminder: your pending due is ₹{{summary().due}}. Please complete payment before the due date.</div>
    </div>

    <div class="card mb-24" *ngIf="payableFee() as fee">
      <div class="card-title">Make Payment</div>
      <div class="form-row">
        <div class="form-group">
          <label>Fee Term</label>
          <input [value]="fee.term" disabled />
        </div>
        <div class="form-group">
          <label>Amount to Pay</label>
          <input type="number" [(ngModel)]="paymentAmount" [max]="fee.dueAmount" min="1" />
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>Payment Mode</label>
          <select [(ngModel)]="paymentMode">
            <option value="online">Online</option>
            <option value="bank">Bank</option>
            <option value="cash">Cash</option>
          </select>
        </div>
        <div class="form-group">
          <label>Current Due</label>
          <input [value]="'₹' + fee.dueAmount" disabled />
        </div>
      </div>
      <div class="alert alert-success" *ngIf="paymentMessage()">{{paymentMessage()}}</div>
      <button class="btn btn-primary" (click)="payNow(fee.id)">Pay Now & Generate Receipt</button>
    </div>

	    <div class="card">
	      <div class="card-title">Payment Records</div>
	      <div class="form-row mb-16">
	        <div class="form-group">
	          <label>Status Filter</label>
	          <select [(ngModel)]="statusFilter">
	            <option value="all">All</option>
	            <option value="paid">Paid</option>
	            <option value="partial">Partial</option>
	            <option value="due">Due</option>
	          </select>
	        </div>
	        <div class="form-group">
	          <label>Payment Completion</label>
	          <input [value]="completionLabel()" disabled />
	        </div>
	      </div>
	      <div class="table-wrap">
	        <table>
	          <thead><tr><th>Term</th><th>Total</th><th>Paid</th><th>Due</th><th>Mode</th><th>Status</th><th>Receipt</th><th>Scholarship</th><th>Action</th></tr></thead>
	          <tbody>
	            <tr *ngFor="let fee of filteredFees()">
              <td>{{fee.term}}</td>
              <td>₹{{fee.totalAmount}}</td>
              <td>₹{{fee.paidAmount}}</td>
              <td>₹{{fee.dueAmount}}</td>
              <td>{{fee.paymentMode || 'online'}}</td>
              <td>{{fee.paymentStatus || fee.status}}</td>
              <td>{{fee.receiptNo || 'Pending'}}</td>
              <td>₹{{fee.scholarshipAmount || 0}}</td>
              <td><button class="btn btn-sm btn-outline" *ngIf="fee.receiptNo" (click)="downloadReceipt(fee.id)">Download</button></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class StudentFeesComponent {
  paymentAmount = 1000;
  paymentMode: 'online' | 'cash' | 'bank' = 'online';
  paymentMessage = signal('');
  statusFilter = 'all';

  constructor(public auth: AuthService, public data: DataService) {}

  fees = computed(() => this.data.fees().filter(item => item.studentId === this.auth.currentUser()?.id));
  filteredFees() { return this.fees().filter(item => this.statusFilter === 'all' || item.status === this.statusFilter); }
  summary = computed(() => this.data.getFeeSummary(this.auth.currentUser()?.id || ''));
  scholarship = computed(() => this.fees().reduce((sum, item) => sum + (item.scholarshipAmount || 0), 0));
  payableFee = computed(() => this.fees().find(item => item.dueAmount > 0) || null);
  completionLabel() {
    const total = this.summary().total || 1;
    return `${Math.round((this.summary().paid / total) * 100)}% completed`;
  }

  payNow(id: string) {
    const fee = this.fees().find(item => item.id === id);
    if (!fee) {
      return;
    }

    const amount = Math.min(Math.max(this.paymentAmount, 1), fee.dueAmount);
    this.data.makeFeePayment(id, amount, this.paymentMode);
    const updated = this.fees().find(item => item.id === id);
    this.paymentMessage.set(`Payment recorded successfully. Receipt ${updated?.receiptNo || ''} generated.`);
    this.paymentAmount = updated?.dueAmount || 1000;
  }

  downloadReceipt(id: string) {
    const fee = this.fees().find(item => item.id === id);
    const student = this.data.getStudent(this.auth.currentUser()?.id || '');
    if (!fee || !student) return;
    const text = [
      'SMART CAMPUS FEE RECEIPT',
      `Student: ${student.name}`,
      `Roll No: ${student.rollNo}`,
      `Term: ${fee.term}`,
      `Paid Amount: Rs ${fee.paidAmount}`,
      `Scholarship: Rs ${fee.scholarshipAmount || 0}`,
      `Receipt No: ${fee.receiptNo}`,
      `Payment Mode: ${fee.paymentMode}`,
      `Status: ${fee.paymentStatus || fee.status}`,
    ].join('\n');
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${student.rollNo}-${fee.term.replace(/\s+/g, '-')}-receipt.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }
}
