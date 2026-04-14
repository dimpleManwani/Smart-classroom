import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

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
        <button class="btn btn-danger" (click)="reset()">Reset Backend Data</button>
      </div>
      <div class="alert alert-info mt-16" *ngIf="message()">{{message()}}</div>
    </div>
  `
})
export class BackupComponent {
  message = signal('');
  async download() {
    const res = await fetch('http://127.0.0.1:3000/api/bootstrap');
    const json = await res.json();
    const blob = new Blob([JSON.stringify(json, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'smart-campus-backup.json';
    a.click();
    URL.revokeObjectURL(url);
    this.message.set('Backup downloaded.');
  }
  async reset() {
    await fetch('http://127.0.0.1:3000/api/reset', { method: 'POST' });
    this.message.set('Backend reset to default data. Refresh the app.');
  }
}
