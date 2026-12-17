// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://oberlan.com',
  // Mantém os espaços das ilustrações dos projetos (trechos de código e árvores em texto).
  compressHTML: false,
});
