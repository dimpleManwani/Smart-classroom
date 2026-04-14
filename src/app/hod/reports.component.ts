import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AcademicAnalyticsService } from '../shared/services/academic-analytics.service';
import { DataService } from '../shared/services/data.service';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-header">
      <div>
        <div class="page-title">Department Reports</div>
        <div class="page-subtitle">Live KPI snapshot with export action</div>
      </div>
      <button class="btn btn-primary" (click)="export()">Export Summary</button>
    </div>

    <div class="grid-4 mb-24">
      <div class="stat-card blue"><div class="stat-num">{{kpis().totalStudents}}</div><div class="stat-label">Students</div><div class="stat-icon">👨‍🎓</div></div>
      <div class="stat-card green"><div class="stat-num">{{kpis().totalTeachers}}</div><div class="stat-label">Teachers</div><div class="stat-icon">👨‍🏫</div></div>
      <div class="stat-card gold"><div class="stat-num">{{kpis().roomUsage}}%</div><div class="stat-label">Room Usage</div><div class="stat-icon">🏛️</div></div>
      <div class="stat-card red"><div class="stat-num">{{kpis().pendingApprovals}}</div><div class="stat-label">Pending</div><div class="stat-icon">⏳</div></div>
    </div>

    <div class="card">
      <div class="card-title">Department Alerts</div>
      <div class="feature-list">
        <div class="feature-row" *ngFor="let item of analytics.getDepartmentAlerts()">
          <div>
            <div class="feature-title">{{item.title}}</div>
            <div class="feature-meta">{{item.body}}</div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .feature-list { display:grid; gap:12px; }
    .feature-row { padding:12px; border:1px solid var(--border); border-radius:16px; background:rgba(255,255,255,.03); }
    .feature-title { font-size:13px; font-weight:600; color:var(--text); }
    .feature-meta { margin-top:4px; font-size:12px; color:var(--text2); }
  `]
})
export class ReportsComponent {
  constructor(public analytics: AcademicAnalyticsService, public data: DataService) {}
  kpis() { return this.analytics.getHodKpis(); }
  export() {
    const payload = {
      exportedAt: new Date().toISOString(),
      kpis: this.kpis(),
      alerts: this.analytics.getDepartmentAlerts(),
      atRisk: this.analytics.getAtRiskStudents(),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'department-report.json';
    a.click();
    URL.revokeObjectURL(url);
  }
}
