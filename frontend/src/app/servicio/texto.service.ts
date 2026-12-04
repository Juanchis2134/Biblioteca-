import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { AuthService } from './auth.service';
import { API } from './persona.service';

export interface AutorRef { coda: number; nombre: string; }
export interface Texto {
  codt: number; titulo: string; resumen?: string | null; isbn?: string | null;
  edicion?: number | null; fechapub?: string | null;
  coda: number; area: string; code: number; editorial: string;
  codtipo?: number | null; tipo?: string | null; sw?: number | null; docum?: string | null;
  estado: number; autores: AutorRef[];
}
export interface TextoRequest {
  titulo: string; resumen: string; isbn: string; edicion: number | null; fechapub: string | null;
  coda: number; code: number; codtipo: number; autores: number[];
}

@Injectable({ providedIn: 'root' })
export class TextoService {
  private http = inject(HttpClient);
  private auth = inject(AuthService);
  private url = `${API}/textos`;

  private get opts() {
    return { headers: new HttpHeaders({ Authorization: `Bearer ${this.auth.getToken()}` }) };
  }
  private form(datos: TextoRequest, archivo: File | null) {
    const fd = new FormData();
    fd.append('datos', new Blob([JSON.stringify(datos)], { type: 'application/json' }));
    if (archivo) fd.append('archivo', archivo);
    return fd;
  }

  listar() { return this.http.get<Texto[]>(this.url, this.opts); }
  crear(d: TextoRequest, archivo: File | null) { return this.http.post<Texto>(this.url, this.form(d, archivo), this.opts); }
  modificar(codt: number, d: TextoRequest, archivo: File | null) { return this.http.put<Texto>(`${this.url}/${codt}`, this.form(d, archivo), this.opts); }
  eliminar(codt: number) { return this.http.delete<void>(`${this.url}/${codt}`, this.opts); }
  habilitar(codt: number) { return this.http.put<void>(`${this.url}/${codt}/habilitar`, {}, this.opts); }
}
