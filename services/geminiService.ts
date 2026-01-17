
import { GoogleGenAI, Type } from "@google/genai";
import { WordType, GameWord } from "../types";

export const generateGameWords = async (count: number = 16): Promise<GameWord[]> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: `Genera una lista de ${count} palabras en español para un juego de gramática avanzado. 
    Deben estar equilibradas entre las siguientes categorías:
    1. SUSTANTIVO
    2. VERBO
    3. ADJETIVO
    4. ARTICULO

    IMPORTANTE:
    - Incluye palabras que sean difíciles de clasificar o que presenten ambigüedad.
    - Usa palabras largas, técnicas o poco frecuentes (ej. "inconmensurable", "yuxtaponer", "paralelepípedo", "los", "aquellos").
    - Asegúrate de que los artículos incluyan formas determinadas, indeterminadas, masculinos, femeninos y neutros.
    - La dificultad debe ser progresiva: algunas simples (1), otras complejas (2) y algunas muy difíciles/engañosas (3).`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            text: { type: Type.STRING, description: "La palabra" },
            type: { 
              type: Type.STRING, 
              enum: [WordType.SUSTANTIVO, WordType.VERBO, WordType.ADJETIVO, WordType.ARTICULO],
              description: "La categoría gramatical" 
            },
            difficulty: { type: Type.INTEGER, description: "Nivel de dificultad 1-3" }
          },
          required: ["text", "type", "difficulty"]
        }
      }
    }
  });

  try {
    const jsonStr = response.text.trim();
    return JSON.parse(jsonStr);
  } catch (error) {
    console.error("Error parsing Gemini response:", error);
    // Fallback static data if AI fails
    return [
      { text: "Esternocleidomastoideo", type: WordType.SUSTANTIVO, difficulty: 3 },
      { text: "Inconmensurable", type: WordType.ADJETIVO, difficulty: 3 },
      { text: "Yuxtaponer", type: WordType.VERBO, difficulty: 2 },
      { text: "Aquellas", type: WordType.ARTICULO, difficulty: 2 },
      { text: "Constitucionalmente", type: WordType.ADJETIVO, difficulty: 3 },
      { text: "Desoxirribonucleico", type: WordType.ADJETIVO, difficulty: 3 },
      { text: "Transustanciación", type: WordType.SUSTANTIVO, difficulty: 3 },
      { text: "Unos", type: WordType.ARTICULO, difficulty: 1 },
    ] as GameWord[];
  }
};
