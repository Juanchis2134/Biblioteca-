import { Component, computed, inject, signal } from '@angular/core';
import { FormArray, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Paginador } from '../compartido/paginador';
import { ConfirmacionService } from '../servicio/confirmacion.service';
import { Estudiante, Prestamo, PrestamoDetalle, PrestamoService } from '../servicio/prestamo.service';

declare const bootstrap: any;

@Component({
  selector: 'app-gestion-prestamos',
  imports: [ReactiveFormsModule, Paginador],
  templateUrl: './gestion-prestamos.html',
})
export class GestionPrestamos {
  private svc = inject(PrestamoService);
  private confirmacion = inject(ConfirmacionService);

  prestamos = signal<Prestamo[]>([]);
  detalle = signal<PrestamoDetalle[]>([]);
  libres = signal<PrestamoDetalle[]>([]);
  estudiantes = signal<Estudiante[]>([]);
  seleccionado = signal<Prestamo | null>(null);
  comprobante = signal<Prestamo | null>(null);
  detalleComp = signal<PrestamoDetalle[]>([]);

  desde = signal('');
  hasta = signal('');
  nombre = signal('');
  estado = signal<'1' | '0' | 'T'>('1');
  pagina = signal(1);
  porPagina = 15;
  errorMsg = signal('');
  errorModal = signal('');

  filtrados = computed(() => {
    const n = this.nombre().trim().toLowerCase();
    return this.prestamos().filter(p =>
      (!this.desde() || p.fecha >= this.desde()) && (!this.hasta() || p.fecha <= this.hasta())
      && p.estudiante?.toLowerCase().includes(n)
      && (this.estado() === 'T' || String(p.estado) === this.estado()));
  });
  visibles = computed(() => this.filtrados().slice((this.pagina() - 1) * this.porPagina, this.pagina() * this.porPagina));

  form = new FormGroup({
    fecha: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    fini: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    ffin: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    tipopres: new FormControl<number | null>(null, [Validators.required]),
    ci: new FormControl<number | null>(null, [Validators.required]),
    ejemplares: new FormArray<FormControl<number | null>>([]),
  });
  get filas() { return this.form.controls.ejemplares; }

  constructor() { this.cargar(); }

  private msg(e: any): string {
    if (e.status === 401 || e.status === 403) return 'Debe conectarse al sistema para usar esta pantalla.';
    return e.error?.message ?? 'No se pudo conectar con el servidor.';
  }
  private mostrar(id: string) { bootstrap.Modal.getOrCreateInstance(document.getElementById(id)).show(); }
  private ocultar(id: string) { bootstrap.Modal.getOrCreateInstance(document.getElementById(id)).hide(); }

  cargar() {
    this.svc.listar().subscribe({
      next: l => { this.prestamos.set(l); this.errorMsg.set(''); },
      error: e => this.errorMsg.set(this.msg(e)),
    });
  }

  // ---- filtros ----
  cambiarEstado(v: '1' | '0' | 'T') { this.estado.set(v); this.pagina.set(1); }
  filtrar(campo: 'd' | 'h' | 'n', v: string) {
    if (campo === 'd') this.desde.set(v); else if (campo === 'h') this.hasta.set(v); else this.nombre.set(v);
    this.pagina.set(1);
  }
  seleccionar(p: Prestamo) {
    this.seleccionado.set(p);
    this.svc.detalle(p.codp).subscribe({ next: l => this.detalle.set(l), error: e => this.errorMsg.set(this.msg(e)) });
  }

  // ---- B-12.1 ----
  abrirNuevo() {
    const hoy = new Date().toISOString().slice(0, 10);
    this.form.reset({ fecha: hoy, fini: hoy, ffin: '', tipopres: null, ci: null });
    this.filas.clear(); this.filas.push(new FormControl<number | null>(null));
    this.errorModal.set('');
    this.svc.libres().subscribe({ next: l => this.libres.set(l) });
    this.svc.estudiantes().subscribe({ next: l => this.estudiantes.set(l) });
    this.mostrar('prestamoModal');
  }
  agregarFila() { this.filas.push(new FormControl<number | null>(null)); }
  quitarFila(i: number) { this.filas.removeAt(i); }
  /** Cada lista muestra los libres que no fueron elegidos en otra fila. */
  opciones(i: number) {
    const usados = this.filas.controls.map((c, j) => (j === i ? null : c.value)).filter(x => x !== null);
    return this.libres().filter(l => !usados.includes(l.codinv));
  }
  codInv(i: number) { return this.filas.at(i).value ?? ''; }

  async guardar() {
    const v = this.form.getRawValue();
    const inv = v.ejemplares.filter((x): x is number => x !== null);
    if (this.form.invalid || inv.length === 0) {
      this.form.markAllAsTouched();
      this.errorModal.set(inv.length === 0 ? 'Debe seleccionar al menos un ejemplar.' : '');
      return;
    }
    if (v.ffin < v.fini) { this.errorModal.set('La fecha fin no puede ser anterior a la fecha de inicio.'); return; }
    if (!(await this.confirmacion.preguntar('Seguro de Guardar los Datos del Préstamo ?'))) return;
    this.svc.crear({ fecha: v.fecha, fini: v.fini, ffin: v.ffin, tipopres: v.tipopres!, ci: v.ci!, ejemplares: inv }).subscribe({
      next: () => { this.ocultar('prestamoModal'); this.cargar(); this.seleccionado.set(null); this.detalle.set([]); },
      error: e => this.errorModal.set(this.msg(e)),
    });
  }

  // ---- B-12.2 ----
  async eliminar(p: Prestamo) {
    if (!(await this.confirmacion.preguntar('Seguro de Eliminar el Préstamo ?'))) return;
    this.svc.eliminar(p.codp).subscribe({
      next: () => { this.cargar(); this.seleccionado.set(null); this.detalle.set([]); },
      error: e => this.errorMsg.set(this.msg(e)),
    });
  }

  // ---- comprobante ----
  verComprobante(p: Prestamo) {
    this.comprobante.set(p);
    this.svc.detalle(p.codp).subscribe({ next: l => { this.detalleComp.set(l); this.mostrar('comprobantePrestamo'); } });
  }
  imprimir() { window.print(); }
}
