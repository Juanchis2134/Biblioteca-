import { Component, inject } from '@angular/core';
import { GestionCatalogo } from '../gestion-catalogo/gestion-catalogo';
import { TipoService } from '../servicio/catalogo.service';

@Component({
  selector: 'app-tipos',
  imports: [GestionCatalogo],
  template: `<app-gestion-catalogo [service]="svc" titulo="Tipos de Material" tipoCatalogo="tipo" />`,
})
export class TiposComponent {
  svc = inject(TipoService);
}
