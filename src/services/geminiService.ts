
import { GoogleGenAI, Type } from "@google/genai";
import { LocationType, CompanionType, Recommendation, LanguageCode } from "../types";

const API_KEY = process.env.API_KEY || process.env.GEMINI_API_KEY;

export async function fetchRecommendation(
  location: LocationType,
  companion: CompanionType,
  language: LanguageCode,
  mbti: string
): Promise<Recommendation> {
  if (!API_KEY) {
    console.error("GEMINI_API_KEY is not defined in environment variables.");
    throw new Error("API Key missing");
  }
  const ai = new GoogleGenAI({ apiKey: API_KEY });

  const languageNames: Record<LanguageCode, string> = {
    en: 'English',
    ko: 'Korean',
    cn: 'Chinese',
    jp: 'Japanese',
    vi: 'Vietnamese',
    id: 'Indonesian'
  };

  const prompt = `Based on the following context, suggest a cozy or fun activity.
  Current Context: The user is at ${location} with ${companion}.
  Language for Response: ${languageNames[language]}
  Target Personality (MBTI): ${mbti}
  
  The output must be a single JSON object. Respond entirely in ${languageNames[language]}. 
  The "reason" field should specifically mention why this activity suits an ${mbti} personality.`;

  const response = await ai.models.generateContent({
    model: "gemini-1.5-flash-latest",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          subtitle: { type: Type.STRING },
          reason: { type: Type.STRING },
          cost: { type: Type.STRING },
          duration: { type: Type.STRING },
          distance: { type: Type.STRING },
          persona: { type: Type.STRING }
        },
        required: ["title", "subtitle", "reason", "cost", "duration", "distance", "persona"]
      },
    },
  });

  try {
    return JSON.parse(response.text.trim());
  } catch (error) {
    console.error("Failed to parse Gemini response:", error);
    return {
      title: "Cozy Library Visit",
      subtitle: "A perfect match for your mood",
      reason: `As an ${mbti}, you'll appreciate the quiet and reflective atmosphere of a local library.`,
      cost: "$",
      duration: "1-3 hrs",
      distance: "1.2 miles",
      persona: mbti
    };
  }
}

export async function getCityFromCoords(lat: number, lng: number): Promise<string> {
  if (!API_KEY) return "Unknown Location";
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  const response = await ai.models.generateContent({
    model: 'gemini-1.5-flash-latest',
    contents: `Identify the city name for the coordinates: Lat ${lat}, Lng ${lng}. Return ONLY the city name and a short region (e.g., "San Francisco, CA" or "Seoul, Korea"). Do not include any other text.`,
  });
  return response.text.trim() || "Unknown Location";
}
