import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// base './' macht alle Pfade relativ. So funktioniert die Seite unter jeder Adresse,
// also auch in einem Unterordner wie nutzername.github.io/java-island/.
// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  base: './',
})
