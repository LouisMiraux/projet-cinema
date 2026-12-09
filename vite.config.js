import { resolve } from 'node:path';
import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        index: resolve(import.meta.dirname, 'index.html'),
        search: resolve(import.meta.dirname, 'search.html'),
        movie: resolve(import.meta.dirname, 'movie.html'),
      },
    },
  },
});
