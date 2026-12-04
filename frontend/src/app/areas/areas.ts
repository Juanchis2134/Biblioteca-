import { Component, inject } from '@angular/core';
import { GestionCatalogo } from '../gestion-catalogo/gestion-catalogo';
import { AreaService } from '../servicio/catalogo.service';

@Component({
  selector: 'app-areas',
  imports: [GestionCatalogo],
  template: `<app-gestion-catalogo [service]="svc" titulo="Áreas" tipoCatalogo="area" />`,
})
export class AreasComponent {
  svc = inject(AreaService);
}