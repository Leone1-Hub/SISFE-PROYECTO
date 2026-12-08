import { Component, inject } from '@angular/core';
import { ToastService } from '@shared/core/services/toast.service';
import { IconComponent } from '@shared/widgets/icon/icon.component';

@Component({
  selector: 'app-toast-host',
  imports: [IconComponent],
  templateUrl: './toast-host.component.html',
  styleUrl: './toast-host.component.scss',
})
export class ToastHostComponent {
  readonly toast = inject(ToastService);
}
