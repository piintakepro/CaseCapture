
import { GoogleGenAI, Type } from "@google/genai";
import { FormData, Lead } from "../types";

// Always use a named parameter for the API key and obtain it from process.env.API_KEY
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function analyzeIntake(formData: any, files: {name: string, data: string, type: string}[]): Promise<Partial<Lead>> {
  // If no API key, return a mock response for the demo flow
  if (!process.env.API_KEY || process.env.API_KEY === 'undefined') {
    return {
      score: 72,
      summary: "Simulated analysis: Clear liability case based on user description. Potential disc injury indicated by neck pain reports. (Connect Gemini API for real analysis)",
      redFlags: ["Limited documentation uploaded"],
      profitEstimate: { gross: "$30,000 - $50,000", net: "$15,000 - $28,000" },
      financials: {
        medicalBillsTotal: 0,
        liens: [],
        policyLimits: "Unknown"
      }
    };
  }

  // Basic Text Tasks (e.g., triage) should use gemini-3-flash-preview
  const model = 'gemini-3-flash-preview';
  const todayDate = new Date();
  const todayStr = todayDate.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  
  const systemInstruction = `
    Today's Date: ${todayStr}.
    You are an expert Personal Injury Case Triage Assistant for a Florida law firm.
    Your task is to analyze intake data and attached images/PDFs to determine case viability.
    
    CASE SCORING FACTORS:
    - Evidence strength: HIGH score if user has or knows of video evidence, police reports, or clear medical documentation.
    - Liability: Clear fault of others increases score.
    - Damages: Severity of reported injuries and medical treatment.
    
    CRITICAL DATE HANDLING:
    - Current System Date is ${todayStr}.
    - Florida has a 2-year Statute of Limitations for most negligence cases.
    - Flag as "Urgent" if the statute is within 6 months of expiring.

    Structure your response as JSON with:
    - score: 1-100 (viability)
    - summary: plain English case summary paragraph
    - redFlags: array of potential issues
    - profitEstimate: { gross: string, net: string }
    - details: deeper analysis notes including how evidence knowledge affects the score
    - financials: { medicalBillsTotal: number, liens: [{provider: string, amount: number}], policyLimits: string }
  `;

  const prompt = `
    New Intake Submission (Submitted on ${todayStr}):
    Client: ${formData.clientName}
    Accident Type: ${formData.accidentType}
    Accident Date: ${formData.accidentDate}
    Location: ${formData.accidentLocation}
    Description: ${formData.faultDetails}
    Injuries: ${formData.injuries}
    Treatment: ${formData.treatment}
    Known Evidence (Not Uploaded): ${formData.additionalEvidence || 'None reported'}
    
    Please analyze facts and assess the case. Verify if the accident date is valid relative to ${todayStr}. 
    Factor the existence of other evidence (Dashcam, Police Reports, etc.) into the score even if not yet uploaded.
  `;

  const parts: any[] = [{ text: prompt }];
  
  for (const file of files) {
    parts.push({
      inlineData: {
        data: file.data.split(',')[1],
        mimeType: file.type
      }
    });
  }

  try {
    const response = await ai.models.generateContent({
      model,
      contents: { parts },
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.NUMBER },
            summary: { type: Type.STRING },
            redFlags: { type: Type.ARRAY, items: { type: Type.STRING } },
            profitEstimate: {
              type: Type.OBJECT,
              properties: {
                gross: { type: Type.STRING },
                net: { type: Type.STRING }
              }
            },
            details: { type: Type.STRING },
            financials: {
              type: Type.OBJECT,
              properties: {
                medicalBillsTotal: { type: Type.NUMBER },
                liens: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      provider: { type: Type.STRING },
                      amount: { type: Type.NUMBER }
                    }
                  }
                },
                policyLimits: { type: Type.STRING }
              }
            }
          },
          required: ["score", "summary", "redFlags", "profitEstimate", "details", "financials"]
        }
      }
    });

    return JSON.parse(response.text || '{}');
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return {
      score: 50,
      summary: "Error occurred during AI analysis. Please review manually.",
      redFlags: ["System processing error"],
      profitEstimate: { gross: "N/A", net: "N/A" },
      financials: { medicalBillsTotal: 0, liens: [], policyLimits: "Unknown" }
    };
  }
}
