
import { GoogleGenAI, Type } from "@google/genai";
import { ComprehensiveReport, Industry, Language } from "../types";

const reportSchema = {
  type: Type.OBJECT,
  properties: {
    overallHealthScore: { type: Type.NUMBER },
    summary: { type: Type.STRING },
    metrics: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          label: { type: Type.STRING },
          value: { type: Type.NUMBER },
          unit: { type: Type.STRING },
          trend: { type: Type.STRING },
          status: { type: Type.STRING }
        }
      }
    },
    cashFlow: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          month: { type: Type.STRING },
          revenue: { type: Type.NUMBER },
          expenses: { type: Type.NUMBER },
          profit: { type: Type.NUMBER }
        }
      }
    },
    risks: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          category: { type: Type.STRING },
          score: { type: Type.NUMBER },
          description: { type: Type.STRING },
          recommendation: { type: Type.STRING }
        }
      }
    },
    recommendations: {
      type: Type.ARRAY,
      items: { type: Type.STRING }
    },
    products: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          provider: { type: Type.STRING },
          type: { type: Type.STRING },
          description: { type: Type.STRING },
          interestRate: { type: Type.STRING },
          suitabilityReason: { type: Type.STRING }
        }
      }
    },
    benchmarkComparison: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          metric: { type: Type.STRING },
          businessValue: { type: Type.NUMBER },
          industryAverage: { type: Type.NUMBER }
        }
      }
    }
  },
  required: ["overallHealthScore", "summary", "metrics", "cashFlow", "risks", "recommendations", "products", "benchmarkComparison"]
};

export const analyzeFinancialData = async (
  rawText: string,
  industry: Industry,
  lang: Language
): Promise<ComprehensiveReport> => {
  // Initialize SDK inside the function to ensure fresh context/key usage
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `
    Act as a senior financial analyst and SME consultant. 
    Analyze the following raw financial data (GST data, bank statements, or ledger exports) for a business in the ${industry} industry.
    
    Data:
    ${rawText}

    Task:
    1. Calculate key financial metrics (Net Profit Margin, Current Ratio, Debt-to-Equity, Cash Runway).
    2. Generate 6 months of historical/projected cash flow data for visualization.
    3. Perform a creditworthiness risk assessment.
    4. Provide industry-specific benchmarking comparison.
    5. Suggest 3-5 cost optimization strategies.
    6. Recommend financial products (Loans/Insurance) from banks/NBFCs tailored to this data.
    7. Provide the report in ${lang} language.

    Format the output as a valid JSON object following the specified schema.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: reportSchema,
        thinkingConfig: { thinkingBudget: 8000 }
      },
    });

    const result = JSON.parse(response.text || '{}');
    return result as ComprehensiveReport;
  } catch (error) {
    console.error("Analysis Error:", error);
    throw new Error("Failed to analyze financial data. Please ensure the input is valid.");
  }
};
