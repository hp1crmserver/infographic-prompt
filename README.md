# InfographicPrompt Studio Pro v2.0

Generador multi-motor de prompts para infografías con división en N slides (1–10), identidad de marca, múltiples redes sociales, presets exportables/importables en JSON, historial con borrado individual y vista previa de composición.

## Despliegue en GitHub Pages (Frontend Estático)

Este repositorio ya incluye la configuración lista para publicarse automáticamente en **GitHub Pages** mediante GitHub Actions:

1. Sube este proyecto a un repositorio en GitHub (rama `main`).
2. Ve a **Settings → Pages** en tu repositorio.
3. En **Build and deployment → Source**, selecciona **GitHub Actions** (muy importante: si queda en *Deploy from a branch*, se servirá el `index.html` sin compilar y la página saldrá en blanco).
4. Cada `push` a `main` ejecutará `.github/workflows/deploy.yml`, verificará `dist/` y publicará la carpeta compilada.

> **Si la página sale en blanco después de desplegar**: espera unos segundos tras cargar o abre `F12 → Consola / Red`. En v2.0, si algún archivo no carga (por ejemplo `/src/main.tsx` al servir la rama `main` sin compilar), la pantalla mostrará el archivo exacto que falló.

> **Nota sobre la API de Gemini en GitHub Pages**: GitHub Pages solo sirve archivos estáticos (no ejecuta `server.ts`). En modo estático, la aplicación funciona de inmediato con los generadores y traductores integrados en el navegador.

### Conectar opcionalmente un backend con Gemini AI

Si deseas habilitar la generación y traducción en vivo con Gemini manteniendo tu clave segura en el servidor:

1. Despliega `server.ts` en un servicio Node.js (por ejemplo Render, Railway o Cloud Run) con estas variables de entorno:
   - `GEMINI_API_KEY`: tu clave de Gemini.
   - `ALLOWED_ORIGIN`: la URL pública de tu GitHub Pages (ej. `https://tu-usuario.github.io`).
2. En tu repositorio de GitHub ve a **Settings → Secrets and variables → Actions → Variables**.
3. Crea una variable llamada `VITE_API_BASE_URL` con la URL pública de tu backend (ej. `https://tu-backend.onrender.com`).
4. Vuelve a ejecutar el workflow de **Deploy to GitHub Pages**.

## Ejecución local

```bash
npm install
cp .env.example .env
# Agrega tu GEMINI_API_KEY en .env para habilitar Gemini AI localmente
npm run dev
```

## Scripts disponibles

- `npm run dev` — Inicia el servidor Express + Vite en `http://localhost:3000`.
- `npm run build` — Compila frontend (`dist/`) y backend (`server.js`) para hosting Node.js.
- `npm run build:pages` — Compila solo el frontend estático (`dist/`) para GitHub Pages.
- `npm run preview` — Previsualiza localmente la compilación estática.
- `npm run start` — Ejecuta `node server.js` en producción.
- `npm run lint` — Verifica tipos de TypeScript (`tsc --noEmit`).
