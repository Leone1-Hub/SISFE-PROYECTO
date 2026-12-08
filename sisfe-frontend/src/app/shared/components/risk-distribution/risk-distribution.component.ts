import { Component, input } from '@angular/core';
import { ConteoNivel } from '@shared/models/evaluacion.model';
import { RiskBadgeComponent } from '../risk-badge/risk-badge.component';

@Component({
  selector: 'app-risk-distribution',
  imports: [RiskBadgeComponent],
  templateUrl: './risk-distribution.component.html',
  styleUrl: './risk-distribution.component.scss',
})
export class RiskDistributionComponent {
  readonly niveles = input.required<ConteoNivel[]>();
}
