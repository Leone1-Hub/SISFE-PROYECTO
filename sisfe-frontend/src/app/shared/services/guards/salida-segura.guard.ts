import { CanDeactivateFn } from '@angular/router';

export interface ConSalidaSegura {
  puedeSalir(): boolean | Promise<boolean>;
}

export const salidaSeguraGuard: CanDeactivateFn<ConSalidaSegura> = (componente) => componente.puedeSalir();
