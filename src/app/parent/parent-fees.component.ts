import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../shared/services/auth.service';
import { DataService } from '../shared/services/data.service';

@Component({
  selector: 'app-parent-fees',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-header">
      <div>
        <div class="page-title">Child Fee Status</div>
        <div class="page-subtitle">Review dues, receipts, and scholarship adjustments</div>
      </div>
    </div>
    <div class="grid-4 mb-24">
      <div class="stat-card blue"><div class="stat-num">₹{{summary().total}}</div><div class="stat-label">Total</div><div class="stat-icon">💳</div></div>
      <div class="stat-card green"><div class="stat-num">₹{{summary().paid}}</div><div class="stat-label">Paid</div><div class="stat-icon">✅</div></div>
      <div class="stat-card red"><div class="stat-num">₹{{summary().due}}</div><div class="stat-label">Due</div><div class="stat-icon">⏳</div></div>
      <div class="stat-card gold"><div class="stat-num">{{fees().length}}</div><div class="stat-label">Receipts</div><div class="stat-icon">🧾</div></div>
    </div>
    <div class="card mb-24">
      <div class="form-row">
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
          <label>Payment Health</label>
          <input [value]="paymentHealth()" disabled />
        </div>
      </div>
    </div>
    <div class="card">
      <div class="card-title">Fee Ledger</div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Term</th><th>Due Date</th><th>Status</th><th>Receipt</th><th>Payment</th><th>Action</th></tr></thead>
          <tbody>
            <tr *ngFor="let fee of filteredFees()">
              <td>{{fee.term}}</td>
              <td>{{fee.dueDate}}</td>
              <td>{{fee.status}}</td>
              <td>{{fee.receiptNo || 'Pending'}}</td>
              <td>{{fee.paymentStatus || 'pending'}}</td>
              <td><button class="btn btn-sm btn-outline" *ngIf="fee.receiptNo" (click)="downloadReceipt(fee.id)">Download</button></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class ParentFeesComponent {
  statusFilter = 'all';
  constructor(public auth: AuthService, public data: DataService) {}
  childId() { return this.auth.currentUser()?.childId || ''; }
  fees() { return this.data.fees().filter(item => item.studentId === this.childId()); }
  filteredFees() { return this.fees().filter(item => this.statusFilter === 'all' || item.status === this.statusFilter); }
  summary() { return this.data.getFeeSummary(this.childId()); }
  paymentHealth() {
    const total = this.summary().total || 1;
    return `${Math.round((this.summary().paid / total) * 100)}% paid`;
  }
  downloadReceipt(id: string) {
    const fee = this.fees().find(item => item.id === id);
    const student = this.data.getStudent(this.childId());
    if (!fee || !student) return;
    const text = [
      'SMART CAMPUS FEE RECEIPT',
      `Student: ${student.name}`,
      `Roll No: ${student.rollNo}`,
      `Term: ${fee.term}`,
      `Paid Amount: Rs ${fee.paidAmount}`,
      `Due Amount: Rs ${fee.dueAmount}`,
      `Receipt No: ${fee.receiptNo}`,
      `Payment Mode: ${fee.paymentMode}`,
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
