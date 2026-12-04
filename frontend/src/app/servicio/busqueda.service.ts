import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API } from './persona.service';
import { Texto } from './texto.service';
import { Item } from './asignacion.service';

export interface FiltrosBusqueda { areas: Item[]; editoriales: Item[]; tipos: Item[]; }

/** Servicio público (sin token): B-20 es la presentación del sitio. */
@Injectable({ providedIn: 'root' })
export class BusquedaService {
  private http = inject(HttpClient);

  filtros() { return this.http.get<FiltrosBusqueda>(`${API}/busqueda/filtros`); }
  buscar(f: { titulo: string; autor: string; coda: string; code: string; codtipo: string }) {
    let p = new HttpParams();
    (Object.keys(f) as (keyof typeof f)[]).forEach(k => { if (f[k]) p = p.set(k, f[k]); });
    return this.http.get<Texto[]>(`${API}/busqueda`, { params: p });
  }
  urlDocumento(codt: number) { return `${API}/documentos/${codt}`; }
}
