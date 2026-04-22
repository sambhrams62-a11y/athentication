import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    proxy: {
      '/register': 'http://localhost:5000',
      '/login': 'http://localhost:5000',
      '/signup': 'http://localhost:5000',
      '/profile': 'http://localhost:5000'
    }
  }
});
