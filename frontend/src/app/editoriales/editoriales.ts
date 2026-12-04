import { Component, inject } from '@angular/core';
import { GestionCatalogo } from '../gestion-catalogo/gestion-catalogo';
import { EditorialService } from '../servicio/catalogo.service';

@Component({
  selector: 'app-editoriales',
  imports: [GestionCatalogo],
  template: `<app-gestion-catalogo [service]="svc" titulo="Editoriales" tipoCatalogo="editorial" />`,
})
export class EditorialesComponent {
  svc = inject(EditorialService);
}