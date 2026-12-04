import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { AuthService } from './auth.service';
import { API } from './persona.service';

export interface Ejemplar { codinv: number; disponible: number; estado: number; codt: number; }

@Injectable({ providedIn: 'root' })
export class EjemplarService {
  private http = inject(HttpClient);
  private auth = inject(AuthService);
  private url = `${API}/ejemplares`;
  private get opts() { return { headers: new HttpHeaders({ Authorization: `Bearer ${this.auth.getToken()}` }) }; }

  listar(codt: number) { return this.http.get<Ejemplar[]>(`${this.url}/texto/${codt}`, this.opts); }
  crear(codt: number, codinv: number, cantidad = 1) { return this.http.post<void>(`${this.url}/texto/${codt}`, { codinv, cantidad }, this.opts); }
  modificar(anterior: number, codinv: number) { return this.http.put<void>(`${this.url}/${anterior}`, { codinv }, this.opts); }
  eliminar(codinv: number) { return this.http.delete<void>(`${this.url}/${codinv}`, this.opts); }
  habilitar(codinv: number) { return this.http.put<void>(`${this.url}/${codinv}/habilitar`, {}, this.opts); }
}
