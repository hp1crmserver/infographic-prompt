# InfographicPrompt Studio Pro v2.1

Generador multi-motor de prompts para infografías con división en N slides (1–10), identidad de marca (30 estilos visuales y 31 tipografías), exclusión opcional de figuras humanas (*NO PERSONAS*), múltiples redes sociales, generador automático de paletas de colores armónicas, presets exportables/importables en JSON, historial con borrado individual y vista previa de composición.

---

## Historial de Versiones y Changelog

### v2.1 (Versión Vigente)
- **Más Visual Art Styles (30 estilos) + opción "Nada seleccionado"**: Se agregaron 12 nuevos estilos visuales de infografía (*Bento Grid Modern UI*, *Risograph Print Editorial*, *Low-Poly 3D Geometric*, *Duotone Poster*, *Cutaway Cross-Section*, *Neo-Brutalism*, *Japanese Minimalist Zen Grid*, *Line-Art Technical Monograph*, *Vintage Mid-Century Poster*, *Holographic Gradient Mesh*, *Faceted Geometric Mosaic* y *Editorial Collage & Halftone*), junto con un botón y opción directa de **Nada seleccionado** para limpiar la variable.
- **Más Typography Styles (31 estilos)**: Se ampliaron las 4 categorías con 12 nuevas tipografías (SaaS Tech Sans, Extended Wide, Minimalist Light, Old-Style Literary Serif, Contemporary Editorial Serif, Serif + Mono Data Pairing, Console Terminal Mono, Tabular Analytics Grid, Minimalist HUD, Art Deco Luxury, Industrial Stencil y Risograph/Woodblock Display), todas con vista previa interactiva.
- **Opción "NO PERSONAS (Sin figuras humanas)"**: Nuevo botón tipo interruptor en *Personajes, Personas o Elementos Visuales Adicionales* que agrega la directiva explícita de exclusión humana y refuerza automáticamente las reglas negativas (`--no people humans faces` en Midjourney y exclusiones de personas/rostros en Stable Diffusion, tanto con Gemini como en modo estático).

### v2.0
- **Generador Automático de Paletas de Color Armónicas**: Botón *"Generar más paletas"* en Brand & Style para crear al instante nuevas variantes de color (análoga, complementaria, triádica, editorial clara, dividida, monocromática) con resaltado de paleta activa y limpieza opcional.
- **Robustez y Despliegue Estático Avanzado**: Optimización de compilación (`target: es2020`) para compatibilidad total con navegadores modernos y GitHub Pages, manejo robusto de datos locales (`localStorage`) y diagnóstico automático en pantalla ante errores de carga.
- **Favicon Dinámico y Favicon SVG**: Soporte de favicon vectorial escalable adaptado a cualquier subruta de hosting.

### v1.2
- **Divisor de Infografías en N Slides (1–10)**: Generación automática de prompts secuenciales para carruseles o presentaciones cohesivas, manteniendo retícula, estilo de marca, firma, redes sociales y continuidad de serie (`Slide X/N`).
- **Navegador y Exportación Multi-Slide**: Pestañas de navegación entre slides, botones de copia individual, copia masiva de todos los slides y exportación en TXT y JSON multi-lámina.
- **Múltiples Redes Sociales**: Soporte para incorporar más de una red social e icono vectorial en el pie de página de la infografía.
- **Persistencia Completa y Borrado en Historial**: Corrección para guardar y restaurar todas las variables del formulario en los presets, y botón de borrado individual (`🗑️`) para cada tarjeta en el historial.

### v1.1
- **Vista Previa de Tipografía**: Previo visual interactivo en tiempo real debajo de la selección de tipografía en *Brand & Style* (19 estilos tipográficos).
- **Exportación e Importación de Presets y Brand Identity en JSON**: Capacidad completa para respaldar y cargar configuraciones de marca y plantillas mediante archivos JSON.
- **Mejoras de UI/UX en Modales**: Botón X visible en la esquina superior derecha y simplificación de flujos de exportación.

### v1.0
- **Lanzamiento Inicial**: Generador multi-motor para Midjourney, DALL-E 3, Stable Diffusion, Flux, Imagen, Firefly y motor genérico.
- **Brand Identity & Style Studio**: Definición de paletas de colores, estilos visuales, proporciones de aspecto adaptadas a redes sociales (Instagram, LinkedIn, X, TikTok, YouTube, etc.) y texto de firma de autor.
- **Gestión de Historial y Temas**: Guardado automático de generaciones, modo oscuro/claro/sistema y personalizador de colores de la interfaz.

---

## Despliegue en GitHub Pages (Frontend Estático)

Este repositorio incluye la configuración lista para publicarse automáticamente en **GitHub Pages** mediante GitHub Actions (`.github/workflows/deploy.yml`):

1. Sube este proyecto a un repositorio en GitHub (rama `main`).
2. Ve a **Settings → Pages** en tu repositorio.
3. En **Build and deployment → Source**, selecciona **GitHub Actions** (muy importante: si queda en *Deploy from a branch*, se servirá el `index.html` sin compilar y la página saldrá en blanco).
4. Cada `push` a `main` ejecutará `.github/workflows/deploy.yml`, compilará `dist/` y publicará la aplicación.

> **Nota sobre la API de Gemini en GitHub Pages**: GitHub Pages solo sirve archivos estáticos (no ejecuta `server.ts`). En modo estático, la aplicación funciona de inmediato con los generadores y traductores integrados en el navegador.

### Conectar opcionalmente un backend con Gemini AI

Si deseas habilitar la generación y traducción en vivo con Gemini manteniendo tu clave segura en el servidor:

1. Despliega `server.ts` en un servicio Node.js (por ejemplo Render, Railway o Cloud Run) con estas variables de entorno:
   - `GEMINI_API_KEY`: tu clave de Gemini.
   - `ALLOWED_ORIGIN`: la URL pública de tu GitHub Pages (ej. `https://tu-usuario.github.io` o tu dominio personalizado).
2. En tu repositorio de GitHub ve a **Settings → Secrets and variables → Actions → Variables**.
3. Crea una variable llamada `VITE_API_BASE_URL` con la URL pública de tu backend (ej. `https://tu-backend.onrender.com`).
4. Vuelve a ejecutar el workflow de **Deploy to GitHub Pages**.

---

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
