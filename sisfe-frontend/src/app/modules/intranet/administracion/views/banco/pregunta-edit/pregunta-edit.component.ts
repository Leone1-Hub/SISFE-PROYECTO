import { Component, inject, input } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { BaseFormComponent } from '@shared/components/base/base-form.component';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { Alternativa, Pregunta, PreguntaRequest } from '@shared/models/banco.model';
import { ALTERNATIVAS_FRECUENCIA } from '@shared/models/constants.model';
import { DimensionService } from '@shared/services/dimension.service';
import { Validadores } from '@shared/utils/form.utils';
import { FormFieldComponent } from '@shared/widgets/form-field/form-field.component';
import { IconComponent } from '@shared/widgets/icon/icon.component';
import { Observable } from 'rxjs';
import { PreguntaService } from '../../../services/pregunta.service';

const MINIMO_ALTERNATIVAS = 2;

@Component({
  selector: 'app-pregunta-edit',
  imports: [ReactiveFormsModule, RouterLink, PageHeaderComponent, FormFieldComponent, IconComponent],
  templateUrl: './pregunta-edit.component.html',
  styleUrl: './pregunta-edit.component.scss',
})
export class PreguntaEditComponent extends BaseFormComponent<Pregunta> {
  private readonly preguntaService = inject(PreguntaService);
  private readonly fb = inject(FormBuilder).nonNullable;

  protected readonly rutaListado = '/admin/banco';
  readonly minimo = MINIMO_ALTERNATIVAS;
  readonly dimension = input<string>();
  readonly dimensiones = toSignal(inject(DimensionService).listar(), { initialValue: [] });

  readonly form = this.fb.group({
    dimensionId: [0, [Validators.required, Validators.min(1)]],
    enunciado: ['', Validadores.texto(300)],
    alternativas: this.fb.array<FormGroup>([]),
  });

  get alternativas(): FormArray<FormGroup> {
    return this.form.controls.alternativas;
  }

  override ngOnInit(): void {
    super.ngOnInit();
    if (!this.esEdicion) {
      ALTERNATIVAS_FRECUENCIA.forEach((alternativa) => this.agregar(alternativa));
      const dimensionInicial = Number(this.dimension());
      if (dimensionInicial) {
        this.form.controls.dimensionId.setValue(dimensionInicial);
      }
    }
  }

  maximo(): number {
    return Math.max(0, ...this.alternativas.controls.map((grupo) => Number(grupo.value['puntaje']) || 0));
  }

  agregar(alternativa: Alternativa = { texto: '', puntaje: this.alternativas.length }): void {
    this.alternativas.push(
      this.fb.group({
        texto: [alternativa.texto, Validadores.texto(200)],
        puntaje: [alternativa.puntaje, [Validators.required, Validators.min(0), Validators.max(100)]],
      }),
    );
  }

  quitar(indice: number): void {
    if (this.alternativas.length > MINIMO_ALTERNATIVAS) {
      this.alternativas.removeAt(indice);
    }
  }

  protected override consultar(id: number): Observable<Pregunta> {
    return this.preguntaService.obtener(id);
  }

  protected override alCargar(pregunta: Pregunta): void {
    this.form.patchValue({ dimensionId: pregunta.dimensionId, enunciado: pregunta.enunciado });
    this.alternativas.clear();
    pregunta.alternativas.forEach((alternativa) => this.agregar(alternativa));
  }

  guardar(): void {
    if (!this.formularioValido()) {
      return;
    }
    const valor = this.form.getRawValue();
    const datos: PreguntaRequest = {
      dimensionId: valor.dimensionId,
      enunciado: valor.enunciado.trim(),
      alternativas: valor.alternativas.map((a) => ({ texto: String(a['texto']).trim(), puntaje: Number(a['puntaje']) })),
    };
    this.enviar(this.preguntaService.guardar(this.idNumerico, datos), (pregunta) =>
      this.confirmarRegistro(`La pregunta se guardó con ${pregunta.alternativas.length} alternativas.`),
    );
  }

  protected override reiniciar(): void {
    const dimensionId = this.form.controls.dimensionId.value;
    this.form.reset({ dimensionId, enunciado: '' });
    this.alternativas.clear();
    ALTERNATIVAS_FRECUENCIA.forEach((alternativa) => this.agregar(alternativa));
  }
}
