const leer = (clave: string, porDefecto: string): string => process.env[clave] ?? porDefecto;

export const Config = {
  get puerto(): number {
    return Number(leer('PORT', '8080'));
  },
  get frontendUrl(): string[] {
    return leer('FRONTEND_URL', 'http://localhost:4200')
      .split(',')
      .map((url) => url.trim())
      .filter(Boolean);
  },
  get semilla(): boolean {
    return leer('SEED_ENABLED', 'true') === 'true';
  },
  get jwtSecreto(): string {
    return leer('JWT_SECRET', 'sisfe-utp-proyecto-final-clave-secreta-jwt-2026-segura');
  },
  get jwtExpiracionMs(): number {
    return Number(leer('JWT_EXPIRATION_MS', '28800000'));
  },
  get baseDatos() {
    return {
      host: leer('DB_HOST', 'localhost'),
      port: Number(leer('DB_PORT', '3306')),
      database: leer('DB_NAME', 'sisfe_db'),
      user: leer('DB_USERNAME', 'root'),
      password: leer('DB_PASSWORD', 'root'),
    };
  },
};
