import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DomSanitizer } from '@angular/platform-browser';
import { Paginador } from '../compartido/paginador';
import { BusquedaService, FiltrosBusqueda } from '../servicio/busqueda.service';
import { Texto } from '../servicio/texto.service';

/** B-20 (búsqueda, presentación del sitio) y B-20.1 (visualizar el ejemplar). */
@Component({
  selector: 'app-busqueda',
  imports: [FormsModule, Paginador],
  templateUrl: './busqueda.html',
})
export class Busqueda {
  private svc = inject(BusquedaService);
  private san = inject(DomSanitizer);

  filtros = signal<FiltrosBusqueda>({ areas: [], editoriales: [], tipos: [] });
  resultados = signal<Texto[]>([]);
  titulo = ''; autor = ''; coda = ''; code = ''; codtipo = '';
  pagina = signal(1);
  porPagina = 10;
  errorMsg = signal('');
  visto = signal<Texto | null>(null);

  visibles = computed(() => this.resultados().slice((this.pagina() - 1) * this.porPagina, this.pagina() * this.porPagina));
  urlVista = computed(() => {
    const t = this.visto();
    return t ? this.san.bypassSecurityTrustResourceUrl(this.svc.urlDocumento(t.codt)) : null;
  });

  constructor() {
    this.svc.filtros().subscribe({ next: f => this.filtros.set(f), error: () => this.errorMsg.set('No se pudo conectar con el servidor.') });
    this.buscar();
  }

  buscar() {
    this.svc.buscar({ titulo: this.titulo, autor: this.autor, coda: this.coda, code: this.code, codtipo: this.codtipo }).subscribe({
      next: l => { this.resultados.set(l); this.pagina.set(1); this.errorMsg.set(''); },
      error: () => this.errorMsg.set('No se pudo conectar con el servidor.'),
    });
  }
  autores(t: Texto) { return t.autores.map(a => a.nombre).join(', ') || '—'; }
  ver(t: Texto) { this.visto.set(t); }
  volver() { this.visto.set(null); }
}
