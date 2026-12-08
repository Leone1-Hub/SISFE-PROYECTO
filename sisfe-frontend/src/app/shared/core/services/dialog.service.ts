import { Injectable, signal } from '@angular/core';

export type TipoDialogo = 'exito' | 'error' | 'pregunta' | 'eliminar';

export type EstiloBoton = 'primario' | 'secundario' | 'peligro' | 'peligro-borde';

export interface BotonDialogo {
  texto: string;
  valor: string;
  estilo?: EstiloBoton;
}

export interface Dialogo {
  tipo: TipoDialogo;
  titulo: string;
  mensaje: string;
  detalle?: string;
  botones: BotonDialogo[];
}

interface DialogoActivo extends Dialogo {
  resolver: (valor: string) => void;
}

const CANCELAR: BotonDialogo = { texto: 'Cancelar', valor: 'cancelar', estilo: 'secundario' };

@Injectable({ providedIn: 'root' })
export class DialogService {
  readonly activo = signal<DialogoActivo | null>(null);

  abrir(dialogo: Dialogo): Promise<string> {
    return new Promise((resolver) => this.activo.set({ ...dialogo, resolver }));
  }

  cerrar(valor: string): void {
    const actual = this.activo();
    this.activo.set(null);
    actual?.resolver(valor);
  }

  exito(titulo: string, mensaje: string, botones: BotonDialogo[] = [{ texto: 'Aceptar', valor: 'aceptar', estilo: 'primario' }]): Promise<string> {
    return this.abrir({ tipo: 'exito', titulo, mensaje, botones });
  }

  error(titulo: string, mensaje: string, textoBoton = 'Revisar datos'): Promise<string> {
    return this.abrir({ tipo: 'error', titulo, mensaje, botones: [{ texto: textoBoton, valor: 'aceptar', estilo: 'primario' }] });
  }

  async confirmarEliminacion(titulo: string, mensaje: string, detalle = 'Esta acción no se puede deshacer.'): Promise<boolean> {
    const valor = await this.abrir({
      tipo: 'eliminar',
      titulo,
      mensaje,
      detalle,
      botones: [CANCELAR, { texto: 'Sí, eliminar', valor: 'si', estilo: 'peligro' }],
    });
    return valor === 'si';
  }

  async confirmar(titulo: string, mensaje: string, textoConfirmar = 'Confirmar'): Promise<boolean> {
    const valor = await this.abrir({
      tipo: 'pregunta',
      titulo,
      mensaje,
      botones: [CANCELAR, { texto: textoConfirmar, valor: 'si', estilo: 'primario' }],
    });
    return valor === 'si';
  }
}
