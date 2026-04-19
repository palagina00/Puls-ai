import { GoogleGenAI, Type } from "@google/genai";
import { UserProfile, FitnessPlan } from "../types";

const planSchema = {
  type: Type.OBJECT,
  properties: {
    summary: { type: Type.STRING },
    nutritionPlan: {
      type: Type.OBJECT,
      properties: {
        overview: { type: Type.STRING },
        dailyPlan: {
          type: Type.OBJECT,
          properties: {
            totalCalories: { type: Type.INTEGER },
            totalProtein: { type: Type.INTEGER },
            totalFats: { type: Type.INTEGER },
            totalCarbs: { type: Type.INTEGER },
            breakfast: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                calories: { type: Type.INTEGER },
                protein: { type: Type.INTEGER },
                fats: { type: Type.INTEGER },
                carbs: { type: Type.INTEGER },
                description: { type: Type.STRING },
                ingredients: { type: Type.ARRAY, items: { type: Type.STRING } },
                instructions: { type: Type.ARRAY, items: { type: Type.STRING } }
              },
              required: ["name", "calories", "protein", "fats", "carbs", "description", "ingredients", "instructions"]
            },
            lunch: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                calories: { type: Type.INTEGER },
                protein: { type: Type.INTEGER },
                fats: { type: Type.INTEGER },
                carbs: { type: Type.INTEGER },
                description: { type: Type.STRING },
                ingredients: { type: Type.ARRAY, items: { type: Type.STRING } },
                instructions: { type: Type.ARRAY, items: { type: Type.STRING } }
              },
              required: ["name", "calories", "protein", "fats", "carbs", "description", "ingredients", "instructions"]
            },
            dinner: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                calories: { type: Type.INTEGER },
                protein: { type: Type.INTEGER },
                fats: { type: Type.INTEGER },
                carbs: { type: Type.INTEGER },
                description: { type: Type.STRING },
                ingredients: { type: Type.ARRAY, items: { type: Type.STRING } },
                instructions: { type: Type.ARRAY, items: { type: Type.STRING } }
              },
              required: ["name", "calories", "protein", "fats", "carbs", "description", "ingredients", "instructions"]
            },
            snacks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  calories: { type: Type.INTEGER },
                  protein: { type: Type.INTEGER },
                  fats: { type: Type.INTEGER },
                  carbs: { type: Type.INTEGER },
                  description: { type: Type.STRING },
                  ingredients: { type: Type.ARRAY, items: { type: Type.STRING } },
                  instructions: { type: Type.ARRAY, items: { type: Type.STRING } }
                },
                required: ["name", "calories", "protein", "fats", "carbs", "description", "ingredients", "instructions"]
              }
            }
          },
          required: ["totalCalories", "totalProtein", "totalFats", "totalCarbs", "breakfast", "lunch", "dinner", "snacks"]
        }
      },
      required: ["overview", "dailyPlan"]
    },
    workoutPlan: {
      type: Type.OBJECT,
      properties: {
        overview: { type: Type.STRING },
        schedule: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              duration: { type: Type.STRING },
              difficulty: { type: Type.STRING },
              exercises: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    sets: { type: Type.INTEGER },
                    reps: { type: Type.STRING },
                    rest: { type: Type.STRING },
                    technique: { type: Type.STRING },
                    imageQuery: { type: Type.STRING },
                    visualUrl: { type: Type.STRING }
                  },
                  required: ["name", "sets", "reps", "rest", "technique"]
                }
              }
            },
            required: ["title", "duration", "difficulty", "exercises"]
          }
        }
      },
      required: ["overview", "schedule"]
    }
  },
  required: ["summary", "nutritionPlan", "workoutPlan"]
};

function validatePlan(plan: FitnessPlan, dislikes: string[]): string | null {
  if (!dislikes || dislikes.length === 0) return null;
  const planStr = JSON.stringify(plan).toLowerCase();
  
  // Hyper-aggressive synonym dictionary
  const synonyms: Record<string, string[]> = {
    'овсян': ['овсян', 'овес', 'геркулес', 'oat', 'порридж'],
    'рис': ['рис', 'rice', 'ризов'],
    'молок': ['молок', 'milk', 'сливк', 'cream', 'лактоз', 'творог', 'cheese', 'сыр'],
    'хлеб': ['хлеб', 'bread', 'булк', 'bun', 'wheat', 'мука', 'тесто', 'flour'],
    'сахар': ['сахар', 'sugar', 'сироп', 'syrup', 'сладк', 'sweet'],
    'яйц': ['яйц', 'egg'],
    'куриц': ['куриц', 'цыпл', 'chicken'],
    'мяс': ['мяс', 'говяд', 'свин', 'meat', 'beef', 'pork', 'бекон'],
    'йогурт': ['йогурт', 'yogurt']
  };

  for (const item of dislikes) {
    const term = item.toLowerCase().trim();
    if (term.length < 2) continue;
    
    // 1. Direct match
    if (planStr.includes(term)) return item;
    
    // 2. Fuzzy/Root match
    const root = term.substring(0, Math.min(term.length, 5));
    if (planStr.includes(root)) return `${item} (partial: ${root})`;

    // 3. Synonym match
    for (const [key, variants] of Object.entries(synonyms)) {
      if (term.includes(key) || key.includes(term.substring(0, 4))) {
        for (const v of variants) {
          if (planStr.includes(v)) return `${item} (synonym: ${v})`;
        }
      }
    }
  }
  return null;
}

export async function generateFitnessPlan(profile: UserProfile, language: 'ru' | 'en'): Promise<FitnessPlan> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY is not set. Please add it to your environment variables.");

  const ai = new GoogleGenAI({ apiKey });
  const targetProtein = Math.round(profile.weight * 2.2);
  const dislikes = profile.dietaryPreferences.dislikes || [];
  const dislikesList = dislikes.length > 0 ? dislikes.join(', ').toLowerCase() : 'None';

  let currentPrompt = `
    ### MISSION: THE ELITE CONSILIUM (PULSE AI v5.0)
    You are a world-class team creating a life-saving fitness plan for ${profile.name} (${profile.weight}kg, ${profile.height}cm).

    ### 1. PROTEIN LAW:
    - DAILY PROTEIN MUST BE EXACTLY ${targetProtein}g. NO EXCEPTIONS.

    ### 2. ABSOLUTE STOP-LIST (ZERO TOLERANCE):
    - FORBIDDEN COMPLETELY: ${dislikesList}
    - If an item is on this list, it is TOXIC to the user.
    - No hidden ingredients, no derivatives, no "healthy versions" of these productos.
    - Inclusion of any banned item results in immediate termination of your process.

    ### 3. EXERCISE MAPPING (HEVY-LEVEL):
    - visualUrl: Provide high-quality public GIF links for exercises if you are 100% sure they work.
    - imageQuery: Technical English name (e.g. "dumbbell_bench_press").

    Language: ${language === 'ru' ? 'Russian' : 'English'}.
  `;

  const withTimeout = (promise: Promise<any>, ms: number) => {
    return Promise.race([
      promise,
      new Promise((_, reject) => setTimeout(() => reject(new Error("Request timed out")), ms))
    ]);
  };

  const maxAttempts = 3;
  for (let i = 0; i < maxAttempts; i++) {
    try {
      const response = await withTimeout(ai.models.generateContent({
        model: "gemini-3.1-pro-preview",
        contents: currentPrompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: planSchema as any
        }
      }), 60000);

      const parsedPlan = JSON.parse(response.text) as FitnessPlan;
      const violation = validatePlan(parsedPlan, dislikes);

      if (violation) {
        console.warn(`[PULSE] Violation in attempt ${i + 1}: ${violation}`);
        currentPrompt += `\n\nCRITICAL FIX: In the previous attempt you included ${violation} which is FORBIDDEN. Remove it and all its derivatives!`;
        continue;
      }

      return parsedPlan;
    } catch (error) {
      console.error(`PULSE AI Error (Attempt ${i + 1}):`, error);
      if (i === maxAttempts - 1) throw error;
    }
  }

  throw new Error("Failed to generate a plan that respects all dietary constraints.");
}
