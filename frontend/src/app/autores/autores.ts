import { Component, inject } from '@angular/core';
import { GestionCatalogo } from '../gestion-catalogo/gestion-catalogo';
import { AutorService } from '../servicio/catalogo.service';

@Component({
  selector: 'app-autores',
  imports: [GestionCatalogo],
  template: `<app-gestion-catalogo [service]="svc" titulo="Autores" tipoCatalogo="autor" />`,
})
export class AutoresComponent {
  svc = inject(AutorService);
}