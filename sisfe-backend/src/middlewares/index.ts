import cors from 'cors';
import express, { Router } from 'express';
import helmet from 'helmet';
import { Config } from '../utils/config.util';

const middlewares = [
  helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }),
  cors({
    origin: (origen, callback) => {
      const permitido =
        !origen ||
        Config.frontendUrl.includes(origen) ||
        /^https:\/\/([a-z0-9-]+\.)+(netlify\.app|pages\.dev|workers\.dev)$/i.test(origen);
      callback(null, permitido);
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Authorization', 'Content-Type'],
    exposedHeaders: ['Content-Disposition'],
  }),
  express.json({ limit: '2mb' }),
  express.urlencoded({ extended: true }),
];

export function apply(app: Router): void {
  middlewares.forEach((middleware) => app.use(middleware));
}

export default middlewares;
