import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { AuthService } from './auth.service';
import { API } from './persona.service';

export interface Prestamo { codp: number; fecha: string; fini: string; ffin: string; tipopres: number; estado: number; ci: string; estudiante: string; }
export interface PrestamoDetalle { codinv: number; titulo: string; estado: number; }
export interface Estudiante { ci: number; nombre: string; }
export interface PrestamoRequest { fecha: string; fini: string; ffin: string; tipopres: number; ci: number; ejemplares: number[]; }

@Injectable({ providedIn: 'root' })
export class PrestamoService {
  private http = inject(HttpClient);
  private auth = inject(AuthService);
  private url = `${API}/prestamos`;
  private get opts() { return { headers: new HttpHeaders({ Authorization: `Bearer ${this.auth.getToken()}` }) }; }

  listar() { return this.http.get<Prestamo[]>(this.url, this.opts); }
  detalle(codp: number) { return this.http.get<PrestamoDetalle[]>(`${this.url}/${codp}/detalle`, this.opts); }
  libres() { return this.http.get<PrestamoDetalle[]>(`${this.url}/ejemplares-libres`, this.opts); }
  estudiantes() { return this.http.get<Estudiante[]>(`${this.url}/estudiantes`, this.opts); }
  crear(d: PrestamoRequest) { return this.http.post<void>(this.url, d, this.opts); }
  eliminar(codp: number) { return this.http.delete<void>(`${this.url}/${codp}`, this.opts); }
}
