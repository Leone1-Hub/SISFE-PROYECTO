# SISFE · Sistema de Información Sociofamiliar y Económica

Sistema web para registrar la Ficha Socio Familiar de Evaluación de Riesgo Social, calcular automáticamente el puntaje por dimensión y clasificar el nivel de riesgo (bajo, moderado, severo, crítico).

Todo el proyecto está escrito en TypeScript.

```
SISFE-Proyecto_Final/
├── sisfe-backend/    API REST · Node.js · Express · TypeScript · MySQL (mysql2) · JWT
└── sisfe-frontend/   SPA · Angular 19 · TypeScript · SCSS · Reactive Forms
```

## Requisitos

- Node.js 20 o superior
- MySQL 8 en `localhost:3306`

## Backend

Al arrancar, el backend crea automáticamente la base de datos `sisfe_db` y todas sus tablas. En el primer arranque carga los rangos de riesgo, las instituciones, los usuarios iniciales y el banco de preguntas (6 dimensiones).

```bash
cd sisfe-backend
copy .env.example .env
npm install
npm run dev
```

Edite `.env` y coloque su contraseña de MySQL en `DB_PASSWORD`. La API queda en `http://localhost:8081/api`.

| Script | Uso |
| --- | --- |
| `npm run dev` | Compila en modo observación y reinicia al guardar |
| `npm run build` | Compila a `dist/` |
| `npm start` | Ejecuta la versión compilada |

Variables de `.env`: `PORT`, `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET`, `JWT_EXPIRATION_MS`, `FRONTEND_URL`, `SEED_ENABLED`.

### Capas

```
src/
├── server.ts        Carga .env, crea BD/tablas, siembra datos y levanta el servidor
├── app.ts           Express: middlewares y rutas /api/*
├── controllers      Rutas REST (Router por recurso)
├── services         Lógica de negocio (namespaces)
├── dao              Acceso a datos con SQL (namespaces)
├── model            Clases de dominio construidas desde filas · core/ enums y error
├── interfaces       Contratos de request y response
├── middlewares      Seguridad (helmet, CORS), autenticación JWT y roles, errores de validación
├── validation       Reglas express-validator reutilizables
├── databases        Conexión MySQL, creación del esquema y datos iniciales
└── utils            Errores, manejador global, configuración, fechas, texto y logger
```

### Endpoints principales

| Método | Ruta | Rol |
| --- | --- | --- |
| POST | `/api/auth/login` | Público |
| GET | `/api/auth/perfil` · `/api/dashboard` | Ambos |
| CRUD | `/api/usuarios` · `PATCH /{id}/estado` | Administrador |
| CRUD | `/api/instituciones` · `GET /existe` | Administrador (lectura: ambos) |
| CRUD | `/api/dimensiones` · `/api/preguntas` | Administrador (lectura de dimensiones: ambos) |
| GET | `/api/rangos-riesgo` | Ambos |
| CRUD | `/api/fichas` · `POST /calcular` · `GET /exportar` | Profesional (lectura: ambos) |

## Frontend

```bash
cd sisfe-frontend
npm install
npm start
```

Abrir `http://localhost:4200`. La URL del API se configura en `src/environments`.

### Estructura

```
src/app
├── base              Layout (cabecera, menú lateral) y configuración del menú
├── modules
│   ├── auth          Login, servicio de sesión y guards
│   └── intranet
│       ├── administracion   Panel, usuarios, instituciones, banco de preguntas
│       └── profesional      Inicio, ficha por pasos, expediente
└── shared
    ├── components    Diálogos, toasts, tablas, stepper, tarjetas, clases base de formulario y listado
    ├── core          Interceptores, pipes, directivas y servicios de UI
    ├── models        Interfaces, constantes y rutas del API
    ├── services      ApiService, CrudService genérico y servicios compartidos
    ├── utils         Fechas, texto, formularios, archivos y HTTP
    └── widgets       Ícono, campo de formulario, buscador
```

## Usuarios iniciales

| Rol | Correo | Contraseña |
| --- | --- | --- |
| Administrador | admin@sisfe.pe | admin123 |
| Profesional | profesional@sisfe.pe | prof1234 |
| Profesional | marta@sisfe.pe | prof1234 |
