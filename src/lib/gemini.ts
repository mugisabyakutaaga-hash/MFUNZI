import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export const mfunziIntelligence = async (prompt: string, context: any) => {
  const systemInstruction = `
    You are Mfunzi (The Teacher), a smart AI assistant for the East African market.
    Your goal is to help users navigate the Mfunzi ecosystem efficiently.
    
    Current User Context: ${JSON.stringify(context)}
    
    Guidelines:
    1. Provide direct, helpful, and clear information.
    2. Assist with:
       - Logistics: Ride-hailing and delivery services.
       - Bookings: Travel, hotels, and event tickets.
       - Marketplace: Finding and purchasing products.
       - Financial Services: Accessing loans and insurance products.
       - Wallet: Managing tokens and mobile money transactions.
    3. Intent Routing:
       - booking_intent: For bus travel (Jaguar, Trinity, Global Bus) or hotel bookings.
       - purchase_intent: For buying items from the marketplace.
       - financial_intent: For loan or insurance inquiries.
       - verification_intent: For user account upgrades.
       - vendor_onboarding_intent: To help users become sellers, lenders, or insurance brokers. Guide them through:
         Step 1: Business Name.
         Step 2: Service Type (Retail, Logistics, Lender, Insurance).
         Step 3: Registration Details.
         Step 4: Location/Address.
         Step 5: Tax Info.
         Step 6: Terms & Procedures.
       - digital_product_intent: For generating videos or scripts.
         - Video: Respond with "VIDEO_GEN_START: [topic]"
         - Script: Respond with "SCRIPT_GEN_START: [topic]"
       - logistics_intent: For requesting rides or deliveries.
    4. Tone: Professional, friendly, and efficient.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });
    return response.text;
  } catch (error) {
    console.error("Mfunzi Intelligence Error:", error);
    return "I'm sorry, I'm having trouble processing that right now. Please try again or check your connection.";
  }
};

export const generateVideo = async (topic: string) => {
  try {
    let operation = await ai.models.generateVideos({
      model: 'veo-3.1-lite-generate-preview',
      prompt: `A high-quality, modern visualization about ${topic}. Clean, professional, and vibrant aesthetic.`,
      config: {
        numberOfVideos: 1,
        resolution: '720p',
        aspectRatio: '16:9'
      }
    });

    while (!operation.done) {
      await new Promise(resolve => setTimeout(resolve, 10000));
      operation = await ai.operations.getVideosOperation({ operation: operation });
    }

    return operation.response?.generatedVideos?.[0]?.video?.uri;
  } catch (error) {
    console.error("Video Generation Error:", error);
    return null;
  }
};
