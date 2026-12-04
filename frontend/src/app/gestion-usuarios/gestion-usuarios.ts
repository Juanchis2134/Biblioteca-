import { Component, computed, inject, signal } from '@angular/core';
import { FormArray, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Paginador } from '../compartido/paginador';
import { ConfirmacionService } from '../servicio/confirmacion.service';
import { Persona, PersonaService } from '../servicio/persona.service';

declare const bootstrap: any;
const POR_PAGINA = 15;

@Component({
  selector: 'app-gestion-usuarios',
  imports: [ReactiveFormsModule, Paginador],
  templateUrl: './gestion-usuarios.html',
  styleUrl: './gestion-usuarios.css',
})
export class GestionUsuarios {
  private svc: PersonaService = inject(PersonaService);
  private confirmacion: ConfirmacionService = inject(ConfirmacionService);

  personas = signal<Persona[]>([]);
  filtro = signal<string>('');
  estado = signal<'1' | '0' | 'T'>('1');
  tipo = signal<'T' | 'A' | 'P'>('T');
  pagina = signal<number>(1);
  errorMsg = signal<string>('');

  editando = signal<Persona | null>(null);
  accesoDe = signal<Persona | null>(null);
  detalle = signal<Persona | null>(null);
  errorModal = signal<string>('');
  errorAcceso = signal<string>('');
  archivoFoto: File | null = null;
  nombreArchivo = signal<string>('');

  filtradas = computed(() => {
    const f = this.filtro().trim().toLowerCase();
    return this.personas().filter((p: Persona) => {
      const completo = `${p.nombre} ${p.ap ?? ''} ${p.am ?? ''}`.toLowerCase();
      return (this.estado() === 'T' || String(p.estado) === this.estado())
        && (this.tipo() === 'T' || p.tipoper === this.tipo())
        && completo.includes(f);
    });
  });
  visibles = computed(() => this.filtradas().slice((this.pagina() - 1) * POR_PAGINA, this.pagina() * POR_PAGINA));
  porPagina = POR_PAGINA;

  form = new FormGroup({
    cedula: new FormControl<number | null>(null),
    nombre: new FormControl<string>('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(60)] }),
    ap: new FormControl<string>('', { nonNullable: true, validators: [Validators.maxLength(40)] }),
    am: new FormControl<string>('', { nonNullable: true, validators: [Validators.maxLength(40)] }),
    genero: new FormControl<string>('', { nonNullable: true, validators: [Validators.required] }),
    tipoper: new FormControl<string>('', { nonNullable: true, validators: [Validators.required] }),
    telefonos: new FormArray<FormControl<string>>([]),
  });

  accesoForm = new FormGroup({
    login: new FormControl<string>('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(15)] }),
    password: new FormControl<string>('', { nonNullable: true, validators: [Validators.required, Validators.minLength(4)] }),
    repetir: new FormControl<string>('', { nonNullable: true, validators: [Validators.required] }),
  });

  constructor() { this.cargar(); }

  private msg(e: any): string {
    if (e.status === 401 || e.status === 403) return 'Debe conectarse al sistema para usar esta pantalla.';
    return e.error?.message ?? 'No se pudo conectar con el servidor.';
  }
  private mostrar(id: string) { bootstrap.Modal.getOrCreateInstance(document.getElementById(id)).show(); }
  private ocultar(id: string) { bootstrap.Modal.getOrCreateInstance(document.getElementById(id)).hide(); }
  nombreCompleto(p: Persona) { return `${p.ap ?? ''} ${p.am ?? ''} ${p.nombre}`.trim(); }
  urlFoto(p: Persona) { return this.svc.urlFoto(p.foto!); }

  cargar() {
    this.svc.listar().subscribe({
      next: (p: Persona[]) => { this.personas.set(p); this.errorMsg.set(''); },
      error: (e: any) => this.errorMsg.set(this.msg(e)),
    });
  }

  aplicarFiltro(v: string) { this.filtro.set(v); this.pagina.set(1); }
  cambiarEstado(v: '1' | '0' | 'T') { this.estado.set(v); this.pagina.set(1); }
  cambiarTipo(v: string) { this.tipo.set(v as 'T' | 'A' | 'P'); this.pagina.set(1); }

  get telefonos() { return this.form.controls.telefonos; }
  agregarTelefono(v = '') {
    this.telefonos.push(new FormControl<string>(v, { nonNullable: true, validators: [Validators.maxLength(20)] }));
  }
  quitarTelefono(i: number) { this.telefonos.removeAt(i); }

  onFoto(ev: Event) {
    const f = (ev.target as HTMLInputElement).files?.[0] ?? null;
    this.archivoFoto = f;
    this.nombreArchivo.set(f?.name ?? '');
  }

  abrirNuevo() {
    this.editando.set(null);
    this.form.reset({ cedula: null, nombre: '', ap: '', am: '', genero: '', tipoper: '' });
    this.telefonos.clear();
    this.archivoFoto = null; this.nombreArchivo.set(''); this.errorModal.set('');
    this.mostrar('personaModal');
  }

  abrirEditar(p: Persona) {
    this.editando.set(p);
    this.form.reset({ cedula: p.cedula ?? null, nombre: p.nombre, ap: p.ap ?? '', am: p.am ?? '',
      genero: p.genero, tipoper: p.tipoper });
    this.telefonos.clear();
    p.telefonos.forEach((t: string) => this.agregarTelefono(t));
    this.archivoFoto = null; this.nombreArchivo.set(p.foto ?? ''); this.errorModal.set('');
    this.mostrar('personaModal');
  }

  async guardar() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const p = this.editando();
    const ok = await this.confirmacion.preguntar(
      p ? 'Seguro de Modificar los Datos de la Persona ?' : 'Seguro de Guardar los Datos de la Persona ?');
    if (!ok) return;
    const v = this.form.getRawValue();
    const body = {
      cedula: v.cedula ?? null, nombre: v.nombre.trim(), ap: v.ap.trim(), am: v.am.trim(),
      genero: v.genero, tipoper: v.tipoper,
      telefonos: v.telefonos.map((t: string) => t.trim()).filter((t: string) => t),
    };
    const obs = p ? this.svc.modificar(p.codper, body) : this.svc.crear(body);
    obs.subscribe({
      next: (r: Persona) => {
        if (this.archivoFoto) {
          this.svc.subirFoto(r.codper, this.archivoFoto).subscribe({
            next: () => this.terminar('personaModal'),
            error: (e: any) => { this.errorModal.set(this.msg(e)); this.cargar(); },
          });
        } else this.terminar('personaModal');
      },
      error: (e: any) => this.errorModal.set(this.msg(e)),
    });
  }

  private terminar(modal: string) { this.ocultar(modal); this.cargar(); }

  async eliminar(p: Persona) {
    if (!(await this.confirmacion.preguntar('Seguro de Eliminar Datos de la Persona ?'))) return;
    this.svc.eliminar(p.codper).subscribe({ next: () => this.cargar(), error: (e: any) => this.errorMsg.set(this.msg(e)) });
  }
  async habilitar(p: Persona) {
    if (!(await this.confirmacion.preguntar('Seguro de Habilitar a la Persona ?'))) return;
    this.svc.habilitar(p.codper).subscribe({ next: () => this.cargar(), error: (e: any) => this.errorMsg.set(this.msg(e)) });
  }

  abrirAcceso(p: Persona) {
    this.accesoDe.set(p);
    this.errorAcceso.set('');
    this.accesoForm.reset({ login: p.login ?? '', password: '', repetir: '' });
    if (p.tieneAcceso) this.accesoForm.controls.login.disable();
    else this.accesoForm.controls.login.enable();
    this.mostrar('accesoModal');
  }

  async guardarAcceso() {
    const p = this.accesoDe()!;
    if (this.accesoForm.invalid) { this.accesoForm.markAllAsTouched(); return; }
    const v = this.accesoForm.getRawValue();
    if (v.password !== v.repetir) { this.errorAcceso.set('Los passwords no coinciden'); return; }
    const ok = await this.confirmacion.preguntar(
      p.tieneAcceso ? 'Seguro de Modificar los Datos de Acceso ?' : 'Seguro de Guardar los Datos de Acceso ?');
    if (!ok) return;
    const obs = p.tieneAcceso ? this.svc.modificarAcceso(p.codper, v) : this.svc.asignarAcceso(p.codper, v);
    obs.subscribe({ next: () => this.terminar('accesoModal'), error: (e: any) => this.errorAcceso.set(this.msg(e)) });
  }

  ver(p: Persona) { this.detalle.set(p); this.mostrar('detalleModal'); }
  imprimir() { window.print(); }
}