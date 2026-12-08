import { Component, input } from '@angular/core';
import { AbstractControl, ReactiveFormsModule } from '@angular/forms';
import { Dimension } from '@shared/models/banco.model';
import { IconComponent } from '@shared/widgets/icon/icon.component';
import { GrupoRespuestas } from '../../../../utils/ficha-form.utils';

@Component({
  selector: 'app-dimension-paso',
  imports: [ReactiveFormsModule, IconComponent],
  templateUrl: './dimension-paso.component.html',
  styleUrl: './dimension-paso.component.scss',
})
export class DimensionPasoComponent {
  readonly dimension = input.required<Dimension>();
  readonly respuestas = input.required<GrupoRespuestas>();

  control(preguntaId: number): AbstractControl | null {
    return this.respuestas().get(String(preguntaId));
  }

  conError(preguntaId: number): boolean {
    const control = this.control(preguntaId);
    return !!control && control.invalid && control.touched;
  }

  respondidas(): number {
    return this.dimension().preguntas.filter((pregunta) => this.control(pregunta.id)?.value !== null).length;
  }
}
