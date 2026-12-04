import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Paginador } from '../compartido/paginador';
import { AsignacionService, Item } from '../servicio/asignacion.service';

/** B-17, B-18 y B-19: la configuración llega por `data` de la ruta. */
@Component({
  selector: 'app-asignar',
  imports: [Paginador],
  templateUrl: './asignar.html',
})
export class Asignar {
  private svc = inject(AsignacionService);
  cfg = inject(ActivatedRoute).snapshot.data as {
    tipo: string; titulo: string; tituloIzq: string; tituloDer: string; colIzq: string; colDer: string;
  };

  izquierda = signal<Item[]>([]);
  derecha = signal<Item[]>([]);
  asignados = signal<string[]>([]);
  seleccionado = signal<Item | null>(null);
  filtroIzq = signal('');
  filtroDer = signal('');
  modo = signal<'T' | 'S' | 'N'>('T');
  paginaIzq = signal(1);
  paginaDer = signal(1);
  porPagina = 10;
  errorMsg = signal('');

  izqFiltrada = computed(() => this.izquierda().filter(i => i.nombre.toLowerCase().includes(this.filtroIzq().trim().toLowerCase())));
  izqVisible = computed(() => this.izqFiltrada().slice((this.paginaIzq() - 1) * this.porPagina, this.paginaIzq() * this.porPagina));
  derFiltrada = computed(() => this.derecha().filter(d =>
    d.nombre.toLowerCase().includes(this.filtroDer().trim().toLowerCase())
    && (this.modo() === 'T' || (this.modo() === 'S') === this.asignados().includes(d.id))));
  derVisible = computed(() => this.derFiltrada().slice((this.paginaDer() - 1) * this.porPagina, this.paginaDer() * this.porPagina));

  constructor() {
    this.svc.izquierda(this.cfg.tipo).subscribe({ next: l => this.izquierda.set(l), error: e => this.errorMsg.set(this.msg(e)) });
    this.svc.derecha(this.cfg.tipo).subscribe({ next: l => this.derecha.set(l), error: e => this.errorMsg.set(this.msg(e)) });
  }

  private msg(e: any): string {
    if (e.status === 401 || e.status === 403) return 'Debe conectarse al sistema para usar esta pantalla.';
    return e.error?.message ?? 'No se pudo conectar con el servidor.';
  }

  filtrarIzq(v: string) { this.filtroIzq.set(v); this.paginaIzq.set(1); }
  filtrarDer(v: string) { this.filtroDer.set(v); this.paginaDer.set(1); }
  cambiarModo(m: 'T' | 'S' | 'N') { this.modo.set(m); this.paginaDer.set(1); }

  seleccionar(i: Item) {
    this.seleccionado.set(i); this.paginaDer.set(1);
    this.svc.asignados(this.cfg.tipo, i.id).subscribe({ next: l => { this.asignados.set(l); this.errorMsg.set(''); }, error: e => this.errorMsg.set(this.msg(e)) });
  }

  /** Cada check guarda al instante en la tabla de relación. */
  marcar(d: Item, ev: Event) {
    const s = this.seleccionado();
    if (!s) return;
    const box = ev.target as HTMLInputElement;
    const on = box.checked;
    this.svc.asignar(this.cfg.tipo, s.id, d.id, on).subscribe({
      next: () => { this.errorMsg.set(''); this.asignados.update(l => on ? [...l, d.id] : l.filter(x => x !== d.id)); },
      error: e => { box.checked = !on; this.errorMsg.set(this.msg(e)); },
    });
  }
}
