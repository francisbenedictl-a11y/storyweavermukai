import { GoogleGenAI, Type, Modality } from "@google/genai";
import { StoryPageData } from '../types';

let ai: GoogleGenAI | null = null;
if (process.env.API_KEY) {
  ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
}

export const isApiKeySet = (): boolean => !!ai;

const storySchema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      page: {
        type: Type.NUMBER,
        description: 'The page number, starting from 1.',
      },
      text: {
        type: Type.STRING,
        description: 'The story text for this page.',
      },
      imagePrompt: {
        type: Type.STRING,
        description: 'A detailed, vibrant prompt for an illustration of this page.',
      },
    },
    required: ["page", "text", "imagePrompt"],
  },
};

export const generateStory = async (prompt: string): Promise<StoryPageData[]> => {
  if (!ai) {
    throw new Error("Gemini API key is not configured.");
  }
  const systemInstruction = `You are a master storyteller for children. Create a short, engaging story based on the user's topic.
The story must be divided into exactly 5 pages.
For each page, provide the text for the story and a concise, descriptive prompt for a storybook-style illustration.
Return the output as a JSON array of objects as defined by the provided schema.`;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
    config: {
      systemInstruction,
      responseMimeType: "application/json",
      responseSchema: storySchema,
    },
  });

  const jsonStr = response.text.trim();
  const storyData = JSON.parse(jsonStr) as StoryPageData[];
  return storyData;
};

const generateImage = async (parts: any[], model: string): Promise<string> => {
  if (!ai) {
    throw new Error("Gemini API key is not configured.");
  }
  const response = await ai.models.generateContent({
    model,
    contents: { parts },
    config: {
      responseModalities: [Modality.IMAGE, Modality.TEXT],
    },
  });

  for (const part of response.candidates[0].content.parts) {
    if (part.inlineData?.data) {
      const base64ImageBytes: string = part.inlineData.data;
      const mimeType = part.inlineData.mimeType;
      return `data:${mimeType};base64,${base64ImageBytes}`;
    }
  }

  throw new Error("Could not generate image. The model may have refused the request.");
};


export const generateImageFromPrompt = async (prompt: string): Promise<string> => {
    const textPart = { text: `Create a vibrant, beautiful, child-friendly storybook illustration of: ${prompt}` };
    return generateImage([textPart], 'gemini-2.5-flash-image-preview');
};

export const editImage = async (base64Image: string, mimeType: string, prompt: string): Promise<string> => {
    const imagePart = {
      inlineData: {
        data: base64Image,
        mimeType: mimeType,
      },
    };
    const textPart = { text: prompt };

    return generateImage([imagePart, textPart], 'gemini-2.5-flash-image-preview');
};