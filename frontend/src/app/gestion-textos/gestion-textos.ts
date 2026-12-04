import { Component, computed, inject, signal } from '@angular/core';
import { FormArray, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Paginador } from '../compartido/paginador';
import { ConfirmacionService } from '../servicio/confirmacion.service';
import { AreaService, AutorService, EditorialService, TipoService } from '../servicio/catalogo.service';
import { Texto, TextoService } from '../servicio/texto.service';

declare const bootstrap: any;

@Component({
  selector: 'app-gestion-textos',
  imports: [ReactiveFormsModule, Paginador],
  templateUrl: './gestion-textos.html',
})
export class GestionTextos {
  private svc = inject(TextoService);
  private confirmacion = inject(ConfirmacionService);
  private areaSvc = inject(AreaService);
  private editorialSvc = inject(EditorialService);
  private tipoSvc = inject(TipoService);
  private autorSvc = inject(AutorService);

  textos = signal<Texto[]>([]);
  areas = signal<any[]>([]);
  editoriales = signal<any[]>([]);
  tipos = signal<any[]>([]);
  autores = signal<any[]>([]);

  filtro = signal('');
  fEditorial = signal<number | null>(null);
  fArea = signal<number | null>(null);
  fTipo = signal<number | null>(null);
  estado = signal<'1' | '0' | 'T'>('1');
  pagina = signal(1);
  porPagina = 15;
  errorMsg = signal('');
  errorModal = signal('');

  editando = signal<Texto | null>(null);
  detalle = signal<Texto | null>(null);
  tipoSel = signal<any | null>(null);
  archivoDoc: File | null = null;
  nombreDoc = signal('');

  activos = (l: any[]) => l.filter(x => x.estado === 1);

  filtradas = computed(() => {
    const f = this.filtro().trim().toLowerCase();
    return this.textos().filter(t => {
      const enTexto = t.titulo.toLowerCase().includes(f) || t.autores.some(a => a.nombre.toLowerCase().includes(f));
      return enTexto
        && (this.estado() === 'T' || String(t.estado) === this.estado())
        && (this.fEditorial() === null || t.code === this.fEditorial())
        && (this.fArea() === null || t.coda === this.fArea())
        && (this.fTipo() === null || t.codtipo === this.fTipo());
    });
  });
  visibles = computed(() => this.filtradas().slice((this.pagina() - 1) * this.porPagina, this.pagina() * this.porPagina));

  form = new FormGroup({
    titulo: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(150)] }),
    isbn: new FormControl('', { nonNullable: true, validators: [Validators.maxLength(20)] }),
    edicion: new FormControl<number | null>(null),
    fechapub: new FormControl('', { nonNullable: true }),
    coda: new FormControl<number | null>(null, [Validators.required]),
    code: new FormControl<number | null>(null, [Validators.required]),
    codtipo: new FormControl<number | null>(null, [Validators.required]),
    resumen: new FormControl('', { nonNullable: true, validators: [Validators.maxLength(1000)] }),
    autores: new FormArray<FormControl<number | null>>([]),
  });
  get autoresArr() { return this.form.controls.autores; }

  constructor() {
    this.cargar();
    this.areaSvc.listar().subscribe({ next: l => this.areas.set(l) });
    this.editorialSvc.listar().subscribe({ next: l => this.editoriales.set(l) });
    this.tipoSvc.listar().subscribe({ next: l => this.tipos.set(l) });
    this.autorSvc.listar().subscribe({ next: l => this.autores.set(l) });
  }

  private msg(e: any): string {
    if (e.status === 401 || e.status === 403) return 'Debe conectarse al sistema para usar esta pantalla.';
    return e.error?.message ?? 'No se pudo conectar con el servidor.';
  }
  private mostrar(id: string) { bootstrap.Modal.getOrCreateInstance(document.getElementById(id)).show(); }
  private ocultar(id: string) { bootstrap.Modal.getOrCreateInstance(document.getElementById(id)).hide(); }

  cargar() {
    this.svc.listar().subscribe({
      next: l => { this.textos.set(l); this.errorMsg.set(''); },
      error: e => this.errorMsg.set(this.msg(e)),
    });
  }

  // ---------- filtros ----------
  aplicarFiltro(v: string) { this.filtro.set(v); this.pagina.set(1); }
  elegir(campo: 'e' | 'a' | 't', v: string) {
    const n = v === '' ? null : Number(v);
    if (campo === 'e') this.fEditorial.set(n); else if (campo === 'a') this.fArea.set(n); else this.fTipo.set(n);
    this.pagina.set(1);
  }
  cambiarEstado(v: '1' | '0' | 'T') { this.estado.set(v); this.pagina.set(1); }

  // ---------- B-10.1 / B-10.2 ----------
  elegirTipo(t: any) {
    this.tipoSel.set(t);
    this.form.controls.codtipo.setValue(t.id);
    if (t.sw !== 1) { this.archivoDoc = null; this.nombreDoc.set(''); }
  }
  onDoc(ev: Event) {
    const f = (ev.target as HTMLInputElement).files?.[0] ?? null;
    this.archivoDoc = f; this.nombreDoc.set(f?.name ?? '');
  }
  agregarAutor(v: number | null = null) { this.autoresArr.push(new FormControl<number | null>(v)); }
  quitarAutor(i: number) { this.autoresArr.removeAt(i); }

  abrirNuevo() {
    this.editando.set(null);
    this.form.reset({ titulo: '', isbn: '', edicion: null, fechapub: '', coda: null, code: null, codtipo: null, resumen: '' });
    this.autoresArr.clear();
    this.tipoSel.set(null); this.archivoDoc = null; this.nombreDoc.set(''); this.errorModal.set('');
    this.mostrar('textoModal');
  }

  abrirEditar(t: Texto) {
    this.editando.set(t);
    this.form.reset({
      titulo: t.titulo, isbn: t.isbn ?? '', edicion: t.edicion ?? null, fechapub: t.fechapub ?? '',
      coda: t.coda, code: t.code, codtipo: t.codtipo ?? null, resumen: t.resumen ?? '',
    });
    this.autoresArr.clear();
    t.autores.forEach(a => this.agregarAutor(a.coda));
    this.tipoSel.set(this.tipos().find(x => x.id === t.codtipo) ?? null);
    this.archivoDoc = null; this.nombreDoc.set(t.docum ?? ''); this.errorModal.set('');
    this.mostrar('textoModal');
  }

  async guardar() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const t = this.editando();
    const ok = await this.confirmacion.preguntar(t ? 'Seguro de Modificar los Datos del Texto ?' : 'Seguro de Guardar los Datos del Texto ?');
    if (!ok) return;
    const v = this.form.getRawValue();
    const body = {
      titulo: v.titulo.trim(), resumen: v.resumen.trim(), isbn: v.isbn.trim(),
      edicion: v.edicion ?? null, fechapub: v.fechapub || null,
      coda: v.coda!, code: v.code!, codtipo: v.codtipo!,
      autores: v.autores.filter((x): x is number => x !== null),
    };
    const obs = t ? this.svc.modificar(t.codt, body, this.archivoDoc) : this.svc.crear(body, this.archivoDoc);
    obs.subscribe({
      next: () => { this.ocultar('textoModal'); this.cargar(); },
      error: e => this.errorModal.set(this.msg(e)),
    });
  }

  // ---------- B-10.3 / B-10.4 ----------
  async eliminar(t: Texto) {
    if (!(await this.confirmacion.preguntar('Seguro de Eliminar el Texto ?'))) return;
    this.svc.eliminar(t.codt).subscribe({ next: () => this.cargar(), error: e => this.errorMsg.set(this.msg(e)) });
  }
  async habilitar(t: Texto) {
    if (!(await this.confirmacion.preguntar('Seguro de Habilitar el Texto ?'))) return;
    this.svc.habilitar(t.codt).subscribe({ next: () => this.cargar(), error: e => this.errorMsg.set(this.msg(e)) });
  }

  // ---------- V ----------
  ver(t: Texto) { this.detalle.set(t); this.mostrar('detalleTexto'); }
  imprimir() { window.print(); }
}
