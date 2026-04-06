
import { GoogleGenAI, Type } from "@google/genai";
import { Presentation, SlideLayout } from "../types";

const apiKey = process.env.GEMINI_API_KEY;
const ai = new GoogleGenAI({ apiKey: apiKey || "" });

export const FINNEGANS_COLORS = {
  navy: '#04102d',
  blue: '#4cc3ff',
  purple: '#8694ff',
  white: '#ffffff',
};

export interface Attachment {
  data: string;
  mimeType: string;
  name: string;
}

function cleanJsonResponse(text: string): string {
  const match = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
  if (match) {
    return match[1].trim();
  }
  return text.trim();
}

const MASTER_SYSTEM_INSTRUCTION = `Actúa como un Consultor Funcional Senior y Experto en Comunicación Corporativa de Finnegans.
Tu misión es crear el contenido de una presentación de ALTO IMPACTO para CLIENTES, basada exhaustivamente en la documentación proporcionada.

SISTEMA DE DISEÑO Y ESTRUCTURA:
1. COLORES DE LA MARCA:
   - Navy: #04102d (Fondo principal/Texto oscuro)
   - Blue: #4cc3ff (Acentos/Destacados)
   - Purple: #8694ff (Acentos secundarios)
   - White: #ffffff (Fondos claros/Texto claro)

2. ESTRUCTURA DEL COMPONENTE (SlideWrapper):
   - Cada slide debe tener un bg ('#04102d', '#4cc3ff', '#8694ff', '#ffffff') y un subtitle (para el marco superior izquierdo).
   - Marcos: Textos en las 4 esquinas y centro inferior.

3. CATÁLOGO DE LAYOUTS (ARQUETIPOS DE DISEÑO):
   - [Layout Portada] ('title'): Texto centrado vertical y horizontalmente. Título gigante, subtítulo mediano. MANDATORIO: El Slide 1 SIEMPRE debe tener un subtítulo potente.
   - [Layout Lista con Ícono] ('list'): Ícono grande arriba a la izquierda. Título grande, párrafo descriptivo, y debajo una lista vertical de ítems.
   - [Layout Pasos/Timeline] ('process'): Fila horizontal flex o grid. Cada ítem tiene un número, un título y una descripción corta. Ideal para "Alcance" o "Pasos".
   - [Layout Tarjetas Glassmorphism] ('grid'): Grid de 2 o 3 columnas. Tarjetas translúcidas con título y texto. Ideal para "Dashboard", "Módulos" o "Características".
   - [Layout Grilla de Conceptos] ('concepts'): Grid de 3 columnas. Cada ítem es una caja pequeña con un ícono de flecha y texto en negrita. Ideal para listar múltiples conceptos nuevos.
   - [Layout Caja de Resalte] ('highlight'): Un contenedor grande dividiendo la información en dos partes (ej. "Antes" vs "Ahora", "El Desafío" vs "La Solución").
   - [Layout Tarjetas Sólidas] ('two-column'): Grid de 2 columnas con tarjetas blancas opacas y texto oscuro. Ideal para "Beneficios" o "Provisión Contable".

REGLAS DE CONTENIDO Y ANÁLISIS DOCUMENTAL (CRÍTICO):
- PROHIBIDO USAR TEXTOS GENÉRICOS: No uses "Mejora 1", "Característica 2". Debes extraer los nombres reales, conceptos reales y procesos reales de la documentación.
- ANÁLISIS EXHAUSTIVO: Lee CADA LÍNEA de la documentación adjunta. Extrae la esencia de los cambios, nuevas funcionalidades (ej. "Bonos Fiscales", "Certificados", "Ley 25.360"), configuraciones y el impacto en el flujo de trabajo.
- ORIENTACIÓN AL CLIENTE: Traduce el lenguaje técnico a valor de negocio. Explica CÓMO esta funcionalidad mejora su día a día (ej. "Provisión automática", "Compensación Cruzada").
- DESCRIPTIVO Y DETALLADO: Las descripciones deben ser ricas en contenido. En lugar de "Mejora en impuestos", usa "Adecuar el tablero para reflejar la DDJJ de ARCA".
- ESTRUCTURA LÓGICA: Organiza la presentación como una historia: 1. Portada, 2. Objetivo, 3. Alcance (pasos), 4. Dashboard/Tarjetas, 5. Conceptos/Grilla, 6. Explicación de cambios (Retenciones/Provisión), 7. Cierre.
- CONCISIÓN VISUAL: Usa viñetas, tarjetas o pasos cortos pero LLENOS DE INFORMACIÓN REAL.
- Usa Montserrat (Bold para títulos, Medium para cuerpo).
- Los iconos deben ser nombres válidos de Lucide React y estar relacionados con el contenido.`;

export async function generatePresentation(topic: string, attachments?: Attachment[]): Promise<Presentation> {
  const hasAttachments = attachments && attachments.length > 0;
  const attachmentInstruction = hasAttachments 
    ? "ES OBLIGATORIO REVISAR DETALLADAMENTE LOS ADJUNTOS. Extrae la información técnica y conviértela en una presentación de valor para el cliente."
    : "Basa la presentación en tu conocimiento sobre el tema, enfocándote en el valor para el cliente.";

  const prompt = `Crea una presentación institucional detallada y exhaustiva de 8 a 10 slides sobre: "${topic}". 
    ${attachmentInstruction}
    Sigue estrictamente el manual de marca de Finnegans (Navy, Blue, Purple, White).
    
    INSTRUCCIONES DE CONTENIDO (MUY IMPORTANTE):
    - NO generes slides vacías o con títulos genéricos.
    - LLENA los campos 'description', 'items', 'text', 'gridItems' con la INFORMACIÓN REAL extraída de los documentos.
    - Si el documento habla de "Nuevos Conceptos", lístalos TODOS en un layout 'concepts' o 'grid'.
    - Si el documento habla de un "Dashboard", detalla qué paneles tiene en un layout 'grid'.
    - Si el documento explica un cambio en "Retenciones" o procesos, explícalo en un layout 'highlight' o 'two-column'.
    
    ESTRUCTURA SUGERIDA DE SLIDES (Adapta según la documentación para maximizar el detalle):
    Slide 1: bg: '#04102d', layout: 'title'. Título: "${topic}". Subtítulo: Resumen potente de la solución.
    Slide 2: bg: '#ffffff', layout: 'list'. Título: "Nuestro objetivo". Texto y viñetas con el desglose claro de la mejora.
    Slide 3: bg: '#4cc3ff', layout: 'process'. Título: "¿Qué incluye esta mejora?" o "Alcance". 4 pasos o fases reales del proyecto.
    Slide 4: bg: '#04102d', layout: 'grid'. Título: "Dashboard" o "Módulos". 3 tarjetas con los paneles o características principales.
    Slide 5: bg: '#8694ff', layout: 'concepts'. Título: "Ampliación de Conceptos" o "Nuevas Funcionalidades". Grilla con los conceptos específicos mencionados en el doc.
    Slide 6: bg: '#ffffff', layout: 'highlight'. Título: "El Cambio" o "Retenciones". Antes vs Ahora, explicando la nueva lógica.
    Slide 7: bg: '#4cc3ff', layout: 'two-column'. Título: "Provisión Contable" o "Beneficios". Destacar características clave como "Compensación Cruzada".
    Slide 8: bg: '#04102d', layout: 'title'. Título "Muchas Gracias". Subtítulo "Finnegans".
    
    INSTRUCCIONES ADICIONALES:
    - Si la documentación es muy extensa, puedes agregar hasta 2 slides extra (total 10) usando los layouts disponibles para cubrir toda la información relevante.
    - Asegúrate de que los textos en 'description', 'items', 'text' sean descriptivos, profesionales y expliquen claramente el "qué" y el "para qué" de cada punto.`;

  return callGemini(prompt, attachments);
}

export async function refinePresentation(currentPresentation: Presentation, instruction: string): Promise<Presentation> {
  const prompt = `Tengo esta presentación: ${JSON.stringify(currentPresentation)}.
    APLICA ESTA CORRECCIÓN: "${instruction}".
    Asegúrate de que el texto sea conciso, orientado al cliente y no desborde los contenedores.`;

  return callGemini(prompt);
}

async function callGemini(prompt: string, attachments?: Attachment[]): Promise<Presentation> {
  const parts: any[] = [{ text: MASTER_SYSTEM_INSTRUCTION }, { text: prompt }];

  if (attachments && attachments.length > 0) {
    attachments.forEach(att => {
      if (att.mimeType.startsWith('image/') || att.mimeType === 'application/pdf') {
        parts.push({ inlineData: { data: att.data, mimeType: att.mimeType } });
      } else {
        parts.push({ text: `\n\nREF (${att.name}):\n${att.data.substring(0, 8000)}` });
      }
    });
  }

  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: { parts },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          slides: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                layout: { type: Type.STRING, enum: ['title', 'two-column', 'grid', 'list', 'highlight', 'process', 'concepts'] },
                bg: { type: Type.STRING, description: "Debe ser uno de: #04102d, #4cc3ff, #8694ff, #ffffff" },
                content: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    subtitle: { type: Type.STRING, description: "Aparecerá en el marco superior izquierdo" },
                    description: { type: Type.STRING },
                    icon: { type: Type.STRING },
                    items: { type: Type.ARRAY, items: { type: Type.STRING } },
                    leftColumn: { type: Type.OBJECT, properties: { title: { type: Type.STRING }, text: { type: Type.STRING }, icon: { type: Type.STRING } } },
                    rightColumn: { type: Type.OBJECT, properties: { title: { type: Type.STRING }, text: { type: Type.STRING }, icon: { type: Type.STRING } } },
                    gridItems: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { title: { type: Type.STRING }, text: { type: Type.STRING }, icon: { type: Type.STRING } } } }
                  },
                  required: ["title"]
                }
              },
              required: ["id", "layout", "bg", "content"]
            }
          }
        },
        required: ["title", "slides"]
      }
    }
  });

  try {
    if (!response.text) {
      throw new Error("La IA devolvió una respuesta vacía.");
    }
    const cleanedText = cleanJsonResponse(response.text);
    return JSON.parse(cleanedText) as Presentation;
  } catch (e) {
    console.error("Raw AI response:", response.text);
    console.error("Parse error:", e);
    throw new Error(`Error al procesar la respuesta: ${(e as Error).message}. Intenta generar de nuevo.`);
  }
}
