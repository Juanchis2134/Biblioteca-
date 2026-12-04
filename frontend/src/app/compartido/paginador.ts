import { Component, computed, input, model } from '@angular/core';

@Component({
  selector: 'app-paginador',
  templateUrl: './paginador.html',
})
export class Paginador {
  total = input.required<number>();
  porPagina = input.required<number>();
  pagina = model(1);

  paginas = computed(() => Math.max(1, Math.ceil(this.total() / this.porPagina())));
  numeros = computed(() => {
    const t = this.paginas(), p = this.pagina();
    let ini = Math.max(1, p - 2);
    const fin = Math.min(t, ini + 4);
    ini = Math.max(1, fin - 4);
    return Array.from({ length: fin - ini + 1 }, (_, i) => ini + i);
  });

  ir(n: number) { if (n >= 1 && n <= this.paginas()) this.pagina.set(n); }
}