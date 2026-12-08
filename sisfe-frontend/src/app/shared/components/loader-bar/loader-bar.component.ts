import { Component, inject } from '@angular/core';
import { LoadingService } from '@shared/core/services/loading.service';

@Component({
  selector: 'app-loader-bar',
  templateUrl: './loader-bar.component.html',
  styleUrl: './loader-bar.component.scss',
})
export class LoaderBarComponent {
  readonly loading = inject(LoadingService);
}
