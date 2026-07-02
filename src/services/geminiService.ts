import { ReportData } from "../types";

export type AIProvider = 'gemini' | 'openai';

export const expectedSchema = {
  participantName: "string",
  email: "string",
  date: "string",
  reportNumber: "string",
  toolType: "string",
  scenarioCount: 0,
  overallSummary: "string",
  scores: {
    practical: 0,
    cognitive: 0,
    ethical: 0,
    reflective: 0,
    emotional: 0
  },
  howYouDecide: {
    generalTrend: "string",
    dimensionInteraction: "string",
    decisionBuilding: "string"
  },
  situationHandling: {
    reflective: { examples: [{ scenario: "string", choice: "string", analysis: "string" }], synthesis: "string", frequencyLevel: "string" },
    practical: { examples: [{ scenario: "string", choice: "string", analysis: "string" }], synthesis: "string", frequencyLevel: "string" },
    emotional: { examples: [{ scenario: "string", choice: "string", analysis: "string" }], synthesis: "string", frequencyLevel: "string" },
    ethical: { examples: [{ scenario: "string", choice: "string", analysis: "string" }], synthesis: "string", frequencyLevel: "string" },
    cognitive: { examples: [{ scenario: "string", choice: "string", analysis: "string" }], synthesis: "string", frequencyLevel: "string" }
  },
  finalSynthesis: "string",
  strengths: ["string"],
  developmentAreas: ["string"],
  practicalGuidelines: ["string"],
  followUpPlan: [{ week: 1, goal: "string", exercise: "string", indicator: "string" }],
  customQuote: "string",
  finalConclusion: "string"
};

export async function testConnection(apiKey: string, provider: AIProvider): Promise<boolean> {
  try {
    if (provider === 'gemini') {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent?key=${apiKey}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: "ping" }] }]
        })
      });
      return response.ok;
    } else {
      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: "gpt-4o",
          messages: [{ role: "user", content: "ping" }],
          max_tokens: 5
        })
      });
      return response.ok;
    }
  } catch (error) {
    console.error("API connection test failed:", error);
    return false;
  }
}

export const defaultPromptAr = `أنت مصمم تقارير تحليلية أكاديمية متخصص في بناء تقارير تقييم سمات اتخاذ القرار بناءً على نموذج الحكمة الخماسي.

المهمة:
إنشاء تقرير نهائي محترف جاهز للطباعة بتنسيق عصري وفق نموذج الحكمة المتقدم.

✨ تغيير جوهري في منطق التحليل (قسم التعامل مع المواقف):
لا تبنِ الاستنتاجات على موقف واحد فقط. يجب أن يكون التحليل "قائم على الأنماط" (Pattern-Based Analysis):
1. لكل محور (التأملي، التنفيذي، العاطفي، الأخلاقي، المعرفي): اجمع كافة الاستجابات المرتبطة بها.
2. قم بتحليل التكرار (Frequency Analysis) لاستخراج الأنماط السلوكية الأكثر تكراراً.
3. اختر 2-3 مواقف كحد أقصى تمثل "النمط العام".
4. اكتب "قراءة تركيبية" لكل محور تشرح التوجه السلوكي المتكرر.
5. حدد "درجة تكرار النمط" (مستوى تكرار واضح، مستوى تكرار جزئي، تمثيل محدود).

يجب أن يحتوي التقرير على جميع البيانات المطلوبة بدقة.`;

export const defaultPromptEn = `You are an academic analytical report designer specialized in building decision-making trait evaluation reports based on the Five Wisdom Model.

Task:
Create a professional, print-ready final report in a modern format.

✨ Fundamental Change in Analysis Logic (Situation Handling section):
Do not build conclusions on a single situation. The analysis must be "Pattern-Based" (Pattern-Based Analysis):
1. For each axis (Reflective, Practical, Emotional, Ethical, Cognitive): Collect all associated responses.
2. Perform Frequency Analysis to extract the most recurring behavioral patterns.
3. Choose 2-3 maximum situations that best represent the "General Pattern".
4. Write a "Synthetic Reading" for each axis explaining the recurring behavioral tendency.
5. Determine "Pattern Frequency Level" (e.g., Clear Pattern, Partial Pattern, Limited Representation).`;

export async function analyzeReportData(
  inputData: any, 
  apiKey: string, 
  provider: AIProvider,
  language: 'ar' | 'en' = 'ar',
  customPrompt?: string | null
): Promise<ReportData> {
  const basePrompt = customPrompt || (language === 'ar' ? defaultPromptAr : defaultPromptEn);
  
  if (provider === 'gemini') {
    const prompt = `${basePrompt}\n\nالبيانات المدخلة (Input Data): \n${JSON.stringify(inputData)}`;
    const fullPrompt = `${prompt}\n\nيجب أن يكون الناتج حصراً بتنسيق JSON (بدون علامات Markdown) ويطابق الهيكلية التالية بالضبط:\n${JSON.stringify(expectedSchema, null, 2)}`;
    
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent?key=${apiKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: fullPrompt }] }],
        generationConfig: { responseMimeType: "application/json" }
      })
    });
    
    if (!response.ok) throw new Error(`Gemini API Request failed with status ${response.status}`);
    const json = await response.json();
    const text = json.candidates?.[0]?.content?.parts?.[0]?.text;
    
    if (!text) throw new Error("Empty response from Gemini");
    return JSON.parse(text.trim());
  } else {
    const prompt = `${basePrompt}\n\nيجب أن يكون الناتج حصراً بتنسيق JSON (بدون أي نصوص إضافية أو علامات Markdown) ويطابق الهيكلية التالية بالضبط:\n${JSON.stringify(expectedSchema, null, 2)}\n\nالبيانات المدخلة (Input Data): \n${JSON.stringify(inputData)}`;

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: "gpt-4o",
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" }
      })
    });

    if (!response.ok) throw new Error(`OpenAI API Request failed with status ${response.status}`);
    const json = await response.json();
    const text = json.choices[0].message.content;
    if (!text) throw new Error("Empty response from AI");
    return JSON.parse(text.trim());
  }
}

export async function chatWithAI(
  messages: { role: 'user' | 'assistant'; content: string }[],
  apiKey: string,
  provider: AIProvider
): Promise<string> {
  try {
    if (provider === 'gemini') {
      const geminiMessages = messages.map(msg => ({
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: msg.content }]
      }));
      
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent?key=${apiKey}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: geminiMessages
        })
      });
      
      if (!response.ok) throw new Error(`Gemini Chat Request failed with status ${response.status}`);
      const json = await response.json();
      const text = json.candidates?.[0]?.content?.parts?.[0]?.text;
      
      if (!text) throw new Error("No response from AI");
      return text;
    } else {
      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: "gpt-4o",
          messages: messages,
        })
      });
      
      if (!response.ok) throw new Error(`OpenAI Chat Request failed with status ${response.status}`);
      const json = await response.json();
      const text = json.choices[0].message.content;
      if (!text) throw new Error("No response from AI");
      return text;
    }
  } catch (error) {
    console.error("Chat Error:", error);
    throw error;
  }
}
