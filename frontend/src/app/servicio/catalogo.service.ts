import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { AuthService } from './auth.service';
import { API } from './persona.service';

export interface Catalogo { id?: number; nombre: string; estado?: number; sw?: number; }
export interface Autor {
  id?: number; nombre: string; ap?: string | null; am?: string | null;
  genero?: string | null; estado?: number;
}

export abstract class CrudService<T> {
  protected http = inject(HttpClient);
  protected auth = inject(AuthService);
  constructor(private recurso: string) {}

  private get url() { return `${API}/${this.recurso}`; }
  private get opts() {
    return { headers: new HttpHeaders({ Authorization: `Bearer ${this.auth.getToken()}` }) };
  }

  listar() { return this.http.get<T[]>(this.url, this.opts); }
  crear(x: T) { return this.http.post<T>(this.url, x, this.opts); }
  modificar(id: number, x: T) { return this.http.put<T>(`${this.url}/${id}`, x, this.opts); }
  eliminar(id: number) { return this.http.delete<void>(`${this.url}/${id}`, this.opts); }
  habilitar(id: number) { return this.http.put<void>(`${this.url}/${id}/habilitar`, {}, this.opts); }
}

@Injectable({ providedIn: 'root' })
export class AreaService extends CrudService<Catalogo> { constructor() { super('areas'); } }

@Injectable({ providedIn: 'root' })
export class EditorialService extends CrudService<Catalogo> { constructor() { super('editoriales'); } }

@Injectable({ providedIn: 'root' })
export class TipoService extends CrudService<Catalogo> { constructor() { super('tipos'); } }

@Injectable({ providedIn: 'root' })
export class AutorService extends CrudService<Autor> { constructor() { super('autores'); } }

@Injectable({ providedIn: 'root' })
export class RolService extends CrudService<Catalogo> { constructor() { super('roles'); } }

@Injectable({ providedIn: 'root' })
export class MenuCrudService extends CrudService<Catalogo> { constructor() { super('menus'); } }
