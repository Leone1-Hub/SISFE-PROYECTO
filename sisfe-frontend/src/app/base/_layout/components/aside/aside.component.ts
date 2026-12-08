import { Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '@modules/auth/services/auth.service';
import { IconComponent } from '@shared/widgets/icon/icon.component';
import { MENU } from '../../../_config/menu.config';

@Component({
  selector: 'app-aside',
  imports: [RouterLink, RouterLinkActive, IconComponent],
  templateUrl: './aside.component.html',
  styleUrl: './aside.component.scss',
})
export class AsideComponent {
  private readonly auth = inject(AuthService);
  readonly grupos = computed(() => {
    const usuario = this.auth.sesion();
    return usuario ? MENU[usuario.rol] : [];
  });
}
