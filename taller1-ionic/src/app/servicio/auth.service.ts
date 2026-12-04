import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

export interface LoginResponse {
  fecha: string; cedula: string; user: string; token: string; username: string;
}

export const API_URL = 'http://10.33.141.238:8080';
@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);

  login(username: string, password: string): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${API_URL}/auth/v1/login`, { username, password });
  }

  guardarSesion(r: LoginResponse) { sessionStorage.setItem('currentUser', JSON.stringify(r)); }
}

export interface Libro { codinv: number; titulo: string; estado: number; }
export interface MiPrestamo { codp: number; fecha: string; fini: string; ffin: string; tipopres: number; libros: Libro[]; }

@Injectable({ providedIn: 'root' })
export class PrestamosService {
  private http = inject(HttpClient);

  misPrestamos(): Observable<MiPrestamo[]> {
    const s = JSON.parse(sessionStorage.getItem('currentUser') ?? '{}');
    return this.http.get<MiPrestamo[]>(`${API_URL}/api/v1/mis-prestamos`, { headers: { Authorization: `Bearer ${s.token}` } });
  }
}
