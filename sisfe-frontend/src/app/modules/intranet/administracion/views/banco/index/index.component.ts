import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BaseListComponent } from '@shared/components/base/base-list.component';
import { EmptyStateComponent } from '@shared/components/empty-state/empty-state.component';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { Dimension, Pregunta } from '@shared/models/banco.model';
import { DimensionService } from '@shared/services/dimension.service';
import { IconComponent } from '@shared/widgets/icon/icon.component';
import { SearchBoxComponent } from '@shared/widgets/search-box/search-box.component';
import { PreguntaService } from '../../../services/pregunta.service';

@Component({
  selector: 'app-banco-index',
  imports: [RouterLink, PageHeaderComponent, SearchBoxComponent, EmptyStateComponent, IconComponent],
  templateUrl: './index.component.html',
  styleUrl: './index.component.scss',
})
export class BancoIndexComponent extends BaseListComponent<Dimension> {
  private readonly dimensionService = inject(DimensionService);
  private readonly preguntaService = inject(PreguntaService);

  readonly colapsadas = signal<Set<number>>(new Set());
  readonly totalPreguntas = computed(() => this.items().reduce((total, d) => total + d.preguntas.length, 0));

  protected consultar() {
    return this.dimensionService.listar();
  }

  protected camposBusqueda(dimension: Dimension) {
    return [dimension.nombre, dimension.descripcion, ...dimension.preguntas.map((p) => p.enunciado)];
  }

  alternar(id: number): void {
    this.colapsadas.update((actual) => {
      const nuevo = new Set(actual);
      if (nuevo.has(id)) {
        nuevo.delete(id);
      } else {
        nuevo.add(id);
      }
      return nuevo;
    });
  }

  eliminarDimension(dimension: Dimension): void {
    this.eliminarConConfirmacion({
      titulo: `¿Eliminar la dimensión ${dimension.nombre}?`,
      mensaje: `Se eliminarán también sus ${dimension.preguntas.length} preguntas y alternativas.`,
      detalle: 'Las fichas ya finalizadas conservan sus respuestas. Esta acción no se puede deshacer.',
      exito: 'Dimensión eliminada correctamente',
      peticion: () => this.dimensionService.eliminar(dimension.id),
    });
  }

  eliminarPregunta(pregunta: Pregunta): void {
    this.eliminarConConfirmacion({
      titulo: '¿Eliminar la pregunta?',
      mensaje: `«${pregunta.enunciado}» y sus ${pregunta.alternativas.length} alternativas se eliminarán del banco.`,
      exito: 'Pregunta eliminada correctamente',
      peticion: () => this.preguntaService.eliminar(pregunta.id),
    });
  }
}
