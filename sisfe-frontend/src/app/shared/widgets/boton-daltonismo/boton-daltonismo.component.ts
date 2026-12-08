import { Component, inject, input } from '@angular/core';
import { AccesibilidadService } from '@shared/core/services/accesibilidad.service';
import { IconComponent } from '@shared/widgets/icon/icon.component';

@Component({
  selector: 'app-boton-daltonismo',
  imports: [IconComponent],
  templateUrl: './boton-daltonismo.component.html',
  styleUrl: './boton-daltonismo.component.scss',
  host: { '[class.oscuro]': 'oscuro()' },
})
export class BotonDaltonismoComponent {
  readonly accesibilidad = inject(AccesibilidadService);
  readonly oscuro = input(false);
}
