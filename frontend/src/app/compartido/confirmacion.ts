import { Component, inject } from '@angular/core';
import { ConfirmacionService } from '../servicio/confirmacion.service'; 

@Component({
  selector: 'app-confirmacion',
  imports: [],
  templateUrl: './confirmacion.html',
  styleUrl: './confirmacion.css',
})
export class Confirmacion {
  protected svc: ConfirmacionService = inject(ConfirmacionService);
}