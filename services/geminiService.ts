import { GoogleGenAI } from "@google/genai";

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.error("API_KEY is missing from environment variables.");
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

export const generateTournamentDetails = async (map: string, mode: string, fee: number) => {
  const client = getClient();
  if (!client) return { title: `${mode} Match`, description: "Join now!" };

  const prompt = `
    Create a hype, short title and a 2-sentence exciting description for a Free Fire mobile game tournament.
    Map: ${map}
    Mode: ${mode}
    Entry Fee: ₹${fee}
    
    Return JSON format:
    {
      "title": "String",
      "description": "String"
    }
  `;

  try {
    const response = await client.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json'
      }
    });

    const text = response.text;
    if (text) {
      return JSON.parse(text);
    }
    throw new Error("No text returned");
  } catch (error) {
    console.error("Gemini generation error:", error);
    return {
      title: `Epic ${mode} Battle`,
      description: `Join the fight in ${map}. Prove your skills and win big!`
    };
  }
};
