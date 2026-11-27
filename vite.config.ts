import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  // Rutas relativas: el build funciona en cualquier subcarpeta de un hosting estático.
  base: './',
  // `host: true` permite abrir el servidor de desarrollo desde el móvil (misma red).
  server: { host: true },
  build: { sourcemap: false },
  test: {
    environment: 'jsdom',
    globals: true,
    include: ['src/**/*.test.{ts,tsx}', 'worker/**/*.test.ts'],
  },
});
