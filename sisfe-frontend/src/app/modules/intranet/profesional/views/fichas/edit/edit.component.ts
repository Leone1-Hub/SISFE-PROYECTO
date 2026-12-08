import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { AbstractControl, FormBuilder } from '@angular/forms';
import { Router } from '@angular/router';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { StepperComponent } from '@shared/components/stepper/stepper.component';
import { DialogService } from '@shared/core/services/dialog.service';
import { ToastService } from '@shared/core/services/toast.service';
import { Dimension } from '@shared/models/banco.model';
import { Evaluacion } from '@shared/models/evaluacion.model';
import { DimensionService } from '@shared/services/dimension.service';
import { EvaluacionService } from '@shared/services/evaluacion.service';
import { ConSalidaSegura } from '@shared/services/guards/salida-segura.guard';
import { InstitucionService } from '@shared/services/institucion.service';
import { enfocarPrimerError } from '@shared/utils/form.utils';
import { extraerApiError } from '@shared/utils/http.utils';
import { IconComponent } from '@shared/widgets/icon/icon.component';
import { finalize, firstValueFrom, forkJoin, of } from 'rxjs';
import { FichaDetalle } from '../../../models/ficha.model';
import { FichaService } from '../../../services/ficha.service';
import {
  cargarFicha,
  construirRequest,
  crearFormularioFicha,
  registrarPreguntas,
  respuestasElegidas,
} from '../../../utils/ficha-form.utils';
import { DatosGeneralesComponent } from './datos-generales/datos-generales.component';
import { DimensionPasoComponent } from './dimension-paso/dimension-paso.component';
import { EstructuraFamiliarComponent } from './estructura-familiar/estructura-familiar.component';
import { ResultadosComponent } from './resultados/resultados.component';

const PASOS_FIJOS = 2;
const RUTA_LISTADO = '/profesional/inicio';

@Component({
  selector: 'app-ficha-edit',
  imports: [
    PageHeaderComponent,
    StepperComponent,
    IconComponent,
    DatosGeneralesComponent,
    EstructuraFamiliarComponent,
    DimensionPasoComponent,
    ResultadosComponent,
  ],
  templateUrl: './edit.component.html',
  styleUrl: './edit.component.scss',
})
export class FichaEditComponent implements OnInit, ConSalidaSegura {
  private readonly fb = inject(FormBuilder).nonNullable;
  private readonly router = inject(Router);
  private readonly dialog = inject(DialogService);
  private readonly toast = inject(ToastService);
  private readonly fichaService = inject(FichaService);
  private readonly dimensionService = inject(DimensionService);

  readonly id = input<string>();
  readonly instituciones = toSignal(inject(InstitucionService).listar(), { initialValue: [] });
  readonly rangos = toSignal(inject(EvaluacionService).rangos(), { initialValue: [] });

  readonly form = crearFormularioFicha(this.fb);
  readonly dimensiones = signal<Dimension[]>([]);
  readonly paso = signal(0);
  readonly maximoAlcanzado = signal(0);
  readonly evaluacion = signal<Evaluacion | null>(null);
  readonly cargando = signal(true);
  readonly guardando = signal(false);

  private fichaId: number | null = null;
  private salidaPermitida = false;

  readonly pasos = computed(() => [
    'Datos generales',
    'Estructura familiar',
    ...this.dimensiones().map((d) => `${d.letra}. ${d.nombre}`),
    'Resultados',
  ]);
  readonly esResultados = computed(() => this.paso() === this.pasos().length - 1);
  readonly dimensionActual = computed(() =>
    this.paso() >= PASOS_FIJOS && !this.esResultados() ? this.dimensiones()[this.paso() - PASOS_FIJOS] : null,
  );
  readonly descripcion = computed(() => {
    if (this.paso() === 0) {
      return 'Datos del estudiante entrevistado';
    }
    if (this.paso() === 1) {
      return 'Miembros del hogar y su situación económica';
    }
    return this.dimensionActual()?.descripcion ?? 'Revise el desglose antes de finalizar el registro';
  });
  readonly progreso = computed(() => Math.round(((this.paso() + 1) / Math.max(this.pasos().length, 1)) * 100));

  ngOnInit(): void {
    const id = Number(this.id());
    this.fichaId = Number.isFinite(id) && id > 0 ? id : null;
    forkJoin({
      dimensiones: this.dimensionService.listar(),
      ficha: this.fichaId ? this.fichaService.obtener(this.fichaId) : of(null),
    })
      .pipe(finalize(() => this.cargando.set(false)))
      .subscribe({
        next: ({ dimensiones, ficha }) => this.inicializar(dimensiones, ficha),
        error: (error) => {
          this.salidaPermitida = true;
          this.dialog.error('No se pudo cargar la ficha', extraerApiError(error).mensaje, 'Volver').then(() => this.router.navigateByUrl(RUTA_LISTADO));
        },
      });
  }

  siguiente(): void {
    const controles = this.controlesDelPaso(this.paso());
    controles.forEach((control) => control.markAllAsTouched());
    if (controles.some((control) => control.invalid)) {
      enfocarPrimerError();
      return;
    }
    this.irA(this.paso() + 1);
  }

  irA(indice: number): void {
    this.paso.set(indice);
    this.maximoAlcanzado.update((maximo) => Math.max(maximo, indice));
    if (this.esResultados()) {
      this.calcular();
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  editarDimension(indiceDimension: number): void {
    this.irA(indiceDimension + PASOS_FIJOS);
  }

  salir(): void {
    this.router.navigateByUrl(RUTA_LISTADO);
  }

  async puedeSalir(): Promise<boolean> {
    if (this.salidaPermitida || !this.form.dirty) {
      return true;
    }
    const decision = await this.dialog.abrir({
      tipo: 'pregunta',
      titulo: '¿Salir sin terminar?',
      mensaje: `Lleva ${this.paso() + 1} de ${this.pasos().length} pasos. Puede guardar la ficha como borrador y continuarla después desde «Gestión de fichas».`,
      botones: [
        { texto: 'Cancelar', valor: 'cancelar' },
        { texto: 'Salir sin guardar', valor: 'salir', estilo: 'peligro-borde' },
        { texto: 'Guardar borrador', valor: 'borrador', estilo: 'primario' },
      ],
    });
    if (decision === 'salir') {
      return true;
    }
    return decision === 'borrador' ? this.guardarBorrador() : false;
  }

  async guardarBorrador(): Promise<boolean> {
    this.guardando.set(true);
    try {
      const ficha = await firstValueFrom(this.fichaService.guardar(this.fichaId, construirRequest(this.form, this.paso(), false)));
      this.fichaId = ficha.id;
      this.form.markAsPristine();
      this.toast.exito('Borrador guardado. Puede continuarlo cuando quiera.');
      return true;
    } catch (error) {
      await this.dialog.error('No se pudo guardar el borrador', extraerApiError(error).mensaje);
      return false;
    } finally {
      this.guardando.set(false);
    }
  }

  async guardarYSalir(): Promise<void> {
    if (await this.guardarBorrador()) {
      this.salidaPermitida = true;
      this.salir();
    }
  }

  finalizar(): void {
    this.guardando.set(true);
    this.fichaService
      .guardar(this.fichaId, construirRequest(this.form, 0, true))
      .pipe(finalize(() => this.guardando.set(false)))
      .subscribe({
        next: (ficha) => this.alFinalizar(ficha),
        error: (error) => {
          const api = extraerApiError(error);
          const detalle = Object.values(api.errores).join(' · ');
          this.dialog.error('No se pudo finalizar la ficha', detalle ? `${api.mensaje}: ${detalle}` : api.mensaje);
        },
      });
  }

  private async alFinalizar(ficha: FichaDetalle): Promise<void> {
    this.salidaPermitida = true;
    const nivel = ficha.evaluacion?.etiqueta.toLowerCase() ?? '';
    const nombre = `${ficha.estudiante.nombres ?? ''} ${ficha.estudiante.apellidos ?? ''}`.trim();
    const destino = await this.dialog.exito('Registro exitoso', `La ficha de ${nombre} se registró con riesgo ${nivel}.`, [
      { texto: 'Volver al listado', valor: 'listado' },
      { texto: 'Ver expediente', valor: 'expediente', estilo: 'primario' },
    ]);
    this.router.navigateByUrl(destino === 'expediente' ? `/profesional/fichas/${ficha.id}` : RUTA_LISTADO);
  }

  private inicializar(dimensiones: Dimension[], ficha: FichaDetalle | null): void {
    this.dimensiones.set(dimensiones);
    registrarPreguntas(this.form, dimensiones);
    if (!ficha) {
      return;
    }
    if (ficha.estado === 'COMPLETA') {
      this.salidaPermitida = true;
      this.router.navigateByUrl(`/profesional/fichas/${ficha.id}`);
      return;
    }
    cargarFicha(this.form, this.fb, ficha);
    const paso = Math.min(ficha.pasoActual, this.pasos().length - 1);
    this.maximoAlcanzado.set(paso);
    this.irA(paso);
  }

  private calcular(): void {
    this.evaluacion.set(null);
    this.fichaService.calcular(respuestasElegidas(this.form)).subscribe({
      next: (evaluacion) => this.evaluacion.set(evaluacion),
      error: (error) => this.toast.error(extraerApiError(error).mensaje),
    });
  }

  private controlesDelPaso(indice: number): AbstractControl[] {
    if (indice === 0) {
      return [this.form.controls.estudiante, this.form.controls.institucionId];
    }
    if (indice === 1) {
      return [this.form.controls.integrantes];
    }
    const dimension = this.dimensiones()[indice - PASOS_FIJOS];
    return (dimension?.preguntas ?? [])
      .map((pregunta) => this.form.controls.respuestas.get(String(pregunta.id)))
      .filter((control): control is AbstractControl => !!control);
  }
}
