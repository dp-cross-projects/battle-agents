import { GoogleGenAI } from '@google/genai';
import { LLMProvider } from './LLMProvider.js';

export class GeminiProvider implements LLMProvider {
  private genAI: GoogleGenAI;
  private modelName: string;

  constructor(apiKey: string, modelName: string) {
    if (!apiKey) {
      throw new Error('Gemini API key is required. Please set the GEMINI_API_KEY environment variable.');
    }
    this.genAI = new GoogleGenAI({ apiKey });
    this.modelName = modelName;
  }

  async generateText(prompt: string, systemInstruction?: string): Promise<string> {
    const response = await this.genAI.models.generateContent({
      model: this.modelName,
      contents: prompt,
      config: systemInstruction ? { systemInstruction } : undefined,
    });

    return response.text ?? '';
  }

  async generateStructuredJSON<T>(prompt: string, schema: unknown, systemInstruction?: string): Promise<T> {
    const response = await this.genAI.models.generateContent({
      model: this.modelName,
      contents: prompt,
      config: {
        ...(systemInstruction ? { systemInstruction } : {}),
        responseMimeType: 'application/json',
        responseJsonSchema: schema,
      },
    });

    const text = response.text ?? '';
    try {
      return JSON.parse(text) as T;
    } catch (error) {
      throw new Error(`Failed to parse structured JSON from Gemini response: ${text}. Error: ${error}`);
    }
  }
}
