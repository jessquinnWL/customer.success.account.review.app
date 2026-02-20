
import { GoogleGenAI, Type } from "@google/genai";
import { AccountData } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const withRetry = async <T>(fn: () => Promise<T>, retries = 3, delay = 1500): Promise<T> => {
  try {
    return await fn();
  } catch (error: any) {
    const isRetryable = error?.status === 'UNAVAILABLE' || error?.code === 503 || (error?.message && error.message.includes('503'));
    if (retries > 0 && isRetryable) {
      await new Promise(resolve => setTimeout(resolve, delay));
      return withRetry(fn, retries - 1, delay * 2);
    }
    throw error;
  }
};

const cleanJsonResponse = (text: string) => {
  return text.replace(/```json/g, '').replace(/```/g, '').trim();
};

export const fetchAccountData = async (businessId: string): Promise<AccountData> => {
  return withRetry(async () => {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `You are an enterprise CSM analyst. Process a business intelligence request for ID: ${businessId}.
      
      This account has data coming from:
      - Salesforce (ARR, Renewal, Sales Volume)
      - Zoho (Account Ownership, Tier, Industry)
      - Planhat (Journey Stage, Health Score, Onboarding Activity)
      - Intercom (Support Tickets, Response Times, Chat Activity)

      Synthesize these sources into a professional SuccessDeck Profile. 
      CRITICAL: The healthScore MUST be on a scale of 1 to 10 (e.g., 7.4).
      
      Provide:
      1. A healthScore (1-10) based on Planhat/Intercom data.
      2. A journeyStage (Onboarding, Implementation, Adoption, Optimization, or Expansion).
      3. Exactly 8 Metrics with sources tagged (Salesforce, Zoho, Planhat, Intercom).

      Metrics to include:
      - Annual Recurring Revenue (Source: Salesforce)
      - Current Health Score (Source: Planhat)
      - Support Ticket Volume (Source: Intercom)
      - Days in Current Stage (Source: Planhat)
      - Last 30d Platform Usage (Source: n8n Pipeline)
      - Total Open Opportunities (Source: Salesforce)
      - Account Maturity Index (Source: Zoho)
      - Support Response Time (Source: Intercom)

      Ensure the summary sounds like an executive partnership briefing. Use 'Tier' for the business category.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            name: { type: Type.STRING },
            industry: { type: Type.STRING },
            tier: { type: Type.STRING },
            renewalDate: { type: Type.STRING },
            healthScore: { type: Type.NUMBER },
            journeyStage: { type: Type.STRING },
            usageHistory: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  date: { type: Type.STRING },
                  activeUsers: { type: Type.NUMBER },
                  apiCalls: { type: Type.NUMBER }
                }
              }
            },
            features: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  adoptionRate: { type: Type.NUMBER }
                }
              }
            },
            metrics: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  label: { type: Type.STRING },
                  value: { type: Type.STRING },
                  change: { type: Type.NUMBER },
                  trend: { type: Type.STRING },
                  category: { type: Type.STRING },
                  source: { type: Type.STRING },
                  description: { type: Type.STRING }
                }
              }
            },
            summary: { type: Type.STRING },
            strategicGoals: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ["id", "name", "healthScore", "journeyStage", "metrics", "summary", "strategicGoals"]
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("Empty response from AI");
    return JSON.parse(cleanJsonResponse(text));
  });
};

export const generateFollowUpEmail = async (account: AccountData): Promise<string> => {
  return withRetry(async () => {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Write a professional follow-up email for ${account.name}. 
      Reference the Health Score of ${account.healthScore}/10.
      Reference specific data from Salesforce, Planhat (Stage: ${account.journeyStage}), and Intercom.
      
      Strategic Goals: ${account.strategicGoals.join(', ')}`,
    });
    return response.text || "Failed to generate email draft.";
  });
};
