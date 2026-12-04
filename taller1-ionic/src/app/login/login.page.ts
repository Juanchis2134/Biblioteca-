import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { IonicModule, ToastController } from '@ionic/angular';
import { AuthService } from '../servicio/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, IonicModule],
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
})
export class LoginPage {
  private router = inject(Router);
  private auth = inject(AuthService);
  private toast = inject(ToastController);

  login = '';
  password = '';
  cargando = false;

  ingresar() {
    if (!this.login.trim() || !this.password) {
      this.mensaje('Ingrese Login y Password');
      return;
    }
    this.cargando = true;
    this.auth.login(this.login.trim(), this.password).subscribe({
      next: r => {
        this.cargando = false;
        this.auth.guardarSesion(r);
        this.mensaje(`Bienvenido ${r.user}`);
        this.router.navigate(['/prestamos']);
      },
      error: e => {
        this.cargando = false;
        this.mensaje(e.error?.message ?? 'No se pudo conectar o credenciales incorrectas');
      },
    });
  }

  ir(ruta: string) { this.router.navigate(['/' + ruta]); }

  private async mensaje(texto: string) {
    const t = await this.toast.create({ message: texto, duration: 2500, position: 'bottom' });
    await t.present();
  }
}
