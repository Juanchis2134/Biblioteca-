import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { AuthService } from './auth.service';
import { API } from './persona.service';

export interface DevolPrestamo { codp: number; fecha: string; fini: string; ffin: string; tipopres: number; estado: number; estudiante: string; pendientes: number; inventarios: number[]; }
export interface Devolucion { codd: number; fecha: string; estado: number; codp: number; estudiante: string; }

@Injectable({ providedIn: 'root' })
export class DevolucionService {
  private http = inject(HttpClient);
  private auth = inject(AuthService);
  private url = `${API}/devoluciones`;
  private get opts() { return { headers: new HttpHeaders({ Authorization: `Bearer ${this.auth.getToken()}` }) }; }

  prestamos() { return this.http.get<DevolPrestamo[]>(`${this.url}/prestamos`, this.opts); }
  devolver(codp: number, ejemplares: number[]) { return this.http.post<void>(`${this.url}/prestamos/${codp}`, { ejemplares }, this.opts); }
  devoluciones() { return this.http.get<Devolucion[]>(this.url, this.opts); }
  detalle(codd: number) { return this.http.get<string[]>(`${this.url}/${codd}/detalle`, this.opts); }
  anular(codd: number) { return this.http.delete<void>(`${this.url}/${codd}`, this.opts); }
}
