import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Login } from '../login/login'; 
import { Confirmacion } from '../compartido/confirmacion';
import { AuthService } from '../servicio/auth.service';
import { ConfirmacionService } from '../servicio/confirmacion.service';
import { Menu, MenuService, Rol } from '../servicio/menu.service';
import { Persona, PersonaService } from '../servicio/persona.service';

declare const bootstrap: any;

@Component({
  selector: 'app-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Login, Confirmacion],
  templateUrl: './layout.html',
  styleUrl: './layout.css',
})
export class Layout {
  private auth = inject(AuthService);
  private menuSvc = inject(MenuService);
  private personaSvc = inject(PersonaService);
  private confirmacion = inject(ConfirmacionService);
  private router = inject(Router);

  usuario = signal<{ user: string; fecha?: string; telefonos?: number } | null>(null);
  roles = signal<Rol[]>([]);
  menus = signal<Menu[]>([]);
  perfil = signal<Persona | null>(null);

  archivoFoto: File | null = null;
  nombreArchivo = signal('');
  errorFoto = signal('');

  nombreUsuario = computed(() => {
    const p = this.perfil();
    if (p) return `${p.nombre} ${p.ap ?? ''} ${p.am ?? ''}`.trim();
    return this.usuario()?.user ?? 'Invitado';
  });
  fotoUrl = computed(() => {
    const f = this.perfil()?.foto;
    return f ? this.personaSvc.urlFoto(f) : null;
  });

  constructor() { this.cargarSesion(); }

  cargarSesion() {
  const s = this.auth.getCurrentSession('currentUser');
    this.usuario.set(s);
    if (!s) { this.roles.set([]); this.menus.set([]); this.perfil.set(null); return; }
    this.menuSvc.roles().subscribe({
      next: r => { this.roles.set(r); if (r.length) this.cambiarRol(r[0].codr); },
    });
    this.personaSvc.perfil().subscribe({ next: p => this.perfil.set(p) });
  }

  fechaLarga(f?: string): string {
    if (!f) return '';
    const meses = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio',
                   'Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
    const [anio, mes, dia] = f.split('-').map(Number);
    return `${dia} de ${meses[mes - 1]} del ${anio}`;
  }

  cambiarRol(codr: number | string) {
    this.menuSvc.menus(Number(codr)).subscribe({ next: m => this.menus.set(m) });
  }

  onLoginExitoso() {
    const el = document.getElementById('loginModal');
    if (el) bootstrap.Modal.getInstance(el)?.hide();
    document.querySelectorAll('.modal-backdrop').forEach(b => b.remove());
    document.body.classList.remove('modal-open');
    document.body.style.removeProperty('overflow');
    document.body.style.removeProperty('padding-right');
    this.cargarSesion();
    this.router.navigate(['/']);
  }

  desconectar() {
    this.auth.logout();
    this.cargarSesion();
    this.router.navigate(['/']);
  }

  onFoto(ev: Event) {
    const f = (ev.target as HTMLInputElement).files?.[0] ?? null;
    this.archivoFoto = f;
    this.nombreArchivo.set(f?.name ?? '');
  }

  async modificarFoto() {
    if (!this.archivoFoto) { this.errorFoto.set('Seleccione una imagen'); return; }
    if (!(await this.confirmacion.preguntar('Seguro de Modificar la Foto ?'))) return;
    this.personaSvc.subirFotoPerfil(this.archivoFoto).subscribe({
      next: p => {
        this.perfil.set(p);
        this.archivoFoto = null; this.nombreArchivo.set(''); this.errorFoto.set('');
        const el = document.getElementById('fotoModal');
        if (el) bootstrap.Modal.getInstance(el)?.hide();
      },
      error: e => this.errorFoto.set(e.error?.message ?? 'No se pudo subir la foto'),
    });
  }
}