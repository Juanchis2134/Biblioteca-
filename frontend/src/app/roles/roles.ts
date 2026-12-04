import { Component, inject } from '@angular/core';
import { GestionCatalogo } from '../gestion-catalogo/gestion-catalogo';
import { RolService } from '../servicio/catalogo.service';

@Component({
  selector: 'app-roles',
  imports: [GestionCatalogo],
  template: `<app-gestion-catalogo [service]="svc" titulo="Roles" tipoCatalogo="rol" />`,
})
export class RolesComponent {
  svc = inject(RolService);
}
