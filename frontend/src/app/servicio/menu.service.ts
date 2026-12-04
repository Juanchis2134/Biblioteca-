import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { AuthService } from './auth.service';
import { API } from './persona.service';

export interface Rol { codr: number; nombre: string; }
export interface Proceso { codp: number; nombre: string; enlace: string; }
export interface Menu { codm: number; nombre: string; procesos: Proceso[]; }

@Injectable({ providedIn: 'root' })
export class MenuService {
  private http = inject(HttpClient);
  private auth = inject(AuthService);
  private get opts() {
    return { headers: new HttpHeaders({ Authorization: `Bearer ${this.auth.getToken()}` }) };
  }
  roles() { return this.http.get<Rol[]>(`${API}/menu/roles`, this.opts); }
  menus(codr: number) { return this.http.get<Menu[]>(`${API}/menu/roles/${codr}`, this.opts); }
}