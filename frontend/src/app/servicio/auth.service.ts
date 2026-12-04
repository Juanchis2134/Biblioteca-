import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

export interface LoginResponse {
  fecha: string;
  cedula: string;
  user: string;
  token: string;
  username: string;
  telefonos?: number;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly urlApi = 'http://localhost:8080';

  login(xlogin: string, xpass: string): Observable<LoginResponse> {
    const body = { username: xlogin, password: xpass };
    const httpOptions = {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
        Accept: 'application/json',
      }),
    };
    return this.http.post<LoginResponse>(this.urlApi + '/auth/v1/login', body, httpOptions);
  }

  setCurrentSession(sessionName: string, data: any): void {
    sessionStorage.setItem(sessionName, JSON.stringify(data));
  }

  getCurrentSession<T = any>(sessionName: string): T | null {
    const data = sessionStorage.getItem(sessionName);
    return data ? (JSON.parse(data) as T) : null;
  }

  getToken(): string {
    const session = this.getCurrentSession<LoginResponse>('currentUser');
    return session?.token ?? '';
  }

  getHeadersAutenticados(): HttpHeaders {
    return new HttpHeaders({
      'Content-Type': 'application/json',
      Authorization: 'Bearer ' + this.getToken(),
    });
  }

  logout(): void {
    sessionStorage.removeItem('currentUser');
  }

  estaAutenticado(): boolean {
    return !!this.getToken();
  }
}