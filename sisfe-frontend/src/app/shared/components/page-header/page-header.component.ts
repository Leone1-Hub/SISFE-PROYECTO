import { Component, input } from '@angular/core';

@Component({
  selector: 'app-page-header',
  templateUrl: './page-header.component.html',
  styleUrl: './page-header.component.scss',
})
export class PageHeaderComponent {
  readonly titulo = input.required<string>();
  readonly subtitulo = input('');
  readonly etiqueta = input('');
}
