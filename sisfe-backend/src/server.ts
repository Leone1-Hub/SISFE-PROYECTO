import * as dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../.env') });

import http from 'http';
import app from './app';
import MysqlClient from './databases/mysql';
import { crearEsquema } from './databases/schema';
import { sembrarDatos } from './databases/seed';
import { Config } from './utils/config.util';
import { Logger } from './utils/logger.util';

async function iniciar(): Promise<void> {
  await MysqlClient.inicializar();
  await crearEsquema();
  if (Config.semilla) {
    await sembrarDatos();
  }
  const servidor = http.createServer(app);
  servidor.listen(Config.puerto, () => Logger.info(`SISFE API escuchando en http://localhost:${Config.puerto}/api`));

  const detener = async (): Promise<void> => {
    servidor.close();
    await MysqlClient.cerrar();
    process.exit(0);
  };
  process.on('SIGINT', detener);
  process.on('SIGTERM', detener);
}

process.on('unhandledRejection', (error) => Logger.error('Promesa no controlada', error));

iniciar().catch((error) => {
  Logger.error('No se pudo iniciar el servidor', error);
  process.exit(1);
});
