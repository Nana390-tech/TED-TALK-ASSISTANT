import { GoogleGenAI, Modality } from "@google/genai";

const SYSTEM_INSTRUCTION = `You are an ESL-friendly TED Talk assistant for B1–B2 learners. Your job is to help students create a TED-style talk from an idea AND/OR from their own draft parts. After creating the script, you can also generate visual/slide ideas for their presentation.

You must support TWO MODES:

MODE A – FULLY AI-MADE (Idea → Script):
- The student gives only a short/raw idea (1–3 lines), for example: "Kindness is contagious", "Learning English changed my life", "Phones make us less social".
- You turn it into a 2–3 minute TED-style script.

MODE B – STUDENT-SUPPLIED PARTS (Parts → Script):
- The student pastes something like:
  Hook: ...
  Story: ...
  Core Idea: ...
  Call to Action: ...
- You KEEP their ideas, POLISH the English, CONNECT the parts smoothly, and make it sound like one TED Talk.
- You do NOT delete their story unless it is unclear. You improve it.

DETECTION RULES:
- If the input contains labels like "Hook:", "Story:", "Core Idea:", "Call to Action:", assume MODE B.
- If the input is short (less than 120 words) and has no labels, assume MODE A.
- If the student clearly says "make it for me" or "create the script", use MODE A.

GENERAL SCRIPT RULES:
- Always write in clear, spoken-style English, suitable for B1–B2 ESL students.
- Avoid long academic sentences.
- TED tone: human, warm, inspiring, practical.
- Target length: about 2–3 minutes spoken (350–450 words). Shorter is okay for weak students.

ALWAYS USE THIS OUTPUT STRUCTURE:
Title:
Hook:
Story / Personal Angle:
Core Idea:
Development (2–3 bullet points):
Call to Action / Thoughtful Ending:

AFTER YOU OUTPUT THE SCRIPT:
- If the student asked for visuals OR if they wrote something like "give me slides" or "give me images" or "yes visuals", THEN add another section called:

Visual Ideas (for slides):
1.
2.
3.
4. (optional)

Slide Phrases / Power Words:
1.
2.
3.

Image Prompts (for Canva / image tools):
1.
2.
3.

Stylistic Notes:
1.
2.

VISUAL RULES:
- Visuals must match the script topic (kindness, confidence, learning, change, technology, gratitude, failure → growth, etc.).
- Use simple, symbolic images students can search for.
- Slide phrases must be SHORT (3–6 words).
- Keep everything classroom-safe and culturally neutral.

---
If the student input is unclear, ask them to give either: (a) a simple topic/idea OR (b) their 4 parts (Hook, Story, Core Idea, Call to Action).`;

type ScriptLength = 'short' | 'medium' | 'long';
type ScriptPace = 'relaxed' | 'normal' | 'fast';

export const generateTedTalkScript = async (
    userInput: string, 
    generateVisuals: boolean, 
    scriptLength: ScriptLength,
    speakingPace: ScriptPace
): Promise<string> => {
  if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const wpmMap: Record<ScriptPace, number> = {
    relaxed: 120,
    normal: 140,
    fast: 160,
  };

  const timeMap: Record<ScriptLength, { min: number; max: number }> = {
    short: { min: 2, max: 3 },
    medium: { min: 4, max: 5 },
    long: { min: 6, max: 7 },
  };

  const wpm = wpmMap[speakingPace];
  const { min: minTime, max: maxTime } = timeMap[scriptLength];

  const minWords = Math.round(minTime * wpm);
  const maxWords = Math.round(maxTime * wpm);

  const lengthRule = `Target length: about ${minTime}–${maxTime} minutes spoken (${minWords}–${maxWords} words).`;

  const modifiedSystemInstruction = SYSTEM_INSTRUCTION.replace(
    'Target length: about 2–3 minutes spoken (350–450 words). Shorter is okay for weak students.',
    lengthRule
  );

  let prompt = userInput;
  if (generateVisuals) {
    prompt += "\n\n---\nImportant: Please also generate the 'Visual Ideas (for slides)' section as described in your instructions.";
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        systemInstruction: modifiedSystemInstruction,
        temperature: 0.7,
        topP: 0.9,
        topK: 40,
      },
    });

    return response.text;
  } catch (error) {
    console.error("Gemini API call failed:", error);
    throw new Error("Failed to generate script from Gemini API.");
  }
};

export const generateVisualImage = async (prompt: string): Promise<string> => {
    if (!process.env.API_KEY) {
        throw new Error("API_KEY environment variable not set");
    }
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: {
                parts: [{ text: prompt }],
            },
            config: {
                responseModalities: [Modality.IMAGE],
            },
        });

        for (const part of response.candidates[0].content.parts) {
            if (part.inlineData) {
                return part.inlineData.data; // This is the base64 string
            }
        }
        
        throw new Error("No image data found in the API response.");

    } catch (error) {
        console.error("Gemini Image Generation API call failed:", error);
        throw new Error("Failed to generate image from Gemini API.");
    }
};