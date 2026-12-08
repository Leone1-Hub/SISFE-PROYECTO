import { Directive, ElementRef, HostListener, inject } from '@angular/core';
import { NgControl } from '@angular/forms';

@Directive({
  selector: 'input[appSoloNumeros]',
  host: { inputmode: 'numeric' },
})
export class SoloNumerosDirective {
  private readonly elemento = inject<ElementRef<HTMLInputElement>>(ElementRef);
  private readonly control = inject(NgControl, { optional: true, self: true });

  @HostListener('input')
  alEscribir(): void {
    const actual = this.elemento.nativeElement.value;
    const limpio = actual.replace(/\D/g, '');
    if (limpio !== actual) {
      this.elemento.nativeElement.value = limpio;
      this.control?.control?.setValue(limpio);
    }
  }
}
