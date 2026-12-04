import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ConfirmacionService {
  visible = signal(false);
  mensaje = signal('');
  private resolver?: (ok: boolean) => void;

  preguntar(mensaje: string): Promise<boolean> {
    this.mensaje.set(mensaje);
    this.visible.set(true);
    return new Promise<boolean>(r => (this.resolver = r));
  }

  responder(ok: boolean) {
    this.visible.set(false);
    this.resolver?.(ok);
    this.resolver = undefined;
  }
}