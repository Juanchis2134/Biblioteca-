import { Routes } from '@angular/router';
import { Layout } from './layout/layout';
import { GestionUsuarios } from './gestion-usuarios/gestion-usuarios';
import { AreasComponent } from './areas/areas';
import { EditorialesComponent } from './editoriales/editoriales';
import { TiposComponent } from './tipos/tipos';
import { AutoresComponent } from './autores/autores';
import { GestionTextos } from './gestion-textos/gestion-textos';
import { GestionEjemplares } from './gestion-ejemplares/gestion-ejemplares';
import { RolesComponent } from './roles/roles';
import { MenusComponent } from './menus/menus';
import { Asignar } from './asignar/asignar';
import { Busqueda } from './busqueda/busqueda';
import { GestionPrestamos } from './gestion-prestamos/gestion-prestamos';
import { GestionDevoluciones } from './gestion-devoluciones/gestion-devoluciones';
import { AnulacionDevoluciones } from './anulacion-devoluciones/anulacion-devoluciones';

export const routes: Routes = [
  {
    path: '',
    component: Layout,
    children: [
      { path: '', component: Busqueda, pathMatch: 'full' },
      { path: 'asignar-procesos', component: Asignar, data: { tipo: 'menu-procesos', titulo: 'Asignación Procesos a Menú', tituloIzq: 'Lista de Menús', tituloDer: 'Lista de Procesos', colIzq: 'LISTA DE MENUS', colDer: 'LISTA DE PROCESOS' } },
      { path: 'asignar-menus', component: Asignar, data: { tipo: 'rol-menus', titulo: 'Asignación Menús a Rol', tituloIzq: 'Lista de Roles', tituloDer: 'Lista de Menús', colIzq: 'LISTA DE ROLES', colDer: 'LISTA DE MENUS' } },
      { path: 'asignar-roles', component: Asignar, data: { tipo: 'usuario-roles', titulo: 'Asignación Roles a Usuario', tituloIzq: 'Lista de Usuarios', tituloDer: 'Lista de Roles', colIzq: 'LISTA DE USUARIOS', colDer: 'LISTA DE ROLES' } },
      { path: 'usuarios', component: GestionUsuarios },
      { path: 'areas', component: AreasComponent },
      { path: 'editoriales', component: EditorialesComponent },
      { path: 'tipos', component: TiposComponent },
      { path: 'autores', component: AutoresComponent },
      { path: 'textos', component: GestionTextos },
      { path: 'ejemplares', component: GestionEjemplares },
      { path: 'prestamos', component: GestionPrestamos },
      { path: 'roles', component: RolesComponent },
      { path: 'menus', component: MenusComponent },
      { path: 'devoluciones', component: GestionDevoluciones },
      { path: 'anulacion-devoluciones', component: AnulacionDevoluciones },
    ]
  },
  { path: '**', redirectTo: '' }
];