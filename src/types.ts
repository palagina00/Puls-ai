export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string; // Lucide icon name or emoji
  category: 'nutrition' | 'fitness' | 'consistency';
  unlockedAt?: string;
}

export interface Recipe extends Meal {
  id: string;
  prepTime: string;
  type: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  dietaryTags: string[];
}

export interface FoodLogEntry {
  id: string;
  timestamp: string;
  foodName: string;
  amount: string;
  calories: number;
}

export interface WorkoutLogEntry {
  id: string;
  timestamp: string;
  type: string;
  duration: string;
  intensity: 'low' | 'moderate' | 'high';
  notes?: string;
}

export interface UserState {
  profile: UserProfile;
  plan: FitnessPlan | null;
  logs: {
    food: FoodLogEntry[];
    workouts: WorkoutLogEntry[];
  };
  achievements: Achievement[];
}

export interface UserProfile {
  name: string;
  age: number;
  gender: string;
  weight: number; // in kg
  height: number; // in cm
  activityLevel: 'sedentary' | 'lightly_active' | 'moderately_active' | 'very_active' | 'extra_active';
  fitnessGoals: string[];
  dietaryPreferences: {
    likes: string[];
    dislikes: string[];
  };
  physicalStats: {
    current: string;
    target: string;
  };
  medicalInfo: string; // Optional medical context
  trainingDays: number; // Days per week
}

export interface Meal {
  name: string;
  description: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  ingredients: string[];
  instructions: string[];
}

export interface DailyNutrition {
  breakfast: Meal;
  lunch: Meal;
  dinner: Meal;
  snacks: Meal[];
  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFats: number;
}

export interface Exercise {
  name: string;
  sets: number;
  reps: string;
  rest: string;
  notes: string;
  technique: string;
  visualUrl?: string; // For exercise demonstration images
  imageQuery?: string; // Precise technical search term
}

export interface Workout {
  title: string;
  duration: string;
  difficulty: string;
  exercises: Exercise[];
}

export interface FitnessPlan {
  summary: string;
  nutritionPlan: {
    overview: string;
    dailyPlan: DailyNutrition;
    tips: string[];
  };
  workoutPlan: {
    overview: string;
    schedule: Workout[];
  };
}
