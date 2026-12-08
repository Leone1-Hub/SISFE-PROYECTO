import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BaseListComponent } from '@shared/components/base/base-list.component';
import { EmptyStateComponent } from '@shared/components/empty-state/empty-state.component';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { ROLES, ROL_ETIQUETA, Rol } from '@shared/models/constants.model';
import { extraerApiError } from '@shared/utils/http.utils';
import { contarPor } from '@shared/utils/texto.utils';
import { IconComponent } from '@shared/widgets/icon/icon.component';
import { SearchBoxComponent } from '@shared/widgets/search-box/search-box.component';
import { Usuario } from '../../../models/usuario.model';
import { UsuarioService } from '../../../services/usuario.service';

@Component({
  selector: 'app-usuarios-index',
  imports: [RouterLink, PageHeaderComponent, SearchBoxComponent, EmptyStateComponent, IconComponent],
  templateUrl: './index.component.html',
})
export class UsuariosIndexComponent extends BaseListComponent<Usuario> {
  private readonly usuarioService = inject(UsuarioService);

  readonly roles: Rol[] = [ROLES.PROFESIONAL, ROLES.ADMINISTRADOR];
  readonly etiquetas = ROL_ETIQUETA;
  readonly rol = signal<Rol>(ROLES.PROFESIONAL);

  protected consultar() {
    return this.usuarioService.listar();
  }

  protected camposBusqueda(usuario: Usuario) {
    return [usuario.nombreCompleto, usuario.dni, usuario.correo];
  }

  protected override filtroAdicional(usuario: Usuario): boolean {
    return usuario.rol === this.rol();
  }

  contar(rol: Rol): number {
    return contarPor(this.items(), (usuario) => usuario.rol === rol);
  }

  async alternarEstado(usuario: Usuario): Promise<void> {
    const activar = !usuario.activo;
    const confirmado = await this.dialog.confirmar(
      activar ? `¿Activar a ${usuario.nombres}?` : `¿Desactivar a ${usuario.nombres}?`,
      activar ? 'El usuario podrá ingresar nuevamente al sistema.' : 'El usuario no podrá ingresar al sistema, pero se conservará su historial.',
      activar ? 'Sí, activar' : 'Sí, desactivar',
    );
    if (!confirmado) {
      return;
    }
    this.usuarioService.cambiarEstado(usuario.id, activar).subscribe({
      next: (actualizado) => {
        this.items.update((lista) => lista.map((u) => (u.id === actualizado.id ? actualizado : u)));
        this.toast.exito(activar ? 'Usuario activado' : 'Usuario desactivado');
      },
      error: (error) => this.dialog.error('No se pudo actualizar', extraerApiError(error).mensaje, 'Entendido'),
    });
  }

  eliminar(usuario: Usuario): void {
    this.eliminarConConfirmacion({
      titulo: `¿Eliminar a ${usuario.nombres}?`,
      mensaje: `${usuario.nombreCompleto} perderá el acceso al sistema.`,
      exito: 'Usuario eliminado correctamente',
      peticion: () => this.usuarioService.eliminar(usuario.id),
    });
  }
}
