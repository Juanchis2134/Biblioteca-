import { Component, EventEmitter, Output, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../servicio/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {
  private readonly authService = inject(AuthService);
  @Output() loginExitoso = new EventEmitter();

  protected cargando = signal(false);
  protected errorMsg = signal('');
  regForm: FormGroup;

  constructor() {
    this.regForm = new FormGroup({
      username: new FormControl('', [Validators.required]),
      password: new FormControl('', [Validators.required]),
    });
  }

  ingresar(): void {
    if (this.regForm.invalid) return;
    this.cargando.set(true);
    this.errorMsg.set('');

    const { username, password } = this.regForm.value;

    this.authService.login(username, password).subscribe({
      next: (respuesta: any) => {
        this.cargando.set(false);

        // Genera la fecha actual (dd/MM/yyyy) directo en TypeScript sin fallos
        const fechaActual = new Date().toLocaleDateString('es-ES');
        console.log('Token:', respuesta.token, '(' + fechaActual + ')');

        this.authService.setCurrentSession('currentUser', respuesta);
        this.regForm.reset();
        this.loginExitoso.emit();
      },
      error: (err) => {
        this.cargando.set(false);
        const mensaje = err.error?.message || 'Usuario o contraseña incorrectos.';

        console.error('Error de autenticación:', mensaje, err);
        this.errorMsg.set(mensaje);
      }
    });
  }
}