import { defineConfig } from 'vite';

// Relative asset paths, so the built site works from any folder, e.g.
// https://<user>.github.io/<repo>/ on GitHub Pages, as well as at a domain root.
export default defineConfig({
  base: './',
});
