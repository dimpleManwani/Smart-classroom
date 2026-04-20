import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DataService } from '../shared/services/data.service';

@Component({
  selector: 'app-admin-backup',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-header">
      <div>
        <div class="page-title">Backup & Restore</div>
        <div class="page-subtitle">Export current data or reset the local backend to defaults</div>
      </div>
    </div>

    <div class="card">
      <div class="card-title">Actions</div>
      <div class="flex gap-12">
        <button class="btn btn-primary" (click)="download()">Download Backup</button>
        <button class="btn btn-danger" (click)="reset()">Reset Browser Session</button>
      </div>
      <div class="alert alert-info mt-16" *ngIf="message()">{{message()}}</div>
    </div>
  `
})
export class BackupComponent {
  message = signal('');
  constructor(private data: DataService) {}
  download() {
    const json = this.data.exportSnapshot();
    const blob = new Blob([JSON.stringify(json, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'smart-campus-backup.json';
    a.click();
    URL.revokeObjectURL(url);
    this.message.set('Backup downloaded.');
  }
  reset() {
    localStorage.removeItem('smart-campus:current-user');
    localStorage.removeItem('smart-campus:firebase-auth-session');
    this.message.set('Admin session reset. Other campus data remains protected in Firebase.');
  }
}
