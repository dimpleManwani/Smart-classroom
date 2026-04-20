import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DataService, today } from '../shared/services/data.service';

@Component({
  selector: 'app-library-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page-header">
      <div>
        <div class="page-title">Library Management</div>
        <div class="page-subtitle">Manage catalog, issue books to students, and close returns with fine tracking.</div>
      </div>
    </div>

    <div class="grid-4 mb-24">
      <div class="stat-card blue"><div class="stat-num">{{books().length}}</div><div class="stat-label">Catalog Titles</div><div class="stat-icon">📚</div></div>
      <div class="stat-card green"><div class="stat-num">{{activeIssues().length}}</div><div class="stat-label">Issued</div><div class="stat-icon">📘</div></div>
      <div class="stat-card gold"><div class="stat-num">{{availableCopies()}}</div><div class="stat-label">Available Copies</div><div class="stat-icon">✅</div></div>
      <div class="stat-card red"><div class="stat-num">₹{{fineTotal()}}</div><div class="stat-label">Fine Collected</div><div class="stat-icon">💰</div></div>
    </div>

    <div class="grid-2 mb-24">
      <div class="card">
        <div class="card-title">Add Book</div>
        <div class="form-row">
          <div class="form-group">
            <label>Title</label>
            <input [(ngModel)]="bookDraft.title" placeholder="Computer Networks" />
          </div>
          <div class="form-group">
            <label>Author</label>
            <input [(ngModel)]="bookDraft.author" placeholder="Andrew Tanenbaum" />
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>Category</label>
            <input [(ngModel)]="bookDraft.category" placeholder="Technology" />
          </div>
          <div class="form-group">
            <label>Total Copies</label>
            <input type="number" [(ngModel)]="bookDraft.totalCopies" min="1" />
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>Fine Per Day</label>
            <input type="number" [(ngModel)]="bookDraft.finePerDay" min="0" />
          </div>
        </div>
        <button class="btn btn-primary" (click)="addBook()">Add Book</button>
      </div>

      <div class="card">
        <div class="card-title">Issue Book</div>
        <div class="form-row">
          <div class="form-group">
            <label>Book</label>
            <select [(ngModel)]="issueDraft.bookId">
              <option value="">Select book</option>
              <option *ngFor="let book of issuableBooks()" [value]="book.id">{{book.title}} · {{book.availableCopies}} left</option>
            </select>
          </div>
          <div class="form-group">
            <label>Student</label>
            <select [(ngModel)]="issueDraft.userId">
              <option value="">Select student</option>
              <option *ngFor="let student of students()" [value]="student.id">{{student.name}} · {{student.rollNo}}</option>
            </select>
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>Due Date</label>
            <input type="date" [(ngModel)]="issueDraft.dueOn" />
          </div>
        </div>
        <button class="btn btn-primary" (click)="issueBook()">Issue Book</button>
      </div>
    </div>

    <div class="alert alert-success mb-16" *ngIf="message()">{{message()}}</div>
    <div class="alert alert-danger mb-16" *ngIf="error()">{{error()}}</div>

    <div class="card mb-24">
      <div class="card-title">Issue Desk</div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Book</th><th>Student</th><th>Issued On</th><th>Due On</th><th>Fine</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>
            <tr *ngFor="let issue of issues()">
              <td>{{bookTitle(issue.bookId)}}</td>
              <td>{{studentName(issue.userId)}}</td>
              <td>{{issue.issuedOn}}</td>
              <td>{{issue.dueOn}}</td>
              <td style="width:120px"><input type="number" [ngModel]="draftFineValue(issue.id, issue.fineAmount)" (ngModelChange)="setFine(issue.id, $event)" min="0" /></td>
              <td>{{issue.returnedOn ? 'Returned' : 'Active'}}</td>
              <td>
                <div class="flex gap-8 flex-wrap">
                  <button class="btn btn-sm btn-secondary" (click)="saveFine(issue.id)">Save Fine</button>
                  <button class="btn btn-sm btn-primary" *ngIf="!issue.returnedOn" (click)="returnBook(issue.id)">Mark Returned</button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `,
})
export class LibraryManagementComponent {
  bookDraft = { title: '', author: '', category: '', totalCopies: 1, finePerDay: 5 };
  issueDraft = { bookId: '', userId: '', dueOn: today() };
  fineDraft = signal<Record<string, number>>({});
  message = signal('');
  error = signal('');

  constructor(public data: DataService) {}

  books = computed(() => this.data.libraryBooks());
  issues = computed(() => this.data.libraryIssues());
  activeIssues = computed(() => this.issues().filter(item => !item.returnedOn));
  students = computed(() => this.data.approvedStudents());
  issuableBooks = computed(() => this.books().filter(item => item.availableCopies > 0));
  availableCopies = computed(() => this.books().reduce((sum, item) => sum + item.availableCopies, 0));
  fineTotal = computed(() => this.issues().reduce((sum, item) => sum + item.fineAmount, 0));

  addBook() {
    this.message.set('');
    this.error.set('');
    if (!this.bookDraft.title.trim() || !this.bookDraft.author.trim() || !this.bookDraft.category.trim()) {
      this.error.set('Title, author, and category are required.');
      return;
    }
    const totalCopies = Math.max(Number(this.bookDraft.totalCopies) || 1, 1);
    this.data.addLibraryBook({
      title: this.bookDraft.title.trim(),
      author: this.bookDraft.author.trim(),
      category: this.bookDraft.category.trim(),
      totalCopies,
      availableCopies: totalCopies,
      finePerDay: Math.max(Number(this.bookDraft.finePerDay) || 0, 0),
    });
    this.bookDraft = { title: '', author: '', category: '', totalCopies: 1, finePerDay: 5 };
    this.message.set('Book added to the catalog.');
  }

  issueBook() {
    this.message.set('');
    this.error.set('');
    if (!this.issueDraft.bookId || !this.issueDraft.userId || !this.issueDraft.dueOn) {
      this.error.set('Book, student, and due date are required.');
      return;
    }
    const result = this.data.issueLibraryBook(this.issueDraft.bookId, this.issueDraft.userId, this.issueDraft.dueOn);
    if (!result.ok) {
      this.error.set(result.message);
      return;
    }
    this.issueDraft = { bookId: '', userId: '', dueOn: today() };
    this.message.set(result.message);
  }

  returnBook(issueId: string) {
    const result = this.data.returnLibraryBook(issueId);
    if (!result.ok) {
      this.error.set(result.message);
      return;
    }
    this.error.set('');
    this.message.set(result.message);
  }

  setFine(issueId: string, amount: number) {
    this.fineDraft.update(state => ({ ...state, [issueId]: Math.max(Number(amount) || 0, 0) }));
  }

  draftFineValue(issueId: string, fallback: number) {
    const value = this.fineDraft()[issueId];
    return typeof value === 'number' ? value : fallback;
  }

  saveFine(issueId: string) {
    this.data.updateLibraryFine(issueId, this.fineDraft()[issueId] ?? 0);
    this.message.set('Fine updated.');
    this.error.set('');
  }

  bookTitle(bookId: string) {
    return this.books().find(item => item.id === bookId)?.title ?? bookId;
  }

  studentName(studentId: string) {
    const student = this.data.getStudent(studentId);
    return student ? `${student.name} (${student.rollNo})` : studentId;
  }
}
