import { Component, computed, inject, input, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Paginador } from '../compartido/paginador';
import { ConfirmacionService } from '../servicio/confirmacion.service';
import { CrudService, Catalogo, Autor } from '../servicio/catalogo.service';

declare const bootstrap: any;

@Component({
  selector: 'app-gestion-catalogo',
  imports: [ReactiveFormsModule, Paginador],
  templateUrl: './gestion-catalogo.html',
})
export class GestionCatalogo {
  service = input.required<CrudService<any>>();
  titulo = input.required<string>();
  tipoCatalogo = input.required<'area' | 'editorial' | 'tipo' | 'autor' | 'rol' | 'menu'>();

  private confirmacion = inject(ConfirmacionService);

  elementos = signal<any[]>([]);
  filtro = signal<string>('');
  estado = signal<'1' | '0' | 'T'>('1');
  pagina = signal<number>(1);
  errorMsg = signal<string>('');

  editando = signal<any | null>(null);
  errorModal = signal<string>('');

  filtradas = computed(() => {
    const f = this.filtro().trim().toLowerCase();
    return this.elementos().filter(e => {
      const texto = this.tipoCatalogo() === 'autor' 
        ? `${e.nombre} ${e.ap ?? ''} ${e.am ?? ''}`.toLowerCase()
        : (e.nombre ?? '').toLowerCase();
      return (this.estado() === 'T' || String(e.estado) === this.estado()) && texto.includes(f);
    });
  });
  porPagina = 10;
  visibles = computed(() => this.filtradas().slice((this.pagina() - 1) * this.porPagina, this.pagina() * this.porPagina));
  detalle = signal<any | null>(null);

  // textos según el documento (B-6, B-7, B-8, B-9)
  private textos = {
    area:      { ent: 'el Área',      plural: 'Areas',       nuevo: 'Nueva Area',      col: 'Nombre del Area',      add: 'Adicionar Areas..',       mod: 'Modificar Datos del Area..' },
    editorial: { ent: 'la Editorial', plural: 'Editoriales', nuevo: 'Nueva Editorial', col: 'Nombre de la Editorial', add: 'Adicionar Editoriales ..', mod: 'Modificar Datos de la Editorial ..' },
    tipo:      { ent: 'el Tipo',      plural: 'Tipos de Material', nuevo: 'Nuevo Tipo', col: 'Nombre del Tipo',      add: 'Adicionar Tipos ..',      mod: 'Modificar Datos del Tipo..' },
    rol:       { ent: 'el Rol',       plural: 'Roles',       nuevo: 'Nuevo Rol',       col: 'Nombre del Rol',       add: 'Adicionar Nuevo Rol ..',   mod: 'Modificar Datos del Rol ..' },
    menu:      { ent: 'el Menú',      plural: 'Menús',       nuevo: 'Nuevo Menú',      col: 'Nombre del Menú',      add: 'Adicionar Nuevo Menú ..',  mod: 'Modificar Datos del Menú ..' },
    autor:     { ent: 'el Autor',     plural: 'Autores',     nuevo: 'Nuevo Autor',     col: 'Apellidos y Nombres',  add: 'Adicionar Nuevo Autor ..', mod: 'Modificar Datos del Autor ..' },
  };
  t = () => this.textos[this.tipoCatalogo()];

  form = new FormGroup({
    nombre: new FormControl<string>('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(60)] }),
    ap: new FormControl<string>(''),
    am: new FormControl<string>(''),
    genero: new FormControl<string>('M'),
    sw: new FormControl<number>(0),
  });

  constructor() {
    // Se cargan los datos al iniciar el componente
    setTimeout(() => { if (this.tipoCatalogo() === 'autor' || this.tipoCatalogo() === 'rol') this.porPagina = 15; this.cargar(); }, 50);
  }

  cargar() {
    this.service().listar().subscribe({
      next: (data: any[]) => { this.elementos.set(data); this.errorMsg.set(''); },
      error: (e: any) => this.errorMsg.set(e.status === 401 || e.status === 403 ? 'Debe conectarse al sistema para usar esta pantalla.' : (e.error?.message ?? 'Error al cargar datos')),
    });
  }

  aplicarFiltro(v: string) { this.filtro.set(v); this.pagina.set(1); }
  cambiarEstado(v: '1' | '0' | 'T') { this.estado.set(v); this.pagina.set(1); }

  abrirNuevo() {
    this.editando.set(null);
    this.form.reset({ nombre: '', ap: '', am: '', genero: 'M', sw: 0 });
    this.errorModal.set('');
    bootstrap.Modal.getOrCreateInstance(document.getElementById('catalogoModal')).show();
  }

  abrirEditar(item: any) {
    this.editando.set(item);
    this.form.reset({
      nombre: item.nombre,
      ap: item.ap ?? '',
      am: item.am ?? '',
      genero: item.genero ?? 'M',
      sw: item.sw ?? 0,
    });
    this.errorModal.set('');
    bootstrap.Modal.getOrCreateInstance(document.getElementById('catalogoModal')).show();
  }

  async guardar() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const item = this.editando();
    const isAutor = this.tipoCatalogo() === 'autor';
    const isTipo = this.tipoCatalogo() === 'tipo';

    const msgConfirm = item 
      ? `Seguro de Modificar ${this.t().ent} ?`
      : `Seguro de Guardar ${this.t().ent} ?`;

    if (!(await this.confirmacion.preguntar(msgConfirm))) return;

    const v = this.form.getRawValue();
    const body: any = { nombre: v.nombre.trim() };
    if (isAutor) {
      body.ap = v.ap?.trim() || null;
      body.am = v.am?.trim() || null;
      body.genero = v.genero;
    }
    if (isTipo) {
      body.sw = v.sw ? 1 : 0;
    }

    const obs = item ? this.service().modificar(item.id, body) : this.service().crear(body);
    obs.subscribe({
      next: () => {
        bootstrap.Modal.getInstance(document.getElementById('catalogoModal'))?.hide();
        this.cargar();
      },
      error: (e: any) => this.errorModal.set(e.error?.message ?? 'No se pudo guardar'),
    });
  }

  async eliminar(item: any) {
    if (!(await this.confirmacion.preguntar(`Seguro de Eliminar ${this.t().ent} ?`))) return;
    this.service().eliminar(item.id).subscribe({
      next: () => this.cargar(),
      error: (e: any) => this.errorMsg.set(e.error?.message ??  'Error al eliminar'),
    });
  }

  async habilitar(item: any) {
    if (!(await this.confirmacion.preguntar(`Seguro de Habilitar ${this.t().ent} ?`))) return;
    this.service().habilitar(item.id).subscribe({
      next: () => this.cargar(),
      error: (e: any) => this.errorMsg.set(e.error?.message ?? 'Error al habilitar'),
    });
  }

  ver(item: any) {
    this.detalle.set(item);
    bootstrap.Modal.getOrCreateInstance(document.getElementById('detalleCatalogo')).show();
  }
  imprimir() { window.print(); }
}
