import express from 'express';
import { apply as applyMiddlewares } from './middlewares';
import { manejarErrores, rutaNoEncontrada } from './utils/error.handler.util';
import auth from './controllers/auth.controller';
import usuario from './controllers/usuario.controller';
import institucion from './controllers/institucion.controller';
import dimension from './controllers/dimension.controller';
import pregunta from './controllers/pregunta.controller';
import rangoRiesgo from './controllers/rango-riesgo.controller';
import ficha from './controllers/ficha.controller';
import dashboard from './controllers/dashboard.controller';

const app = express();
app.disable('x-powered-by');
applyMiddlewares(app);

app.get('/api/salud', (_req, res) => {
  res.json({ estado: 'ok', fecha: new Date().toISOString() });
});

app.use('/api/auth', auth);
app.use('/api/usuarios', usuario);
app.use('/api/instituciones', institucion);
app.use('/api/dimensiones', dimension);
app.use('/api/preguntas', pregunta);
app.use('/api/rangos-riesgo', rangoRiesgo);
app.use('/api/fichas', ficha);
app.use('/api/dashboard', dashboard);

app.use(rutaNoEncontrada);
app.use(manejarErrores);

export default app;
