import { Component, computed, inject, signal } from '@angular/core';
import { Paginador } from '../compartido/paginador';
import { ConfirmacionService } from '../servicio/confirmacion.service';
import { Devolucion, DevolucionService } from '../servicio/devolucion.service';

@Component({
  selector: 'app-anulacion-devoluciones',
  imports: [Paginador],
  templateUrl: './anulacion-devoluciones.html',
})
export class AnulacionDevoluciones {
  private svc = inject(DevolucionService);
  private confirmacion = inject(ConfirmacionService);

  devoluciones = signal<Devolucion[]>([]);
  detalle = signal<string[]>([]);
  seleccionada = signal<Devolucion | null>(null);
  desde = signal('');
  hasta = signal('');
  nombre = signal('');
  estado = signal<'1' | '0' | 'T'>('1');
  pagina = signal(1);
  porPagina = 10;
  errorMsg = signal('');

  filtradas = computed(() => {
    const n = this.nombre().trim().toLowerCase();
    return this.devoluciones().filter(d =>
      (!this.desde() || d.fecha >= this.desde()) && (!this.hasta() || d.fecha <= this.hasta())
      && (d.estudiante ?? '').toLowerCase().includes(n)
      && (this.estado() === 'T' || String(d.estado) === this.estado()));
  });
  visibles = computed(() => this.filtradas().slice((this.pagina() - 1) * this.porPagina, this.pagina() * this.porPagina));

  constructor() { this.cargar(); }

  private msg(e: any): string {
    if (e.status === 401 || e.status === 403) return 'Debe conectarse al sistema para usar esta pantalla.';
    return e.error?.message ?? 'No se pudo conectar con el servidor.';
  }
  cargar() {
    this.svc.devoluciones().subscribe({
      next: l => { this.devoluciones.set(l); this.errorMsg.set(''); },
      error: e => this.errorMsg.set(this.msg(e)),
    });
  }
  filtrar(c: 'd' | 'h' | 'n', v: string) {
    if (c === 'd') this.desde.set(v); else if (c === 'h') this.hasta.set(v); else this.nombre.set(v);
    this.pagina.set(1);
  }
  cambiarEstado(v: '1' | '0' | 'T') { this.estado.set(v); this.pagina.set(1); }
  seleccionar(d: Devolucion) {
    this.seleccionada.set(d);
    this.svc.detalle(d.codd).subscribe({ next: l => this.detalle.set(l), error: e => this.errorMsg.set(this.msg(e)) });
  }
  async anular(d: Devolucion) {
    if (!(await this.confirmacion.preguntar('Seguro de Anular la Devolución ?'))) return;
    this.svc.anular(d.codd).subscribe({
      next: () => { this.cargar(); this.seleccionada.set(null); this.detalle.set([]); },
      error: e => this.errorMsg.set(this.msg(e)),
    });
  }
}
