import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BaseListComponent } from '@shared/components/base/base-list.component';
import { EmptyStateComponent } from '@shared/components/empty-state/empty-state.component';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { Institucion } from '@shared/models/institucion.model';
import { InstitucionService } from '@shared/services/institucion.service';
import { IconComponent } from '@shared/widgets/icon/icon.component';
import { SearchBoxComponent } from '@shared/widgets/search-box/search-box.component';

@Component({
  selector: 'app-instituciones-index',
  imports: [RouterLink, PageHeaderComponent, SearchBoxComponent, EmptyStateComponent, IconComponent],
  templateUrl: './index.component.html',
})
export class InstitucionesIndexComponent extends BaseListComponent<Institucion> {
  private readonly institucionService = inject(InstitucionService);

  protected consultar() {
    return this.institucionService.listar();
  }

  protected camposBusqueda(institucion: Institucion) {
    return [institucion.codigoModular, institucion.nombre];
  }

  eliminar(institucion: Institucion): void {
    this.eliminarConConfirmacion({
      titulo: `¿Eliminar ${institucion.codigoModular}?`,
      mensaje: `Se eliminará la institución ${institucion.nombre}.`,
      exito: 'Institución eliminada correctamente',
      peticion: () => this.institucionService.eliminar(institucion.id),
    });
  }
}
