import { Component, computed, input } from '@angular/core';
import { NIVELES_RIESGO, NivelRiesgo } from '@shared/models/constants.model';

@Component({
  selector: 'app-risk-badge',
  templateUrl: './risk-badge.component.html',
  styleUrl: './risk-badge.component.scss',
  host: { '[class]': 'clase()' },
})
export class RiskBadgeComponent {
  readonly nivel = input<NivelRiesgo | null | undefined>(null);
  readonly prefijo = input(false);

  readonly clase = computed(() => (this.nivel() ? `nivel-${this.nivel()}` : 'pendiente'));
  readonly texto = computed(() => {
    const etiqueta = NIVELES_RIESGO.find((n) => n.valor === this.nivel())?.etiqueta;
    if (!etiqueta) {
      return 'Pendiente';
    }
    return this.prefijo() ? `Riesgo ${etiqueta.toLowerCase()}` : etiqueta;
  });
}
