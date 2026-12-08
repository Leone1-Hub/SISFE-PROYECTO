import { Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FechaPipe } from '@shared/core/pipes/fecha.pipe';
import { FichaResumen } from '@shared/models/evaluacion.model';
import { IconComponent } from '@shared/widgets/icon/icon.component';
import { EmptyStateComponent } from '../empty-state/empty-state.component';
import { RiskBadgeComponent } from '../risk-badge/risk-badge.component';

@Component({
  selector: 'app-fichas-table',
  imports: [RouterLink, FechaPipe, IconComponent, RiskBadgeComponent, EmptyStateComponent],
  templateUrl: './fichas-table.component.html',
  styleUrl: './fichas-table.component.scss',
})
export class FichasTableComponent {
  readonly fichas = input.required<FichaResumen[]>();
  readonly rutaBase = input.required<string>();
  readonly mostrarProfesional = input(false);
  readonly editable = input(false);
  readonly mensajeVacio = input('No hay fichas que coincidan con los filtros.');
  readonly descartar = output<FichaResumen>();
}
