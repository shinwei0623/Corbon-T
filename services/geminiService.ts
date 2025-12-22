import { GoogleGenAI } from "@google/genai";

export const identifyTreeSpecies = async (base64Image: string): Promise<string> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.warn("No API Key provided for Gemini.");
    return "API Key Missing";
  }
  
  const ai = new GoogleGenAI({ apiKey });

  try {
    // Clean base64 string if it contains metadata header
    const cleanBase64 = base64Image.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, "");

    const model = 'gemini-2.5-flash';
    
    const response = await ai.models.generateContent({
      model: model,
      contents: {
        parts: [
            {
                inlineData: {
                    mimeType: 'image/jpeg',
                    data: cleanBase64
                }
            },
            {
                text: "Analyze this image of a tree part (leaf, bark, or flower). Identify the tree species most likely found in Taiwan forests. Return ONLY the common name (and scientific name in brackets if possible). If unsure, return '無法辨識'."
            }
        ]
      }
    });

    return response.text.trim();
  } catch (error) {
    console.error("Gemini identification failed:", error);
    return "辨識失敗";
  }
};

interface DimensionResult {
  dbh: number | null;
  height: number | null;
}

export const estimateTreeDimensions = async (base64Image: string): Promise<DimensionResult> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) return { dbh: null, height: null };

  const ai = new GoogleGenAI({ apiKey });

  try {
    const cleanBase64 = base64Image.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, "");
    
    const prompt = `
      Analyze this full-view image of a forest tree. 
      Based on the visual perspective, typical tree proportions, and environment cues, ESTIMATE the following:
      1. Diameter at Breast Height (DBH) in centimeters (cm).
      2. Tree Height (H) in meters (m).
      
      Return ONLY a raw JSON object with no markdown formatting:
      {
        "dbh": number,
        "height": number
      }
      
      If the image is not a tree or dimensions cannot be guessed, return nulls.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          { inlineData: { mimeType: 'image/jpeg', data: cleanBase64 } },
          { text: prompt }
        ]
      },
      config: {
        responseMimeType: 'application/json'
      }
    });

    const text = response.text.trim();
    const jsonStr = text.replace(/```json|```/g, '');
    return JSON.parse(jsonStr) as DimensionResult;
  } catch (error) {
    console.error("Gemini dimension estimation failed:", error);
    return { dbh: null, height: null };
  }
};

interface AnalysisResult {
  carbonCo2e: number | null;
  advice: string;
}

export const analyzeTreeData = async (
  species: string, 
  dbh: number, 
  height: number,
  notes: string
): Promise<AnalysisResult> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) return { carbonCo2e: null, advice: "API Key Missing" };

  const ai = new GoogleGenAI({ apiKey });

  try {
    const prompt = `
      你是台灣林業專家與碳匯估算專家。
      請依據以下數據進行分析：
      1. 樹種: ${species}
      2. 胸高直徑 (DBH): ${dbh} cm
      3. 樹高 (H): ${height} m
      4. 備註狀況: ${notes || "無特殊狀況"}

      任務 A：估算碳儲存量 (Carbon Stock in kg CO2e)
      - 請優先依據台灣《林業叢刊第305號》中的異速生長方程式 (Allometric Equations) 係數進行計算。
      - 若該樹種不在手冊中，請使用 IPCC 相關樹種或闊葉樹/針葉樹的一般公式估算。
      - 計算步驟：材積(V) -> 生物量(Biomass) -> 碳儲存量(Carbon Stock) -> 二氧化碳當量(CO2e)。
      - 若樹種為「無法辨識」或數據極端異常導致無法計算，請回傳 null。

      任務 B：專家建議 (Expert Advice)
      - 針對樹木生長狀況（基於 DBH 與樹高的比例是否健康）。
      - 針對備註中的狀況提供維護建議（如空心、病蟲害）。
      - 簡短評價此樹木的碳匯效益等級（高/中/低）。

      請以純 JSON 格式回傳，不要有 Markdown 標記，格式如下：
      {
        "carbonCo2e": number (或 null),
        "advice": "你的專家建議文字..."
      }
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json'
      }
    });

    const text = response.text.trim();
    // Remove potential markdown code blocks if any remain (though responseMimeType usually handles this)
    const jsonStr = text.replace(/```json|```/g, '');
    return JSON.parse(jsonStr) as AnalysisResult;

  } catch (error) {
    console.error("Gemini analysis failed:", error);
    return { carbonCo2e: null, advice: "專家系統連線失敗，請稍後再試。" };
  }
};