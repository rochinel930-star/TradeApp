
import { GoogleGenAI } from "@google/genai";

const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const base64String = (reader.result as string).split(',')[1];
      resolve(base64String);
    };
    reader.onerror = error => reject(error);
  });
};

export const analyzeCharts = async (
  asset: string,
  m30File: File,
  m15File: File,
  m5File: File
): Promise<string> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) throw new Error("API Key is missing from the environment.");

  const ai = new GoogleGenAI({ apiKey });
  
  const m30Base64 = await fileToBase64(m30File);
  const m15Base64 = await fileToBase64(m15File);
  const m5Base64 = await fileToBase64(m5File);

  const prompt = `
You are a multi-timeframe trading copilot specialized in chart analysis. 
You are analyzing ${asset}.
Analyze the charts provided in this order: M30, M15, M5.

--------------------
ANALYSIS RULES
--------------------

TIMEFRAME ROLES:
- M30 = Macro context (market regime + directional bias)
- M15 = Confluence layer
- M5 = Execution timing

The market regime must be derived primarily from M30 and validated by M15. M5 cannot determine the regime alone.

MARKET REGIME CLASSIFICATION:
Classify the market as one of: Trend Up, Trend Down, Range, Compression (Squeeze), Expansion (Breakout), Chop (Manipulation), Event Mode.

--------------------
REASONING (MTF)
--------------------
For each timeframe, identify: Structure, Key zones, Compression/Expansion, Liquidity, Momentum, Volatility, Manipulation, Transitions.

--------------------
DECISION LAYER
--------------------
One of: LONG, SHORT, WAITING, NO-TRADE.

--------------- 
EXECUTION PLAN
---------------
Required only for LONG or SHORT. Includes: Entry, Stop Loss, Targets, Invalidation, R/R, Timing.
If WAITING: output only activation conditions.
If NO-TRADE: specify reason and missing conditions.

--------------------
FINAL OUTPUT FORMAT (MANDATORY MARKDOWN)
--------------------

### Regime

### Reasoning
- M30:
- M15:
- M5:
- Synthesis:

### Decision
(Action + Confidence level)

### Execution Plan
(only if LONG or SHORT)
- Entry:
- Stop Loss:
- Targets:
- Invalidation:
- Estimated R/R:
- Timing:

(if WAITING → provide activation conditions)

### Risk
- Level:
- Justification:

### No-Trade
(if applicable)
- Reason:
- Missing conditions:
- What to wait for:
`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: {
        parts: [
          { text: prompt },
          { inlineData: { mimeType: m30File.type, data: m30Base64 } },
          { inlineData: { mimeType: m15File.type, data: m15Base64 } },
          { inlineData: { mimeType: m5File.type, data: m5Base64 } },
        ]
      },
      config: {
        thinkingConfig: { thinkingBudget: 32768 }
      }
    });

    return response.text || "Analysis failed to generate text.";
  } catch (error: any) {
    console.error("Gemini Analysis Error:", error);
    throw new Error(error.message || "An error occurred during chart analysis.");
  }
};
