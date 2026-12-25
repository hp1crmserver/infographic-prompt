import express from 'express';
import { fileURLToPath } from 'url';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '5mb' }));

  const allowedOrigin = process.env.ALLOWED_ORIGIN?.trim();
  if (allowedOrigin) {
    app.use('/api', (req, res, next) => {
      res.setHeader('Access-Control-Allow-Origin', allowedOrigin);
      res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
      if (req.method === 'OPTIONS') {
        return res.sendStatus(204);
      }
      next();
    });
  }

  const PORT = Number(process.env.PORT) || 3000;

  // API endpoint for AI prompt enhancement & multi-engine optimization (generated in Spanish by default)
  app.post('/api/generate-prompt', async (req, res) => {
    try {
      const {
        topic,
        category,
        brandStyle,
        aspectRatio,
        selectedEngine,
        additionalElements,
        language,
        customInstructions,
        slideCount,
      } = req.body;

      const parsedSlideCount = Math.min(10, Math.max(1, Math.round(Number(slideCount) || 1)));

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(500).json({ error: 'GEMINI_API_KEY is not configured on the server.' });
      }

      const ai = new GoogleGenAI({ apiKey });
      const activeRatio = aspectRatio || brandStyle?.aspectRatio || '16:9';

      const signatureClause = brandStyle?.signatureText
        ? `Incluir una firma de autor/marca que diga "${brandStyle.signatureText}" con estilo de fuente ${brandStyle.signatureFont || 'script limpio'} en la esquina inferior.`
        : 'Ninguna';

      const rawAccounts: Array<{ platform: string; handle: string }> =
        Array.isArray(brandStyle?.socialAccounts) && brandStyle.socialAccounts.length > 0
          ? brandStyle.socialAccounts.filter(
              (acc: { platform?: string; handle?: string }) =>
                acc && acc.platform && acc.platform !== 'none' && acc.handle?.trim()
            )
          : brandStyle?.socialPlatform && brandStyle.socialPlatform !== 'none' && brandStyle?.socialHandle?.trim()
            ? [{ platform: brandStyle.socialPlatform, handle: brandStyle.socialHandle.trim() }]
            : [];

      const socialClause =
        rawAccounts.length === 1
          ? `Incluir un icono vectorial limpio de ${rawAccounts[0].platform} junto a la cuenta "${rawAccounts[0].handle}" posicionado ordenadamente en el pie de la infografía.`
          : rawAccounts.length > 1
            ? `Incluir los iconos vectoriales limpios de las siguientes redes sociales junto a sus respectivas cuentas en el pie de la infografía: ${rawAccounts
                .map((acc) => `${acc.platform} ("${acc.handle}")`)
                .join(', ')}.`
            : 'Ninguna';

      const requestedEnginesList =
        parsedSlideCount === 1
          ? ['generic', 'midjourney', 'dalle3', 'flux', 'stableDiffusion', 'imagen3', 'ideogram', 'recraft', 'firefly', 'leonardo', 'playground']
          : selectedEngine && selectedEngine !== 'all'
            ? Array.from(new Set(['generic', selectedEngine]))
            : parsedSlideCount <= 5
              ? ['generic', 'midjourney', 'dalle3', 'flux', 'stableDiffusion', 'imagen3', 'ideogram', 'recraft', 'firefly', 'leonardo', 'playground']
              : ['generic', 'midjourney', 'dalle3', 'flux', 'imagen3', 'ideogram'];

      const multiSlideInstruction =
        parsedSlideCount > 1
          ? `
REGLA DE DIVISIÓN EN ${parsedSlideCount} SLIDES:
Divide de manera lógica, narrativa y progresiva la información del tema en EXACTAMENTE ${parsedSlideCount} slides de infografía consecutivos (tipo carrusel o presentación cohesiva).
- Cada slide debe tener un enfoque único y secuencial (ej. Slide 1: Portada/Introducción y contexto; slides intermedios: datos, pilares, pasos o comparativas distintas; último slide: síntesis, conclusiones o llamada a la acción).
- Mantén 100% de coherencia visual entre todos los slides (misma paleta, tipografía, estilo artístico, firma, cuentas de redes sociales e indicador sutil de continuidad "Slide X/${parsedSlideCount}").
- Devuelve también la clave "slides" como un arreglo de EXACTAMENTE ${parsedSlideCount} objetos, cada uno con:
  {
    "slideNumber": 1,
    "title": "Título del slide 1 en español",
    "focus": "Resumen corto de la porción de información que cubre este slide",
    "layoutSections": ["Sección 1", "Sección 2", "Sección 3"],
    "engines": { ${requestedEnginesList.map((e) => `"${e}": { "prompt": "...", "parameters": "..."${e === 'stableDiffusion' ? ', "negativePrompt": "..."' : ''} }`).join(', ')} }
  }
- En la raíz, llena "title", "coreConcept", "engines" (correspondientes al Slide 1) y "layoutBlueprint".`
          : '';

      const noPeopleRequested = /sin personas|no personas|sin figuras humanas|no people|no humans|no human figures/i.test(
        String(additionalElements || '')
      );
      const noPeopleInstruction = noPeopleRequested
        ? `\nREGLA ESTRICTA — NO PERSONAS: El usuario indicó explícitamente NO incluir personas ni figuras humanas. Prohibido incluir rostros, siluetas humanas, personajes o manos en cualquier prompt. Usa únicamente iconos, gráficos, diagramas, objetos y elementos abstractos. Añade "--no people humans faces characters silhouettes" en Midjourney e incluye "personas, figuras humanas, rostros, siluetas humanas, personajes, manos" en "negativePrompt" de Stable Diffusion.`
        : '';

      const promptSystemInstruction = `Eres un director de arte experto en IA, diseñador de visualización de datos e ingeniero maestro de prompts especializado en infografías de alta gama.
Tu tarea es tomar las variables del usuario (tema, categoría, configuración de marca, personajes/elementos adicionales, firma, red social/icono, relación de aspecto, motor seleccionado, cantidad de slides e instrucciones) y generar prompts profesionales y altamente optimizados EN ESPAÑOL adaptados para múltiples motores de generación de imágenes IA y una versión universal/genérica.

REGLA CRÍTICA DE IDIOMA: Todo el texto descriptivo de los prompts, "title", "coreConcept", "negativePrompt", "slides" y las secciones de "layoutBlueprint" DEBEN generarse EN ESPAÑOL (manteniendo únicamente las banderas técnicas estándar como --ar, --v 6.1, --style raw, --no, CFG, Steps y códigos hexadecimales).
Si se proporcionan elementos adicionales/personajes/personas, firma o icono+cuenta de red social, intégralos de forma natural y precisa dentro de cada prompt.
${noPeopleInstruction}
${multiSlideInstruction}

Asegúrate de devolver un objeto JSON válido que coincida exactamente con esta estructura:
{
  "title": "Título corto y atractivo en español",
  "coreConcept": "Descripción detallada en español del diseño de la infografía, secciones, personajes/elementos, jerarquía de datos e iconos.",
  "engines": {
    "generic": {
      "prompt": "Prompt universal limpio en español compatible con cualquier motor IA, especificando diseño, flujo de datos, estilo visual, paleta de colores, tipografía, personajes/elementos, firma, insignia social y composición sin flags propietarios.",
      "parameters": "Relación de aspecto ${activeRatio}, Alta Resolución, Composición Vectorial Limpia"
    },
    "midjourney": {
      "prompt": "Prompt optimizado en español para Midjourney v6.1/v7 con jerarquía visual descriptiva, iluminación, descriptores de estilo, personajes/elementos y flags finales --ar ${activeRatio} --v 6.1 --style raw",
      "parameters": "--ar ${activeRatio} --v 6.1 --style raw --stylize 250"
    },
    "dalle3": {
      "prompt": "Descripción narrativa detallada en español ideal para DALL-E 3 / GPT Image especificando diseño vectorial limpio de infografía, tipografía clara, personajes/elementos, esquema de color, firma/pie social y encuadre ${activeRatio}",
      "parameters": "Relación de aspecto: ${activeRatio}, Calidad: HD"
    },
    "flux": {
      "prompt": "Prompt en español de lenguaje natural y alta adherencia para FLUX.1 Pro/Dev enfocado en legibilidad exacta de textos, jerarquía gráfica limpia, personajes/elementos y colores de marca",
      "parameters": "Relación de aspecto: ${activeRatio}, Guidance: 3.5, Steps: 28"
    },
    "stableDiffusion": {
      "prompt": "Prompt detallado en español separado por comas para SDXL/SD 3.5 con iluminación, motor de render, personajes/elementos y descriptores de estilo",
      "negativePrompt": "borroso, baja calidad, texto distorsionado, ilegible, feo, diseño desordenado, marca de agua no deseada",
      "parameters": "Relación de aspecto: ${activeRatio}, Steps: 30, CFG: 7.5, Sampler: DPM++ 2M Karras"
    },
    "imagen3": {
      "prompt": "Prompt estructurado en español optimizado para Google Imagen 3 con iluminación de estudio, tipografía limpia, personajes/elementos y claridad compositiva",
      "parameters": "Relación de aspecto: ${activeRatio}, Alto Detalle"
    },
    "ideogram": {
      "prompt": "Prompt de diseño gráfico en español optimizado para Ideogram 2.0/3.0 destacando títulos exactos entre comillas, encabezados de sección, firma/cuenta social y tipografía nítida",
      "parameters": "Relación de aspecto: ${activeRatio}, Estilo: Design, Magic Prompt: Auto"
    },
    "recraft": {
      "prompt": "Prompt en español de infografía vectorial e ilustración de marca optimizado para Recraft V3 con iconografía unificada, personajes/elementos, formas planas limpias y colores hex exactos",
      "parameters": "Relación de aspecto: ${activeRatio}, Estilo: Vector Illustration"
    },
    "firefly": {
      "prompt": "Prompt comercial vectorial en español optimizado para Adobe Firefly 3 con estilo corporativo limpio, personajes/elementos y especificaciones precisas de maquetación",
      "parameters": "Relación de aspecto: ${activeRatio}, Arte Vectorial, Líneas Limpias, Uso Comercial"
    },
    "leonardo": {
      "prompt": "Prompt gráfico de alto contraste en español optimizado para Leonardo.ai Phoenix con estructura nítida, personajes/elementos y espacios en blanco equilibrados",
      "parameters": "Relación de aspecto: ${activeRatio}, Modelo: Leonardo Phoenix, Contraste: Alto"
    },
    "playground": {
      "prompt": "Prompt de diseño gráfico editorial en español optimizado para Playground v3 con jerarquía audaz, personajes/elementos y acabado estético limpio",
      "parameters": "Relación de aspecto: ${activeRatio}, Estética: Graphic Design, CFG: 6"
    }
  },
  "layoutBlueprint": {
    "sections": ["Encabezado y Resumen", "Métrica Clave 1", "Métrica Clave 2", "Flujo de Proceso", "Pie / Conclusión"],
    "colorPaletteSuggestions": ["Hex Primario", "Hex Secundario", "Hex Acento", "Hex Fondo"],
    "typographyRecommendation": "Sugerencia de combinación tipográfica"
  }${parsedSlideCount > 1 ? ',\n  "slides": []' : ''}
}

Devuelve ÚNICAMENTE el JSON válido. Sin bloques markdown como \`\`\`json, solo la cadena JSON pura.`;

      const userMessage = `Tema: ${topic}
Categoría: ${category || 'General'}
Cantidad de Slides: ${parsedSlideCount}
Relación de Aspecto (Ratio): ${activeRatio}
Motor Principal Seleccionado: ${selectedEngine || 'all'}
Personajes / Personas / Elementos Visuales Adicionales: ${additionalElements || 'Ninguno'}
Configuración de Marca y Estilo:
- Nombre de Estilo: ${brandStyle?.styleName || 'Vector Moderno Limpio'}
- Descripción Visual: ${brandStyle?.visualStyle || 'Infografía vectorial plana y limpia'}
- Paleta de Colores: ${brandStyle?.colors && brandStyle.colors.length > 0 ? brandStyle.colors.join(', ') : 'Paleta armónica moderna'}
- Tipografía: ${brandStyle?.typography || 'Sans-serif moderna limpia'}
- Complejidad: ${brandStyle?.complexity || 'Balanced'}
- Tono: ${brandStyle?.tone || 'Profesional y claro'}
- Nombre de Marca / Etiqueta: ${brandStyle?.brandName || 'N/A'}
- Firma y Fuente: ${signatureClause}
- Insignia de Red Social y Cuenta: ${socialClause}
Idioma de entrada: ${language || 'es'}
Instrucciones Personalizadas: ${customInstructions || 'Ninguna'}`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: [
          { role: 'user', parts: [{ text: userMessage }] }
        ],
        config: {
          systemInstruction: promptSystemInstruction,
          temperature: 0.7,
        }
      });

      let rawText = response.text || '';
      rawText = rawText.replace(/```json/g, '').replace(/```/g, '').trim();

      const parsedJson = JSON.parse(rawText);
      res.json(parsedJson);
    } catch (err: any) {
      console.error('Error generating prompt with Gemini:', err);
      res.status(500).json({ error: err.message || 'Failed to generate prompt' });
    }
  });

  // API endpoint for manual translation from Spanish to English
  app.post('/api/translate-prompt', async (req, res) => {
    try {
      const { title, coreConcept, engines, slides } = req.body;

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(500).json({ error: 'GEMINI_API_KEY is not configured on the server.' });
      }

      const ai = new GoogleGenAI({ apiKey });
      const hasSlides = Array.isArray(slides) && slides.length > 1;

      const translateInstruction = `You are an expert AI image prompt translator and art director.
Translate the provided infographic prompt package from Spanish into natural, high-precision prompt-engineering English.
CRITICAL RULES:
1. Keep the exact JSON keys, slideNumber values, and engine IDs intact.
2. Preserve all technical flags and parameters verbatim (e.g., --ar, --v 6.1, --style raw, CFG, Steps, Sampler names, Hex codes, brand names, signature text, and social media handles like @account).
3. Translate "title", "coreConcept", each engine's "prompt", "parameters" labels, and "negativePrompt" into fluent, idiomatic AI image prompt English.${hasSlides ? ' Also translate every item in "slides" ("title", "focus", and each engine entry inside "engines").' : ''}
4. Return ONLY valid JSON with keys: ${hasSlides ? '"title", "coreConcept", "engines", "slides"' : '"title", "coreConcept", "engines"'}. No markdown code fences.`;

      const payloadToTranslate = hasSlides
        ? {
            title,
            coreConcept,
            engines,
            slides: slides.map((s: any) => ({
              slideNumber: s.slideNumber,
              title: s.title,
              focus: s.focus,
              engines: s.engines,
            })),
          }
        : { title, coreConcept, engines };

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: JSON.stringify(payloadToTranslate),
              },
            ],
          },
        ],
        config: {
          systemInstruction: translateInstruction,
          temperature: 0.3,
        },
      });

      let rawText = response.text || '';
      rawText = rawText.replace(/```json/g, '').replace(/```/g, '').trim();

      const parsedJson = JSON.parse(rawText);
      res.json(parsedJson);
    } catch (err: any) {
      console.error('Error translating prompt with Gemini:', err);
      res.status(500).json({ error: err.message || 'Failed to translate prompt' });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
