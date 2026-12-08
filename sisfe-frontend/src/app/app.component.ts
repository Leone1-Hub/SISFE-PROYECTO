import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AccesibilidadService } from '@shared/core/services/accesibilidad.service';
import { DialogHostComponent } from '@shared/components/dialog-host/dialog-host.component';
import { LoaderBarComponent } from '@shared/components/loader-bar/loader-bar.component';
import { ToastHostComponent } from '@shared/components/toast-host/toast-host.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, DialogHostComponent, ToastHostComponent, LoaderBarComponent],
  templateUrl: './app.component.html',
})
export class AppComponent {
  // Aplica la preferencia de modo daltonismo guardada desde el primer render
  private readonly accesibilidad = inject(AccesibilidadService);
}
