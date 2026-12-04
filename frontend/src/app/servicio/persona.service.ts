import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { AuthService } from './auth.service';

export const API = 'http://localhost:8080/api/v1';

export interface Persona {
  codper: number; nombre: string; ap?: string | null; am?: string | null;
  genero: string; estado: number; tipoper: string; foto?: string | null;
  cedula?: number | null; telefonos: string[]; tieneAcceso: boolean; login?: string | null;
}
export interface PersonaRequest {
  cedula: number | null; nombre: string; ap: string; am: string;
  genero: string; tipoper: string; telefonos: string[];
}
export interface AccesoRequest { login: string; password: string; repetir: string; }

@Injectable({ providedIn: 'root' })
export class PersonaService {
  private http = inject(HttpClient);
  private auth = inject(AuthService);
  private url = `${API}/personas`;

  private get opts() {
    return { headers: new HttpHeaders({ Authorization: `Bearer ${this.auth.getToken()}` }) };
  }

  listar() { return this.http.get<Persona[]>(this.url, this.opts); }
  perfil() { return this.http.get<Persona>(`${this.url}/perfil`, this.opts); }
  crear(p: PersonaRequest) { return this.http.post<Persona>(this.url, p, this.opts); }
  modificar(codper: number, p: PersonaRequest) { return this.http.put<Persona>(`${this.url}/${codper}`, p, this.opts); }
  eliminar(codper: number) { return this.http.delete<void>(`${this.url}/${codper}`, this.opts); }
  habilitar(codper: number) { return this.http.put<void>(`${this.url}/${codper}/habilitar`, {}, this.opts); }
  asignarAcceso(codper: number, a: AccesoRequest) { return this.http.post<Persona>(`${this.url}/${codper}/acceso`, a, this.opts); }
  modificarAcceso(codper: number, a: AccesoRequest) { return this.http.put<Persona>(`${this.url}/${codper}/acceso`, a, this.opts); }

  subirFoto(codper: number, archivo: File) {
    const f = new FormData(); f.append('archivo', archivo);
    return this.http.post<Persona>(`${this.url}/${codper}/foto`, f, this.opts);
  }
  subirFotoPerfil(archivo: File) {
    const f = new FormData(); f.append('archivo', archivo);
    return this.http.post<Persona>(`${this.url}/perfil/foto`, f, this.opts);
  }
  urlFoto(nombre: string) { return `${API}/fotos/${nombre}`; }
}