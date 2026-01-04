
import { GoogleGenAI, Type } from "@google/genai";
import { BookingData, AIAnalysisReport } from "./types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function analyzeMedSpaData(data: BookingData[]): Promise<AIAnalysisReport> {
  // We summarize the data for the prompt to avoid token limits while providing enough context
  const summary = {
    totalBookings: data.length,
    completed: data.filter(d => d.Appointment_Status === 'Completed').length,
    noShows: data.filter(d => d.Appointment_Status === 'No-show').length,
    cancelled: data.filter(d => d.Appointment_Status === 'Cancelled').length,
    totalRevenue: data.reduce((sum, d) => sum + d.Revenue, 0),
    channels: data.reduce((acc: any, d) => {
      acc[d.Booking_Channel] = (acc[d.Booking_Channel] || 0) + 1;
      return acc;
    }, {}),
    missedCalls: data.filter(d => d.Call_Status === 'Missed').length,
    treatmentPerformance: data.reduce((acc: any, d) => {
      acc[d.Treatment_Category] = (acc[d.Treatment_Category] || 0) + d.Revenue;
      return acc;
    }, {}),
    clientSegmentRevenue: data.reduce((acc: any, d) => {
      acc[d.Client_Type] = (acc[d.Client_Type] || 0) + d.Revenue;
      return acc;
    }, {}),
    membershipCount: data.filter(d => d.Membership_Status === 'Yes').length
  };

  const prompt = `
    You are a senior business intelligence and analytics assistant specializing in MedSpa and aesthetic clinic operations.
    Analyze the following summarized MedSpa booking data and provide a strategic executive report.
    
    Data Summary:
    ${JSON.stringify(summary, null, 2)}
    
    Industry: MedSpa / Aesthetic Clinic
    Goal: Increase revenue per client, reduce no-shows, optimize staff scheduling, and improve booking conversion.

    STRICT RULES:
    - Write as if speaking to a MedSpa owner.
    - Avoid technical jargon.
    - Focus on money, time, and decisions.
    - Quantify impact whenever possible (percentages, revenue loss, gains).
    - Highlight missed opportunities clearly.
    - Separate CALL insights and ONLINE insights.
    - Compare CALL vs ONLINE where relevant.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          executiveSummary: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "3-5 high-level bullet points for the owner."
          },
          keyInsights: {
            type: Type.OBJECT,
            properties: {
              calls: { type: Type.STRING },
              onlineBookings: { type: Type.STRING },
              combinedPerformance: { type: Type.STRING }
            },
            required: ["calls", "onlineBookings", "combinedPerformance"]
          },
          revenueIntelligence: {
            type: Type.OBJECT,
            properties: {
              working: { type: Type.STRING },
              underperforming: { type: Type.STRING }
            },
            required: ["working", "underperforming"]
          },
          noShowAnalysis: {
            type: Type.OBJECT,
            properties: {
              metrics: { type: Type.STRING },
              businessImpact: { type: Type.STRING }
            },
            required: ["metrics", "businessImpact"]
          },
          clientBehavior: {
            type: Type.OBJECT,
            properties: {
              newVsReturning: { type: Type.STRING },
              vipPatterns: { type: Type.STRING }
            },
            required: ["newVsReturning", "vipPatterns"]
          },
          operationalBottlenecks: {
            type: Type.OBJECT,
            properties: {
              missedCalls: { type: Type.STRING },
              bookingDropOffs: { type: Type.STRING },
              idleCapacity: { type: Type.STRING }
            },
            required: ["missedCalls", "bookingDropOffs", "idleCapacity"]
          },
          recommendations: {
            type: Type.OBJECT,
            properties: {
              shortTerm: { type: Type.STRING },
              midTerm: { type: Type.STRING }
            },
            required: ["shortTerm", "midTerm"]
          },
          finalMessage: {
            type: Type.STRING,
            description: "One paragraph summary as a trusted advisor."
          }
        },
        required: [
          "executiveSummary", "keyInsights", "revenueIntelligence", 
          "noShowAnalysis", "clientBehavior", "operationalBottlenecks", 
          "recommendations", "finalMessage"
        ]
      }
    }
  });

  return JSON.parse(response.text);
}
