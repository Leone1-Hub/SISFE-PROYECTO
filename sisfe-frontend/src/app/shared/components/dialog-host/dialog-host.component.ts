import { Component, HostListener, inject } from '@angular/core';
import { DialogService, TipoDialogo } from '@shared/core/services/dialog.service';
import { IconComponent } from '@shared/widgets/icon/icon.component';
import { NombreIcono } from '@shared/widgets/icon/iconos';

@Component({
  selector: 'app-dialog-host',
  imports: [IconComponent],
  templateUrl: './dialog-host.component.html',
  styleUrl: './dialog-host.component.scss',
})
export class DialogHostComponent {
  readonly dialog = inject(DialogService);

  readonly iconos: Record<TipoDialogo, NombreIcono> = {
    exito: 'check',
    error: 'alerta',
    pregunta: 'ayuda',
    eliminar: 'eliminar',
  };

  @HostListener('document:keydown.escape')
  alEscape(): void {
    if (this.dialog.activo()) {
      this.dialog.cerrar('cancelar');
    }
  }
}
