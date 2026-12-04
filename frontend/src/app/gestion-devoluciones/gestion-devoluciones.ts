import { Component, computed, inject, signal } from '@angular/core';
import { Paginador } from '../compartido/paginador';
import { ConfirmacionService } from '../servicio/confirmacion.service';
import { PrestamoDetalle, PrestamoService } from '../servicio/prestamo.service';
import { DevolPrestamo, DevolucionService } from '../servicio/devolucion.service';

@Component({
  selector: 'app-gestion-devoluciones',
  imports: [Paginador],
  templateUrl: './gestion-devoluciones.html',
})
export class GestionDevoluciones {
  private svc = inject(DevolucionService);
  private prestamoSvc = inject(PrestamoService);
  private confirmacion = inject(ConfirmacionService);

  prestamos = signal<DevolPrestamo[]>([]);
  detalle = signal<PrestamoDetalle[]>([]);
  marcados = signal<number[]>([]);
  seleccionado = signal<DevolPrestamo | null>(null);

  desde = signal('');
  hasta = signal('');
  nombre = signal('');
  inventario = signal('');
  modo = signal<'P' | 'D'>('P');   // P = Prestados, D = Devueltos
  pagina = signal(1);
  porPagina = 10;
  errorMsg = signal('');
  okMsg = signal('');

  filtrados = computed(() => {
    const n = this.nombre().trim().toLowerCase();
    const inv = this.inventario().trim();
    return this.prestamos().filter(p =>
      (!this.desde() || p.fecha >= this.desde()) && (!this.hasta() || p.fecha <= this.hasta())
      && (p.estudiante ?? '').toLowerCase().includes(n)
      && (!inv || p.inventarios.some(i => String(i).includes(inv)))
      && (this.modo() === 'P' ? p.pendientes > 0 : p.pendientes === 0));
  });
  visibles = computed(() => this.filtrados().slice((this.pagina() - 1) * this.porPagina, this.pagina() * this.porPagina));

  constructor() { this.cargar(); }

  private msg(e: any): string {
    if (e.status === 401 || e.status === 403) return 'Debe conectarse al sistema para usar esta pantalla.';
    return e.error?.message ?? 'No se pudo conectar con el servidor.';
  }

  cargar() {
    this.svc.prestamos().subscribe({
      next: l => { this.prestamos.set(l); this.errorMsg.set(''); },
      error: e => this.errorMsg.set(this.msg(e)),
    });
  }
  filtrar(c: 'd' | 'h' | 'n' | 'i', v: string) {
    if (c === 'd') this.desde.set(v); else if (c === 'h') this.hasta.set(v); else if (c === 'n') this.nombre.set(v); else this.inventario.set(v);
    this.pagina.set(1);
  }
  cambiarModo(m: 'P' | 'D') { this.modo.set(m); this.pagina.set(1); this.seleccionado.set(null); this.detalle.set([]); }

  seleccionar(p: DevolPrestamo) {
    this.seleccionado.set(p); this.marcados.set([]); this.okMsg.set('');
    this.prestamoSvc.detalle(p.codp).subscribe({ next: l => this.detalle.set(l), error: e => this.errorMsg.set(this.msg(e)) });
  }
  marcar(codinv: number, ev: Event) {
    const on = (ev.target as HTMLInputElement).checked;
    this.marcados.update(l => on ? [...l, codinv] : l.filter(x => x !== codinv));
  }

  async guardar() {
    const p = this.seleccionado();
    if (!p) { this.errorMsg.set('Seleccione un préstamo.'); return; }
    if (this.marcados().length === 0) { this.errorMsg.set('Marque al menos un ejemplar devuelto.'); return; }
    if (!(await this.confirmacion.preguntar('Seguro de Guardar la Devolución ?'))) return;
    this.svc.devolver(p.codp, this.marcados()).subscribe({
      next: () => {
        this.errorMsg.set(''); this.okMsg.set('Devolución registrada.');
        this.marcados.set([]); this.seleccionado.set(null); this.detalle.set([]); this.cargar();
      },
      error: e => this.errorMsg.set(this.msg(e)),
    });
  }
}
