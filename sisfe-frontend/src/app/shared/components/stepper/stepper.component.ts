import { Component, input, output } from '@angular/core';
import { IconComponent } from '@shared/widgets/icon/icon.component';

@Component({
  selector: 'app-stepper',
  imports: [IconComponent],
  templateUrl: './stepper.component.html',
  styleUrl: './stepper.component.scss',
})
export class StepperComponent {
  readonly pasos = input.required<string[]>();
  readonly actual = input.required<number>();
  readonly maximoAlcanzado = input(0);
  readonly seleccionar = output<number>();

  irA(indice: number): void {
    if (indice <= this.maximoAlcanzado() && indice !== this.actual()) {
      this.seleccionar.emit(indice);
    }
  }
}
