import { AbstractControl, FormArray, FormControl, FormGroup, NonNullableFormBuilder, ValidationErrors, Validators } from '@angular/forms';
import { Dimension } from '@shared/models/banco.model';
import { Validadores } from '@shared/utils/form.utils';
import { FichaDetalle, FichaRequest, Integrante, MapaRespuestas } from '../models/ficha.model';

export type GrupoIntegrante = FormGroup<{
  nombre: FormControl<string>;
  parentesco: FormControl<string>;
  edad: FormControl<number | null>;
  ocupacion: FormControl<string>;
  ingresos: FormControl<number | null>;
}>;

export type GrupoRespuestas = FormGroup<Record<string, FormControl<number | null>>>;

const alMenosUnIntegrante = (control: AbstractControl): ValidationErrors | null =>
  (control as FormArray).length ? null : { sinIntegrantes: true };

export function crearFormularioFicha(fb: NonNullableFormBuilder) {
  return fb.group({
    estudiante: fb.group({
      nombres: ['', Validadores.texto(80)],
      apellidos: ['', Validadores.texto(80)],
      dni: ['', [Validators.required, Validadores.dni]],
      fechaNacimiento: ['', [Validators.required, Validadores.fechaNacimiento]],
      sexo: ['Femenino', Validators.required],
      nivelEducativo: ['Secundaria', Validators.required],
      direccion: ['', Validators.maxLength(200)],
      telefono: ['', Validadores.telefono],
    }),
    institucionId: fb.control<number | null>(null, Validators.required),
    integrantes: fb.array<GrupoIntegrante>([], alMenosUnIntegrante),
    respuestas: fb.group({}) as GrupoRespuestas,
  });
}

export type FormularioFicha = ReturnType<typeof crearFormularioFicha>;

export function crearIntegrante(fb: NonNullableFormBuilder, datos?: Partial<Integrante>): GrupoIntegrante {
  return fb.group({
    nombre: [datos?.nombre ?? '', Validadores.texto(150)],
    parentesco: [datos?.parentesco ?? 'Madre', Validators.required],
    edad: fb.control<number | null>(datos?.edad ?? null, [Validators.min(0), Validators.max(120)]),
    ocupacion: [datos?.ocupacion ?? '', Validators.maxLength(100)],
    ingresos: fb.control<number | null>(datos?.ingresos ?? null, Validators.min(0)),
  });
}

export function registrarPreguntas(form: FormularioFicha, dimensiones: Dimension[]): void {
  dimensiones
    .flatMap((dimension) => dimension.preguntas)
    .forEach((pregunta) =>
      form.controls.respuestas.addControl(String(pregunta.id), new FormControl<number | null>(null, Validators.required)),
    );
}

export function cargarFicha(form: FormularioFicha, fb: NonNullableFormBuilder, ficha: FichaDetalle): void {
  const estudiante = ficha.estudiante;
  form.controls.estudiante.patchValue({
    nombres: estudiante.nombres ?? '',
    apellidos: estudiante.apellidos ?? '',
    dni: estudiante.dni ?? '',
    fechaNacimiento: estudiante.fechaNacimiento ?? '',
    sexo: estudiante.sexo ?? 'Femenino',
    nivelEducativo: estudiante.nivelEducativo ?? 'Secundaria',
    direccion: estudiante.direccion ?? '',
    telefono: estudiante.telefono ?? '',
  });
  form.controls.institucionId.setValue(ficha.institucionId ?? null);
  form.controls.integrantes.clear();
  ficha.integrantes.forEach((integrante) => form.controls.integrantes.push(crearIntegrante(fb, integrante)));
  Object.entries(ficha.respuestas).forEach(([preguntaId, alternativaId]) =>
    form.controls.respuestas.get(preguntaId)?.setValue(alternativaId),
  );
}

export function respuestasElegidas(form: FormularioFicha): MapaRespuestas {
  return Object.fromEntries(
    Object.entries(form.controls.respuestas.getRawValue()).filter(([, valor]) => valor !== null),
  ) as MapaRespuestas;
}

export function construirRequest(form: FormularioFicha, pasoActual: number, finalizar: boolean): FichaRequest {
  const valor = form.getRawValue();
  const texto = (dato: string): string | null => dato.trim() || null;
  return {
    estudiante: {
      nombres: texto(valor.estudiante.nombres),
      apellidos: texto(valor.estudiante.apellidos),
      dni: texto(valor.estudiante.dni),
      fechaNacimiento: valor.estudiante.fechaNacimiento || null,
      sexo: valor.estudiante.sexo,
      nivelEducativo: valor.estudiante.nivelEducativo,
      direccion: texto(valor.estudiante.direccion),
      telefono: texto(valor.estudiante.telefono),
    },
    institucionId: valor.institucionId,
    integrantes: valor.integrantes.map((integrante) => ({
      nombre: integrante.nombre.trim(),
      parentesco: integrante.parentesco,
      edad: integrante.edad,
      ocupacion: texto(integrante.ocupacion),
      ingresos: integrante.ingresos,
    })),
    respuestas: respuestasElegidas(form),
    pasoActual,
    finalizar,
  };
}
