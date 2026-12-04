import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { IonicModule } from '@ionic/angular';
import { MiPrestamo, PrestamosService } from '../servicio/auth.service';

@Component({
  selector: 'app-prestamos',
  standalone: true,
  imports: [CommonModule, IonicModule],
  templateUrl: './prestamos.page.html',
})
export class PrestamosPage implements OnInit {
  private svc = inject(PrestamosService);
  private router = inject(Router);

  prestamos: MiPrestamo[] = [];
  usuario = JSON.parse(sessionStorage.getItem('currentUser') ?? '{}').user ?? '';
  error = '';

  ngOnInit() {
    this.svc.misPrestamos().subscribe({
      next: l => this.prestamos = l,
      error: () => this.error = 'No se pudieron cargar los préstamos.',
    });
  }

  salir() { sessionStorage.removeItem('currentUser'); this.router.navigate(['/login']); }
}
