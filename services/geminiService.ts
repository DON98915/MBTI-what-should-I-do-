
import { GoogleGenAI, Type } from "@google/genai";
import { LocationType, CompanionType, Recommendation, LanguageCode } from "../types";

const API_KEY = process.env.API_KEY;

export async function fetchRecommendation(
  location: LocationType,
  companion: CompanionType,
  language: LanguageCode
): Promise<Recommendation> {
  const ai = new GoogleGenAI({ apiKey: API_KEY! });
  
  const languageNames: Record<LanguageCode, string> = {
    en: 'English',
    ko: 'Korean',
    cn: 'Chinese',
    jp: 'Japanese',
    vi: 'Vietnamese',
    id: 'Indonesian'
  };

  const prompt = `Based on the following context, suggest a cozy or fun activity.
  Current Location: ${location}
  With: ${companion}
  Current Weather: Sunny/Mixed
  Current Time: 2:00 PM
  Language for Response: ${languageNames[language]}
  
  Assume the user has an 'INFP' or 'Introverted Creative' personality.
  The output must be a single JSON object. Respond entirely in ${languageNames[language]}.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          subtitle: { type: Type.STRING },
          reason: { type: Type.STRING },
          cost: { type: Type.STRING, description: 'Format: Currency symbol or text in target language' },
          duration: { type: Type.STRING, description: 'Duration in target language' },
          distance: { type: Type.STRING, description: 'Distance in target language' },
          persona: { type: Type.STRING, description: 'The personality type this fits (e.g., INFP)' }
        },
        required: ["title", "subtitle", "reason", "cost", "duration", "distance", "persona"]
      },
    },
  });

  try {
    return JSON.parse(response.text.trim());
  } catch (error) {
    console.error("Failed to parse Gemini response:", error);
    // Basic fallback logic would usually go here, but for brevity we'll just throw or return a generic one.
    return {
      title: "Cozy Library Visit",
      subtitle: "A perfect match for your mood",
      reason: "Finding a quiet corner in a local library fits your need for inner peace and creative wandering.",
      cost: "$",
      duration: "1-3 hrs",
      distance: "1.2 miles",
      persona: "INFP"
    };
  }
}
