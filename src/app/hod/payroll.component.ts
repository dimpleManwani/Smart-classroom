import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DataService } from '../shared/services/data.service';

@Component({
  selector: 'app-hod-payroll',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-header">
      <div>
        <div class="page-title">Payroll Control</div>
        <div class="page-subtitle">Monitor payslips, deductions, bonuses, and approval flow</div>
      </div>
    </div>
    <div class="grid-4 mb-24">
      <div class="stat-card blue"><div class="stat-num">₹{{summary().base}}</div><div class="stat-label">Base Payroll</div><div class="stat-icon">💰</div></div>
      <div class="stat-card gold"><div class="stat-num">₹{{summary().bonus}}</div><div class="stat-label">Bonuses</div><div class="stat-icon">✨</div></div>
      <div class="stat-card red"><div class="stat-num">₹{{summary().deductions}}</div><div class="stat-label">Deductions</div><div class="stat-icon">➖</div></div>
      <div class="stat-card green"><div class="stat-num">{{summary().pending}}</div><div class="stat-label">Pending Approvals</div><div class="stat-icon">⏳</div></div>
    </div>
    <div class="card">
      <div class="table-wrap">
        <table>
          <thead><tr><th>Teacher</th><th>Month</th><th>Net Salary</th><th>Payslip</th><th>Status</th></tr></thead>
          <tbody>
            <tr *ngFor="let payroll of data.payroll()">
              <td>{{data.getTeacher(payroll.teacherId)?.name}}</td>
              <td>{{payroll.month}}</td>
              <td>₹{{payroll.netSalary}}</td>
              <td>{{payroll.payslipNo}}</td>
              <td>{{payroll.status}}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class PayrollComponent {
  constructor(public data: DataService) {}
  summary() { return this.data.getPayrollSummary(); }
}
