import { Component, ElementRef, HostListener, computed, inject, output, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '@modules/auth/services/auth.service';
import { DialogService } from '@shared/core/services/dialog.service';
import { ROL_ETIQUETA } from '@shared/models/constants.model';
import { BotonDaltonismoComponent } from '@shared/widgets/boton-daltonismo/boton-daltonismo.component';
import { IconComponent } from '@shared/widgets/icon/icon.component';

@Component({
  selector: 'app-header',
  imports: [IconComponent, BotonDaltonismoComponent],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
})
export class HeaderComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly dialog = inject(DialogService);
  private readonly elemento = inject(ElementRef);

  readonly alternarMenu = output<void>();
  readonly desplegado = signal(false);
  readonly usuario = this.auth.sesion;
  readonly nombre = this.auth.nombreCompleto;
  readonly rol = computed(() => {
    const usuario = this.usuario();
    return usuario ? ROL_ETIQUETA[usuario.rol] : '';
  });

  @HostListener('document:click', ['$event.target'])
  alHacerClic(objetivo: EventTarget | null): void {
    if (this.desplegado() && !this.elemento.nativeElement.contains(objetivo)) {
      this.desplegado.set(false);
    }
  }

  async salir(): Promise<void> {
    this.desplegado.set(false);
    const confirmado = await this.dialog.confirmar('¿Cerrar sesión?', 'Tendrá que ingresar sus credenciales nuevamente para continuar.', 'Cerrar sesión');
    if (confirmado) {
      this.auth.cerrarSesion();
      this.router.navigateByUrl('/auth/login');
    }
  }
}
