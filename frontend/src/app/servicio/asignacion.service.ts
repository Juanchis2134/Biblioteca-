import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { AuthService } from './auth.service';
import { API } from './persona.service';

export interface Item { id: string; nombre: string; }

@Injectable({ providedIn: 'root' })
export class AsignacionService {
  private http = inject(HttpClient);
  private auth = inject(AuthService);
  private url = `${API}/asignaciones`;
  private get opts() { return { headers: new HttpHeaders({ Authorization: `Bearer ${this.auth.getToken()}` }) }; }

  izquierda(tipo: string) { return this.http.get<Item[]>(`${this.url}/${tipo}/izquierda`, this.opts); }
  derecha(tipo: string) { return this.http.get<Item[]>(`${this.url}/${tipo}/derecha`, this.opts); }
  asignados(tipo: string, izq: string) { return this.http.get<string[]>(`${this.url}/${tipo}/${encodeURIComponent(izq)}`, this.opts); }
  asignar(tipo: string, izq: string, der: string, asignado: boolean) {
    return this.http.put<void>(`${this.url}/${tipo}/${encodeURIComponent(izq)}/${encodeURIComponent(der)}`, { asignado }, this.opts);
  }
}
