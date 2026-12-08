import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { FichasTableComponent } from '@shared/components/fichas-table/fichas-table.component';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { RiskDistributionComponent } from '@shared/components/risk-distribution/risk-distribution.component';
import { StatCardComponent } from '@shared/components/stat-card/stat-card.component';
import { EvaluacionService } from '@shared/services/evaluacion.service';
import { IconComponent } from '@shared/widgets/icon/icon.component';

@Component({
  selector: 'app-panel-index',
  imports: [RouterLink, PageHeaderComponent, StatCardComponent, RiskDistributionComponent, FichasTableComponent, IconComponent],
  templateUrl: './index.component.html',
  styleUrl: './index.component.scss',
})
export class PanelIndexComponent {
  readonly resumen = toSignal(inject(EvaluacionService).dashboard());
}
