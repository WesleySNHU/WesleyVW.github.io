import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly KEY = 'isAdmin';

  private readonly ADMIN_NAME = 'John Smith';
  private readonly ADMIN_EMAIL = 'jsmith9867@example.com';
  private readonly ADMIN_PASSWORD = 'SomeSpecialMagicString!';

  login(name: string, email: string, password: string): boolean {
    const ok =
      name === this.ADMIN_NAME &&
      email === this.ADMIN_EMAIL &&
      password === this.ADMIN_PASSWORD;

    if (ok) localStorage.setItem(this.KEY, 'true');
    return ok;
  }

  logout(): void {
    localStorage.removeItem(this.KEY);
  }

  isLoggedIn(): boolean {
    return localStorage.getItem(this.KEY) === 'true';
  }
}
