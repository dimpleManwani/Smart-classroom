import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DataService } from '../shared/services/data.service';
import { PortalSettings } from '../shared/models/models';

@Component({
  selector: 'app-admin-settings',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-header">
      <div>
        <div class="page-title">System Settings</div>
        <div class="page-subtitle">Control environment options that persist in the browser</div>
      </div>
    </div>

    <div class="card">
      <div class="card-title">Settings</div>
      <div class="setting-row" *ngFor="let item of settings">
        <div>
          <div class="setting-title">{{item.label}}</div>
          <div class="setting-meta">{{item.desc}}</div>
        </div>
        <button class="toggle" [class.on]="data.portalSettings()[item.key]" (click)="toggle(item.key)"></button>
      </div>
    </div>
  `,
  styles: [`
    .setting-row { display:flex; justify-content:space-between; gap:16px; padding:14px 0; border-bottom:1px solid var(--border); }
    .setting-row:last-child { border-bottom:none; }
    .setting-title { font-size:13px; font-weight:600; color:var(--text); }
    .setting-meta { margin-top:4px; font-size:12px; color:var(--text2); }
  `]
})
export class SettingsComponent {
  settings: Array<{ key: keyof PortalSettings; label: string; desc: string }> = [
    { key: 'notifications', label: 'Enable Notifications', desc: 'Allow in-app communication and alerts.' },
    { key: 'feeAlerts', label: 'Fee Reminders', desc: 'Send reminders for pending fee dues.' },
    { key: 'autoBackup', label: 'Auto Backup', desc: 'Create periodic local backup snapshots.' },
    { key: 'maintenanceMode', label: 'Maintenance Mode', desc: 'Temporarily restrict new user actions.' },
  ];
  constructor(public data: DataService) {}
  toggle(key: keyof PortalSettings) {
    const current = this.data.portalSettings()[key];
    this.data.updatePortalSetting(key, !current);
  }
}
