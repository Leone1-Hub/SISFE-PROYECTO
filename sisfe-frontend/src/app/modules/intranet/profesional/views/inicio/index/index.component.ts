import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '@modules/auth/services/auth.service';
import { BaseListComponent } from '@shared/components/base/base-list.component';
import { FichasTableComponent } from '@shared/components/fichas-table/fichas-table.component';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { StatCardComponent, TonoStat } from '@shared/components/stat-card/stat-card.component';
import { NIVELES_RIESGO, NivelRiesgo } from '@shared/models/constants.model';
import { FichaResumen } from '@shared/models/evaluacion.model';
import { descargarBlob, nombreArchivo } from '@shared/utils/archivo.utils';
import { extraerApiError } from '@shared/utils/http.utils';
import { contarPor } from '@shared/utils/texto.utils';
import { IconComponent } from '@shared/widgets/icon/icon.component';
import { SearchBoxComponent } from '@shared/widgets/search-box/search-box.component';
import { FichaService } from '../../../services/ficha.service';

const TONOS: Record<NivelRiesgo, TonoStat> = {
  BAJO: 'bajo',
  MODERADO: 'moderado',
  SEVERO: 'severo',
  CRITICO: 'critico',
};

@Component({
  selector: 'app-inicio-index',
  imports: [FormsModule, RouterLink, PageHeaderComponent, StatCardComponent, FichasTableComponent, SearchBoxComponent, IconComponent],
  templateUrl: './index.component.html',
})
export class InicioIndexComponent extends BaseListComponent<FichaResumen> {
  private readonly fichaService = inject(FichaService);
  readonly auth = inject(AuthService);

  readonly niveles = NIVELES_RIESGO;
  readonly tonos = TONOS;
  readonly filtro = signal('');
  readonly exportando = signal(false);
  readonly pendientes = computed(() => contarPor(this.items(), (f) => f.estado === 'PENDIENTE'));

  protected consultar() {
    return this.fichaService.listar();
  }

  protected camposBusqueda(ficha: FichaResumen) {
    return [ficha.estudiante, ficha.dni, ficha.institucion];
  }

  protected override filtroAdicional(ficha: FichaResumen): boolean {
    const filtro = this.filtro();
    if (!filtro) {
      return true;
    }
    return filtro === 'PENDIENTE' ? ficha.estado === 'PENDIENTE' : ficha.nivelRiesgo === filtro;
  }

  contar(nivel: NivelRiesgo): number {
    return contarPor(this.items(), (f) => f.nivelRiesgo === nivel);
  }

  exportar(): void {
    this.exportando.set(true);
    this.fichaService.exportar({ filtro: this.filtro(), texto: this.texto() }).subscribe({
      next: (respuesta) => {
        descargarBlob(respuesta.body as Blob, nombreArchivo(respuesta, 'Reporte_Fichas.xlsx'));
        this.toast.exito('Reporte exportado correctamente');
        this.exportando.set(false);
      },
      error: (error) => {
        this.toast.error(extraerApiError(error).mensaje);
        this.exportando.set(false);
      },
    });
  }

  descartar(ficha: FichaResumen): void {
    this.eliminarConConfirmacion({
      titulo: '¿Descartar el borrador?',
      mensaje: `Se eliminará la ficha en borrador de ${ficha.estudiante || 'este estudiante'}.`,
      exito: 'Borrador descartado',
      peticion: () => this.fichaService.eliminar(ficha.id),
    });
  }
}
