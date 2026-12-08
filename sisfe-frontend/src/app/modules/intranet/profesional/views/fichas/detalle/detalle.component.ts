import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { EmptyStateComponent } from '@shared/components/empty-state/empty-state.component';
import { EvaluacionResumenComponent } from '@shared/components/evaluacion-resumen/evaluacion-resumen.component';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { RiskBadgeComponent } from '@shared/components/risk-badge/risk-badge.component';
import { StatCardComponent } from '@shared/components/stat-card/stat-card.component';
import { FechaPipe } from '@shared/core/pipes/fecha.pipe';
import { extraerApiError } from '@shared/utils/http.utils';
import { IconComponent } from '@shared/widgets/icon/icon.component';
import { FichaDetalle, RespuestaDetalle } from '../../../models/ficha.model';
import { FichaService } from '../../../services/ficha.service';

interface GrupoRespuestas {
  titulo: string;
  obtenido: number;
  maximo: number;
  respuestas: RespuestaDetalle[];
}

@Component({
  selector: 'app-ficha-detalle',
  imports: [RouterLink, PageHeaderComponent, StatCardComponent, RiskBadgeComponent, EvaluacionResumenComponent, EmptyStateComponent, IconComponent, FechaPipe],
  templateUrl: './detalle.component.html',
  styleUrl: './detalle.component.scss',
})
export class FichaDetalleComponent implements OnInit {
  private readonly fichaService = inject(FichaService);

  readonly id = input.required<string>();
  readonly rutaRetorno = input('/profesional/inicio');

  readonly ficha = signal<FichaDetalle | null>(null);
  readonly error = signal('');

  readonly nombre = computed(() => {
    const estudiante = this.ficha()?.estudiante;
    return estudiante ? `${estudiante.nombres ?? ''} ${estudiante.apellidos ?? ''}`.trim() : '';
  });

  readonly ingresoFamiliar = computed(() =>
    (this.ficha()?.integrantes ?? []).reduce((total, integrante) => total + (Number(integrante.ingresos) || 0), 0),
  );

  readonly grupos = computed<GrupoRespuestas[]>(() => {
    const mapa = new Map<string, GrupoRespuestas>();
    (this.ficha()?.detalleRespuestas ?? []).forEach((respuesta) => {
      const clave = `${respuesta.letra}. ${respuesta.dimension}`;
      const grupo = mapa.get(clave) ?? { titulo: clave, obtenido: 0, maximo: 0, respuestas: [] };
      grupo.obtenido += respuesta.puntaje;
      grupo.maximo += respuesta.puntajeMaximo;
      grupo.respuestas.push(respuesta);
      mapa.set(clave, grupo);
    });
    return [...mapa.values()];
  });

  ngOnInit(): void {
    this.fichaService.obtener(Number(this.id())).subscribe({
      next: (ficha) => this.ficha.set(ficha),
      error: (error) => this.error.set(extraerApiError(error).mensaje),
    });
  }

  imprimir(): void {
    window.print();
  }
}
