import { Component, computed, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { Paginador } from '../compartido/paginador';
import { ConfirmacionService } from '../servicio/confirmacion.service';
import { AreaService, EditorialService, TipoService } from '../servicio/catalogo.service';
import { Texto, TextoService } from '../servicio/texto.service';
import { Ejemplar, EjemplarService } from '../servicio/ejemplar.service';

declare const bootstrap: any;

@Component({
  selector: 'app-gestion-ejemplares',
  imports: [ReactiveFormsModule, Paginador],
  templateUrl: './gestion-ejemplares.html',
})
export class GestionEjemplares {
  private textoSvc = inject(TextoService);
  private svc = inject(EjemplarService);
  private confirmacion = inject(ConfirmacionService);
  private areaSvc = inject(AreaService);
  private editorialSvc = inject(EditorialService);
  private tipoSvc = inject(TipoService);

  // ---- parte superior: textos ----
  textos = signal<Texto[]>([]);
  areas = signal<any[]>([]);
  editoriales = signal<any[]>([]);
  tipos = signal<any[]>([]);
  filtro = signal('');
  fEditorial = signal<number | null>(null);
  fArea = signal<number | null>(null);
  fTipo = signal<number | null>(null);
  estadoTexto = signal<'1' | '0' | 'T'>('1');
  paginaT = signal(1);
  porPaginaT = 10;
  seleccionado = signal<Texto | null>(null);

  filtradas = computed(() => {
    const f = this.filtro().trim().toLowerCase();
    return this.textos().filter(t =>
      (t.titulo.toLowerCase().includes(f) || t.autores.some(a => a.nombre.toLowerCase().includes(f)))
      && (this.estadoTexto() === 'T' || String(t.estado) === this.estadoTexto())
      && (this.fEditorial() === null || t.code === this.fEditorial())
      && (this.fArea() === null || t.coda === this.fArea())
      && (this.fTipo() === null || t.codtipo === this.fTipo()));
  });
  visiblesT = computed(() => this.filtradas().slice((this.paginaT() - 1) * this.porPaginaT, this.paginaT() * this.porPaginaT));

  // ---- parte inferior: detalle de ejemplares ----
  ejemplares = signal<Ejemplar[]>([]);
  estadoEj = signal<'1' | '0'>('1');
  paginaE = signal(1);
  porPaginaE = 10;
  errorMsg = signal('');
  errorModal = signal('');
  anterior = signal<number | null>(null);
  inv = new FormControl<number | null>(null, [Validators.required, Validators.min(1)]);
  cant = new FormControl<number | null>(1, [Validators.required, Validators.min(1), Validators.max(500)]);

  ejFiltrados = computed(() => this.ejemplares().filter(e => String(e.estado) === this.estadoEj()));
  visiblesE = computed(() => this.ejFiltrados().slice((this.paginaE() - 1) * this.porPaginaE, this.paginaE() * this.porPaginaE));

  constructor() {
    this.cargarTextos();
    this.areaSvc.listar().subscribe({ next: l => this.areas.set(l) });
    this.editorialSvc.listar().subscribe({ next: l => this.editoriales.set(l) });
    this.tipoSvc.listar().subscribe({ next: l => this.tipos.set(l) });
  }

  private msg(e: any): string {
    if (e.status === 401 || e.status === 403) return 'Debe conectarse al sistema para usar esta pantalla.';
    return e.error?.message ?? 'No se pudo conectar con el servidor.';
  }
  private mostrar(id: string) { bootstrap.Modal.getOrCreateInstance(document.getElementById(id)).show(); }
  private ocultar(id: string) { bootstrap.Modal.getOrCreateInstance(document.getElementById(id)).hide(); }

  cargarTextos() {
    this.textoSvc.listar().subscribe({
      next: l => { this.textos.set(l); this.errorMsg.set(''); },
      error: e => this.errorMsg.set(this.msg(e)),
    });
  }
  cargarEjemplares() {
    const t = this.seleccionado();
    if (!t) { this.ejemplares.set([]); return; }
    this.svc.listar(t.codt).subscribe({
      next: l => this.ejemplares.set(l),
      error: e => this.errorMsg.set(this.msg(e)),
    });
  }

  // ---- filtros de textos ----
  aplicarFiltro(v: string) { this.filtro.set(v); this.paginaT.set(1); }
  elegir(c: 'e' | 'a' | 't', v: string) {
    const n = v === '' ? null : Number(v);
    if (c === 'e') this.fEditorial.set(n); else if (c === 'a') this.fArea.set(n); else this.fTipo.set(n);
    this.paginaT.set(1);
  }
  cambiarEstadoTexto(v: '1' | '0' | 'T') { this.estadoTexto.set(v); this.paginaT.set(1); }
  seleccionar(t: Texto) { this.seleccionado.set(t); this.paginaE.set(1); this.cargarEjemplares(); }
  cambiarEstadoEj(v: '1' | '0') { this.estadoEj.set(v); this.paginaE.set(1); }

  // ---- B-11.1 / B-11.2 ----
  abrirNuevo() {
    if (!this.seleccionado()) { this.errorMsg.set('Seleccione un texto para gestionar sus ejemplares.'); return; }
    this.anterior.set(null); this.inv.reset(null); this.cant.reset(1); this.errorModal.set('');
    this.mostrar('ejemplarModal');
  }
  abrirEditar(e: Ejemplar) {
    this.anterior.set(e.codinv); this.inv.reset(null); this.errorModal.set('');
    this.mostrar('ejemplarModal');
  }
  async guardar() {
    if (this.inv.invalid || (this.anterior() === null && this.cant.invalid)) { this.inv.markAsTouched(); this.cant.markAsTouched(); return; }
    const ant = this.anterior();
    const ok = await this.confirmacion.preguntar(ant === null ? 'Seguro de Guardar los Datos del Ejemplar ?' : 'Seguro de Modificar los Datos del Ejemplar ?');
    if (!ok) return;
    const nuevo = this.inv.value!;
    const obs = ant === null ? this.svc.crear(this.seleccionado()!.codt, nuevo, this.cant.value ?? 1) : this.svc.modificar(ant, nuevo);
    obs.subscribe({
      next: () => { this.ocultar('ejemplarModal'); this.cargarEjemplares(); },
      error: e => this.errorModal.set(this.msg(e)),
    });
  }

  // ---- B-11.3 / B-11.4 ----
  async eliminar(e: Ejemplar) {
    if (!(await this.confirmacion.preguntar('Seguro de Eliminar el Ejemplar ?'))) return;
    this.svc.eliminar(e.codinv).subscribe({ next: () => this.cargarEjemplares(), error: x => this.errorMsg.set(this.msg(x)) });
  }
  async habilitar(e: Ejemplar) {
    if (!(await this.confirmacion.preguntar('Seguro de Habilitar el Ejemplar ?'))) return;
    this.svc.habilitar(e.codinv).subscribe({ next: () => this.cargarEjemplares(), error: x => this.errorMsg.set(this.msg(x)) });
  }
}
