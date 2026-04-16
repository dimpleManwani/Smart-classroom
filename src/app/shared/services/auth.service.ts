// src/app/shared/services/auth.service.ts
import { Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { User } from '../models/models';
import { DataService } from './data.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  currentUser = signal<User | null>(null);
  private storageKey = 'smart-campus:current-user';

  constructor(private data: DataService, private router: Router) {
    if (typeof window !== 'undefined') {
      const raw = localStorage.getItem(this.storageKey);
      if (raw) {
        this.currentUser.set(JSON.parse(raw));
      }
    }
  }

  login(email: string, pass: string, role: string): string | null {
    const account = this.data.getAccount(email, role as any);
    if (!account || account.password !== pass) {
      return `Invalid ${role} credentials`;
    }

    if (role === 'teacher') {
      const teacher = account.linkedTeacherId ? this.data.getTeacher(account.linkedTeacherId) : this.data.teachers().find(item => item.email === account.email);
      if (!teacher || teacher.status !== 'approved') {
        return 'Invalid teacher credentials or account not approved';
      }
      this.setUser({ id: teacher.id, name: teacher.name, email: teacher.email, role: 'teacher', empId: teacher.empId });
      this.router.navigate(['/teacher/dashboard']);
      return null;
    }

    if (role === 'student') {
      const student = account.linkedStudentId ? this.data.getStudent(account.linkedStudentId) : this.data.students().find(item => item.rollNo === account.rollNo);
      if (!student || student.status !== 'approved') {
        return 'Invalid student credentials or account not approved';
      }
      this.setUser({ id: student.id, name: student.name, email: student.rollNo, role: 'student', rollNo: student.rollNo, class: student.class, section: student.section });
      this.router.navigate(['/student/dashboard']);
      return null;
    }

    if (role === 'parent') {
      const child = account.childId ? this.data.getStudent(account.childId) : undefined;
      this.setUser({
        id: account.id,
        name: account.name,
        email: account.email,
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
      id: account.id,
      name: account.name,
      email: account.email,
      role: account.role,
      empId: account.empId,
    });
    this.router.navigate([`/${role}/dashboard`]);
    return null;
  }

  logout() {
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
