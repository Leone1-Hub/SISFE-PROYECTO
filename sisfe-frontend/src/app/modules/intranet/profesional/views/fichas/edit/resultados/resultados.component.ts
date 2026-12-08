import { Component, computed, input, output } from '@angular/core';
import { EvaluacionResumenComponent } from '@shared/components/evaluacion-resumen/evaluacion-resumen.component';
import { RiskBadgeComponent } from '@shared/components/risk-badge/risk-badge.component';
import { Evaluacion, RangoRiesgo } from '@shared/models/evaluacion.model';

@Component({
  selector: 'app-resultados',
  imports: [EvaluacionResumenComponent, RiskBadgeComponent],
  templateUrl: './resultados.component.html',
  styleUrl: './resultados.component.scss',
})
export class ResultadosComponent {
  readonly evaluacion = input<Evaluacion | null>(null);
  readonly rangos = input.required<RangoRiesgo[]>();
  readonly editar = output<number>();

  readonly escala = computed(() => [...this.rangos()].reverse());
}
