// src/app/shared/services/auth.service.ts
import { Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { User } from '../models/models';
import { DataService } from './data.service';
import { FirebaseAuthService } from './firebase-auth.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  currentUser = signal<User | null>(null);
  private storageKey = 'smart-campus:current-user';

  constructor(
    private data: DataService,
    private router: Router,
    private firebaseAuth: FirebaseAuthService,
  ) {
    if (typeof window !== 'undefined') {
      const raw = localStorage.getItem(this.storageKey);
      if (raw) {
        this.currentUser.set(JSON.parse(raw));
      }
    }
  }

  async login(email: string, pass: string, role: string): Promise<string | null> {
    let account = this.data.getAccount(email, role as any);

    if (this.firebaseAuth.isEnabled()) {
      const session = await this.firebaseAuth.signIn(this.firebaseAuth.authEmail(email, role), pass);
      if (!session) {
        return `Invalid ${role} credentials`;
      }
      await this.data.refreshRemoteState();
      account = this.data.getAccount(email, role as any);
      if (!account) {
        return `${role.toUpperCase()} access is not approved yet`;
      }
    } else {
      if (!account || account.password !== pass) {
        return `Invalid ${role} credentials`;
      }
    }

    if (!account) {
      return `Invalid ${role} credentials`;
    }
    const activeAccount = account;

    if (role === 'teacher') {
      const teacher = activeAccount.linkedTeacherId ? this.data.getTeacher(activeAccount.linkedTeacherId) : this.data.teachers().find(item => item.email === activeAccount.email);
      if (!teacher || teacher.status !== 'approved') {
        return 'Invalid teacher credentials or account not approved';
      }
      this.setUser({ id: teacher.id, name: teacher.name, email: teacher.email, role: 'teacher', empId: teacher.empId });
      this.router.navigate(['/teacher/dashboard']);
      return null;
    }

    if (role === 'student') {
      const student = activeAccount.linkedStudentId ? this.data.getStudent(activeAccount.linkedStudentId) : this.data.students().find(item => item.rollNo === activeAccount.rollNo);
      if (!student || student.status !== 'approved') {
        return 'Invalid student credentials or account not approved';
      }
      this.setUser({ id: student.id, name: student.name, email: student.rollNo, role: 'student', rollNo: student.rollNo, class: student.class, section: student.section });
      this.router.navigate(['/student/dashboard']);
      return null;
    }

    if (role === 'parent') {
      const child = activeAccount.childId ? this.data.getStudent(activeAccount.childId) : undefined;
      this.setUser({
        id: activeAccount.id,
        name: activeAccount.name,
        email: activeAccount.email,
        role: 'parent',
        childId: child?.id,
        rollNo: child?.rollNo,
        class: child?.class,
        section: child?.section,
      });
      this.router.navigate(['/parent/dashboard']);
      return null;
    }

    this.setUser({
      id: activeAccount.id,
      name: activeAccount.name,
      email: activeAccount.email,
      role: activeAccount.role,
      empId: activeAccount.empId,
    });
    this.router.navigate([`/${role}/dashboard`]);
    return null;
  }

  logout() {
    this.firebaseAuth.clearSession();
    this.setUser(null);
    this.router.navigate(['/login']);
  }

  isLoggedIn()  { return !!this.currentUser(); }
  isHOD()       { return this.currentUser()?.role === 'hod'; }
  isTeacher()   { return this.currentUser()?.role === 'teacher'; }
  isStudent()   { return this.currentUser()?.role === 'student'; }
  isAdmin()     { return this.currentUser()?.role === 'admin'; }
  isParent()    { return this.currentUser()?.role === 'parent'; }

  private setUser(user: User | null) {
    this.currentUser.set(user);
    if (typeof window !== 'undefined') {
      if (user) {
        localStorage.setItem(this.storageKey, JSON.stringify(user));
      } else {
        localStorage.removeItem(this.storageKey);
      }
    }
  }
}
