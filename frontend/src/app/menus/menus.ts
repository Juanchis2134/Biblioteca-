import { Component, inject } from '@angular/core';
import { GestionCatalogo } from '../gestion-catalogo/gestion-catalogo';
import { MenuCrudService } from '../servicio/catalogo.service';

@Component({
  selector: 'app-menus',
  imports: [GestionCatalogo],
  template: `<app-gestion-catalogo [service]="svc" titulo="Menús" tipoCatalogo="menu" />`,
})
export class MenusComponent {
  svc = inject(MenuCrudService);
}
