import React, { useState, ReactNode, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { FitnessPlan, UserProfile, Workout, Meal, FoodLogEntry, WorkoutLogEntry, Achievement, Recipe } from '../types';
import { RECIPES } from '../constants';
import { translations, Language } from '../lib/translations';
import { 
  ChevronRight, Flame, Timer, Trophy, Utensils, Dumbbell, 
  ChevronDown, CheckCircle2, Clock, Target, Plus, History, Search, Check, Sparkles
} from 'lucide-react';

interface DashboardProps {
  plan: FitnessPlan;
  profile: UserProfile;
  activeView: 'plan' | 'journal' | 'recipes' | 'biometrics';
  foodLogs: FoodLogEntry[];
  workoutLogs: WorkoutLogEntry[];
  achievements: Achievement[];
  onAddFood: (entry: Omit<FoodLogEntry, 'id' | 'timestamp'>) => void;
  onAddWorkout: (entry: Omit<WorkoutLogEntry, 'id' | 'timestamp'>) => void;
  onRemoveFood: (foodName: string) => void;
  onRemoveWorkout: (workoutType: string) => void;
  onEditProfile: () => void;
  onRegenerate: () => void;
  language: Language;
}

export default function Dashboard({ 
  plan, profile, activeView, foodLogs, workoutLogs, achievements,
  onAddFood, onAddWorkout, onRemoveFood, onRemoveWorkout, onEditProfile, onRegenerate, language
}: DashboardProps) {
  const t = translations[language].dashboard;
  const [activeTab, setActiveTab] = useState<'training' | 'nutrition'>('training');

  return (
    <div className="flex-1 flex flex-col py-6 space-y-8">
      <AnimatePresence mode="wait">
        {activeView === 'plan' && (
          <motion.div key="plan" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-8">
             <div className="hero-banner relative p-8 rounded-[32px] sophisticated-border overflow-hidden bg-gradient-to-br from-zinc-900 to-surface">
              <div className="relative z-10 space-y-3">
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-brand">{t.phase}</span>
                <h2 className="text-4xl font-display font-extrabold leading-[0.9] tracking-tighter uppercase italic text-white">{t.ready.split(' ').slice(0, 2).join(' ')}<br /><span className="text-brand">{t.ready.split(' ').slice(2).join(' ')}</span></h2>
                <p className="text-text-dim text-xs max-w-[200px] leading-relaxed">{t.strategy} {profile.name}.</p>
              </div>
              <div className="absolute top-0 right-0 w-48 h-48 bg-brand/10 rounded-full blur-[80px] -mr-12 -mt-12" />
              <Trophy className="absolute bottom-6 right-6 w-12 h-12 text-zinc-800 opacity-20" />
            </div>

            <div className="flex bg-surface-card p-1 rounded-2xl border border-surface-border">
              <TabButton active={activeTab === 'training'} onClick={() => setActiveTab('training')} icon={<Dumbbell className="w-3.5 h-3.5" />} label={t.tabs.training} />
              <TabButton active={activeTab === 'nutrition'} onClick={() => setActiveTab('nutrition')} icon={<Utensils className="w-3.5 h-3.5" />} label={t.tabs.nutrition} />
            </div>

            {activeTab === 'training' ? (
              <TrainingView t={t} workoutPlan={plan.workoutPlan} workoutLogs={workoutLogs} onAddWorkout={onAddWorkout} onRemoveWorkout={onRemoveWorkout} />
            ) : (
              <NutritionView 
                t={t} 
                nutritionPlan={plan.nutritionPlan} 
                profile={profile} 
                foodLogs={foodLogs} 
                onAddFood={onAddFood} 
                onRemoveFood={onRemoveFood} 
                onRegenerate={onRegenerate}
                language={language}
              />
            )}
          </motion.div>
        )}

        {activeView === 'journal' && (
          <motion.div key="journal" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <JournalView t={t} foodLogs={foodLogs} workoutLogs={workoutLogs} onAddFood={onAddFood} onAddWorkout={onAddWorkout} />
          </motion.div>
        )}

        {activeView === 'recipes' && (
          <motion.div key="recipes" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <RecipesView t={t} onAddFood={onAddFood} />
          </motion.div>
        )}

        {activeView === 'biometrics' && (
          <motion.div key="biometrics" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
             <BiometricsView t={t} foodLogs={foodLogs} workoutLogs={workoutLogs} profile={profile} onEditProfile={onEditProfile} language={language} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function TabButton({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: ReactNode, label: string }) {
  return (
    <button onClick={onClick} className={`flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl font-black uppercase text-[10px] tracking-[0.1em] transition-all ${active ? 'bg-zinc-800 text-brand border border-white/5' : 'text-text-dim hover:text-white'}`}>
      {icon} {label}
    </button>
  );
}

// === STABLE EXERCISE VISUALS (UNSPLASH HIGH-QUALITY & STABLE) ===
const EXERCISE_VISUALS: Record<string, string> = {
  squat: "https://images.unsplash.com/photo-1574673139054-5a8d79ad3b46?auto=format&fit=crop&w=800&q=80",
  pushup: "https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?auto=format&fit=crop&w=800&q=80",
  deadlift: "https://images.unsplash.com/photo-1541534741688-6078c64b52d2?auto=format&fit=crop&w=800&q=80",
  plank: "https://images.unsplash.com/photo-1566241142559-40e1bfc26ddc?auto=format&fit=crop&w=800&q=80",
  row: "https://images.unsplash.com/photo-1590239088569-e588bbc8d7f1?auto=format&fit=crop&w=800&q=80",
  lunge: "https://images.unsplash.com/photo-1434682772747-f16d3ea162c3?auto=format&fit=crop&w=800&q=80",
  abs: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=800&q=80",
  bench: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=800&q=80",
  shoulder: "https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?auto=format&fit=crop&w=800&q=80",
  leg_press: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=800&q=80",
  placeholder: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=800&q=80"
};

// === УМНЫЙ СОВАРЬ ФОТОГРАФИЙ (PULSE v5.0) ===
function getSmartImage(exercise: { name: string; visualUrl?: string }) {
  const name = exercise.name.toLowerCase();
  
  // Prioritized mappings for maximum stability and relevance
  const mappings = [
    { keys: ['присед', 'squat', 'кубков', 'гоблет', 'goblet'], val: EXERCISE_VISUALS.squat },
    { keys: ['отжиман', 'pushup', 'push-up', 'отжим'], val: EXERCISE_VISUALS.pushup },
    { keys: ['тяга', 'deadlift', 'становая', 'мертвая', 'румын'], val: EXERCISE_VISUALS.deadlift },
    { keys: ['планка', 'plank'], val: EXERCISE_VISUALS.plank },
    { keys: ['row', 'наклон', 'гант', 'пояс', 'греб'], val: EXERCISE_VISUALS.row },
    { keys: ['выпад', 'lunge'], val: EXERCISE_VISUALS.lunge },
    { keys: ['пресс', 'скруч', 'abs', 'ног', 'велосипед'], val: EXERCISE_VISUALS.abs },
    { keys: ['жим', 'bench', 'chest', 'лежа'], val: EXERCISE_VISUALS.bench },
    { keys: ['плеч', 'shoulder', 'overhead', 'сидя'], val: EXERCISE_VISUALS.shoulder }
  ];

  for (const m of mappings) {
    if (m.keys.some(k => name.includes(k))) return m.val;
  }

  return exercise.visualUrl || EXERCISE_VISUALS.placeholder;
}

function TrainingView({ t, workoutPlan, workoutLogs, onAddWorkout, onRemoveWorkout }: { 
  t: any, workoutPlan: FitnessPlan['workoutPlan'], workoutLogs: WorkoutLogEntry[],
  onAddWorkout: any, onRemoveWorkout: any 
}) {
  return (
    <div className="space-y-6 pb-12">
      <div className="space-y-1">
        <h3 className="text-xl font-extrabold uppercase italic tracking-tighter">{t.training.load}</h3>
        <p className="text-xs text-text-dim leading-relaxed font-medium">{workoutPlan.overview}</p>
      </div>
      <div className="space-y-3">
        {workoutPlan.schedule.map((workout, idx) => (
          <WorkoutCard key={`workout-${idx}`} workout={workout} index={idx} t={t} isLogged={workoutLogs.some(l => l.type === workout.title)} onAddWorkout={onAddWorkout} onRemoveWorkout={onRemoveWorkout} />
        ))}
      </div>
    </div>
  );
}

const WorkoutCard: React.FC<{ 
  workout: Workout, index: number, t: any, isLogged: boolean, onAddWorkout: any, onRemoveWorkout: any
}> = ({ workout, index, t, isLogged, onAddWorkout, onRemoveWorkout }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="bg-surface-card border border-surface-border rounded-2xl overflow-hidden transition-all hover:border-zinc-700 group">
      <div className="w-full flex items-center pr-4">
        <button onClick={() => setIsOpen(!isOpen)} className="flex-1 text-left p-5 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-zinc-900 border border-surface-border flex flex-col items-center justify-center text-brand font-black italic">
              <span className="text-[10px] leading-none mb-0.5">{t.training.day[0]}</span>
              <span className="text-lg leading-none">{index + 1}</span>
            </div>
            <div className="space-y-0.5">
              <h4 className="font-extrabold text-sm uppercase tracking-tight group-hover:text-brand transition-colors italic">{workout.title}</h4>
              <div className="flex items-center gap-3 text-[9px] font-black uppercase tracking-widest text-text-dim">
                <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {workout.duration}</span>
                <span className="flex items-center gap-1 text-brand/80"><Flame className="w-3 h-3" /> {workout.difficulty}</span>
              </div>
            </div>
          </div>
          <ChevronRight className={`w-4 h-4 text-zinc-700 transition-transform ${isOpen ? 'rotate-90' : ''}`} />
        </button>
        <button 
          onClick={(e) => { e.stopPropagation(); isLogged ? onRemoveWorkout(workout.title) : onAddWorkout({ type: workout.title, duration: workout.duration, intensity: 'moderate' }); }}
          className={`shrink-0 w-8 h-8 rounded-lg flex items-center justify-center transition-all ${isLogged ? 'bg-brand text-black shadow-lg shadow-brand/20' : 'bg-surface border border-surface-border text-text-dim hover:text-white'}`}
        >
          {isLogged ? <CheckCircle2 className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
        </button>
      </div>

      {isOpen && (
        <div className="px-5 pb-5 pt-2 border-t border-surface-border space-y-3 animate-in slide-in-from-top-2">
          {workout.exercises.map((ex, i) => (
            <div key={i} className="flex gap-4 p-4 rounded-xl bg-surface/50 border border-surface-border/50">
              <div className="w-6 h-6 rounded-lg bg-surface-card border border-surface-border flex items-center justify-center text-[10px] font-black text-brand shrink-0">{i + 1}</div>
              <div className="space-y-1 flex-1">
                <p className="font-bold text-xs uppercase tracking-tight text-white">{ex.name}</p>
                <div className="flex flex-wrap gap-x-4 gap-y-1">
                  <span className="text-[9px] font-black text-brand uppercase">{ex.sets} {t.training.sets} × {ex.reps} {t.training.reps}</span>
                  <span className="text-[9px] font-black text-text-dim uppercase flex items-center gap-1"><Timer className="w-3 h-3" /> {t.training.rest}: {ex.rest}</span>
                </div>
                
              {/* Реал-тайм картинка на основе Hevy-стандарта */}
                {getSmartImage(ex) && (
                  <div className="mt-2 rounded-lg overflow-hidden border border-surface-border aspect-video bg-zinc-900 group/img overflow-hidden">
                    <img 
                      src={getSmartImage(ex)!} 
                      alt={ex.name} 
                      referrerPolicy="no-referrer" 
                      className="w-full h-full object-cover opacity-90 transition-all duration-500 hover:scale-105"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        if (!target.src.includes('placeholder')) {
                          target.src = EXERCISE_VISUALS.placeholder;
                        }
                      }}
                    />
                  </div>
                )}

                <div className="mt-2 p-3 rounded-lg bg-surface border border-surface-border/30 space-y-1">
                  <p className="text-[8px] font-black uppercase text-brand tracking-widest">{t.training.technique}</p>
                  <p className="text-[10px] text-zinc-300 leading-relaxed font-bold">{ex.technique}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function MacroBox({ label, value }: { label: string, value: string | number }) {
  return (
    <div className="bg-surface-card border border-surface-border p-3 rounded-xl flex flex-col items-center justify-center">
      <span className="text-[8px] font-black uppercase tracking-widest text-text-dim mb-1">{label}</span>
      <span className="text-xs font-extrabold text-white">{value}</span>
    </div>
  );
}

function NutritionView({ t, nutritionPlan, profile, foodLogs, onAddFood, onRemoveFood, onRegenerate, language }: { 
  t: any, nutritionPlan: FitnessPlan['nutritionPlan'], profile: UserProfile,
  foodLogs: FoodLogEntry[], onAddFood: any, onRemoveFood: any, onRegenerate: () => void, language: Language
}) {
  const dailyProtein = nutritionPlan.dailyPlan.totalProtein || Math.round(profile.weight * 2.2);
  const dailyFats = nutritionPlan.dailyPlan.totalFats || Math.round(profile.weight * 1);
  const dailyCarbs = nutritionPlan.dailyPlan.totalCarbs || 150;

  return (
    <div className="space-y-6 pb-12">
      <div className="space-y-1">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-extrabold uppercase italic tracking-tighter text-brand">{t.nutrition.strategy}</h3>
          <button 
            onClick={onRegenerate}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand/10 border border-brand/20 text-brand text-[8px] font-black uppercase tracking-widest hover:bg-brand/20 transition-all"
          >
            <Sparkles className="w-3 h-3" />
            {language === 'ru' ? 'Обновить план' : 'Update Plan'}
          </button>
        </div>
        <p className="text-xs text-text-dim leading-relaxed font-medium">{nutritionPlan.overview}</p>
      </div>

      <div className="grid grid-cols-4 gap-2">
         <MacroBox label="ККАЛ" value={nutritionPlan.dailyPlan.totalCalories || 0} />
         <MacroBox label="БЕЛКИ" value={`${dailyProtein}г`} />
         <MacroBox label="ЖИРЫ" value={`${dailyFats}г`} />
         <MacroBox label="УГЛЕВ." value={`${dailyCarbs}г`} />
      </div>

      <div className="space-y-3">
        <MealCard t={t} label={t.nutrition.meals.breakfast} meal={nutritionPlan.dailyPlan.breakfast} isLogged={foodLogs.some(l => l.foodName === nutritionPlan.dailyPlan.breakfast.name)} onAddFood={onAddFood} onRemoveFood={onRemoveFood} />
        <MealCard t={t} label={t.nutrition.meals.lunch} meal={nutritionPlan.dailyPlan.lunch} isLogged={foodLogs.some(l => l.foodName === nutritionPlan.dailyPlan.lunch.name)} onAddFood={onAddFood} onRemoveFood={onRemoveFood} />
        <MealCard t={t} label={t.nutrition.meals.dinner} meal={nutritionPlan.dailyPlan.dinner} isLogged={foodLogs.some(l => l.foodName === nutritionPlan.dailyPlan.dinner.name)} onAddFood={onAddFood} onRemoveFood={onRemoveFood} />
        {nutritionPlan.dailyPlan.snacks.map((snack, idx) => (
          <MealCard t={t} key={`snack-${idx}`} label={`${t.nutrition.meals.snack} ${idx + 1}`} meal={snack} isLogged={foodLogs.some(l => l.foodName === snack.name)} onAddFood={onAddFood} onRemoveFood={onRemoveFood} />
        ))}
      </div>
    </div>
  );
}

const MealCard: React.FC<{ 
  t: any, label: string, meal: Meal, isLogged: boolean, onAddFood: any, onRemoveFood: any
}> = ({ t, label, meal, isLogged, onAddFood, onRemoveFood }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
     <div className="bg-surface-card border border-surface-border rounded-2xl overflow-hidden transition-all hover:border-zinc-700">
      <div className="w-full flex items-center pr-4">
        <button onClick={() => setIsOpen(!isOpen)} className="flex-1 text-left p-5 flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-[9px] font-black uppercase tracking-[0.2em] text-brand">{label}</p>
            <h4 className="font-extrabold text-sm uppercase tracking-tight italic text-white">{meal.name}</h4>
            <p className="text-[9px] font-black text-text-dim uppercase tracking-widest">
              {meal.calories} kcal • P:{meal.protein}g F:{meal.fats}g C:{meal.carbs}g
            </p>
          </div>
          <ChevronDown className={`w-4 h-4 text-zinc-700 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
        </button>

        <button 
          onClick={(e) => { e.stopPropagation(); isLogged ? onRemoveFood(meal.name) : onAddFood({ foodName: meal.name, amount: "1 portion", calories: meal.calories }); }}
          className={`shrink-0 w-8 h-8 rounded-lg flex items-center justify-center transition-all ${isLogged ? 'bg-brand text-black shadow-lg shadow-brand/20' : 'bg-surface border border-surface-border text-text-dim hover:text-white'}`}
        >
          {isLogged ? <CheckCircle2 className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
        </button>
      </div>

      {isOpen && (
        <div className="px-5 pb-5 pt-0 space-y-4 animate-in slide-in-from-top-2">
          <p className="text-xs text-text-dim italic leading-relaxed">{meal.description}</p>
          <div className="space-y-2">
            <p className="text-[9px] font-black uppercase text-text-dim tracking-widest pl-1">{t.nutrition.ingredients}</p>
            <div className="flex flex-wrap gap-2">
              {meal.ingredients.map((ing: string, i: number) => (
                <span key={i} className="px-3 py-1 bg-surface border border-surface-border rounded-lg text-[9px] font-black text-brand uppercase tracking-tighter">{ing}</span>
              ))}
            </div>
          </div>
          <div className="space-y-3">
            <p className="text-[9px] font-black uppercase text-text-dim tracking-widest pl-1">{t.nutrition.instructions}</p>
            <div className="space-y-2">
              {meal.instructions.map((step: string, i: number) => (
                <div key={i} className="flex gap-3">
                  <span className="text-[10px] font-black text-brand">{i + 1}.</span>
                  <p className="text-xs text-zinc-300 leading-relaxed font-bold tracking-tight">{step}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function JournalView({ t, foodLogs, workoutLogs, onAddFood, onAddWorkout }: { t: any; foodLogs: FoodLogEntry[]; workoutLogs: WorkoutLogEntry[]; onAddFood: any; onAddWorkout: any; }) {
  const [activeTab, setActiveTab] = useState<'food' | 'workout'>('food');
  const [isAdding, setIsAdding] = useState(false);

  return (
    <div className="space-y-6 pb-12">
      <div className="flex items-center justify-between">
        <h3 className="text-2xl font-extrabold uppercase italic tracking-tighter">{t.journal.title}</h3>
        <button onClick={() => setIsAdding(true)} className="w-10 h-10 rounded-full bg-brand text-black flex items-center justify-center shadow-lg shadow-brand/20 active:scale-95"><Plus className="w-5 h-5" /></button>
      </div>

      <div className="flex p-1 bg-surface-card border border-surface-border rounded-xl">
        <button onClick={() => setActiveTab('food')} className={`flex-1 py-2 text-[10px] font-black uppercase tracking-widest rounded-lg transition-colors ${activeTab === 'food' ? 'bg-zinc-800 text-brand' : 'text-text-dim'}`}>{t.journal.food}</button>
        <button onClick={() => setActiveTab('workout')} className={`flex-1 py-2 text-[10px] font-black uppercase tracking-widest rounded-lg transition-colors ${activeTab === 'workout' ? 'bg-zinc-800 text-brand' : 'text-text-dim'}`}>{t.journal.workout}</button>
      </div>

      {isAdding && (
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="p-5 rounded-2xl bg-surface-card border border-brand/30 sophisticated-border">
          {activeTab === 'food' ? <AddFoodForm t={t} onComplete={(data: any) => { onAddFood(data); setIsAdding(false); }} onCancel={() => setIsAdding(false)} /> : <AddWorkoutForm t={t} onComplete={(data: any) => { onAddWorkout(data); setIsAdding(false); }} onCancel={() => setIsAdding(false)} />}
        </motion.div>
      )}

      <div className="space-y-4">
        <div className="flex items-center gap-2 text-text-dim px-1">
          <History className="w-3 h-3" />
          <span className="text-[9px] font-black uppercase tracking-[0.2em]">{t.journal.history}</span>
        </div>
        
        {activeTab === 'food' ? (
          <div className="space-y-3">
            {foodLogs.length === 0 ? <p className="text-xs text-center py-8 text-zinc-700 font-bold uppercase italic">{t.journal.noLogs}</p> : foodLogs.map(log => (
              <div key={log.id} className="p-4 rounded-xl bg-surface-card border border-surface-border flex justify-between items-center">
                <div>
                  <h4 className="text-sm font-extrabold uppercase tracking-tight">{log.foodName}</h4>
                  <p className="text-[9px] text-text-dim font-black uppercase mt-0.5">{log.amount} • {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                </div>
                <div className="text-brand font-black italic">{log.calories} {t.nutrition.energy?.toLowerCase()}</div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {workoutLogs.length === 0 ? <p className="text-xs text-center py-8 text-zinc-700 font-bold uppercase italic">{t.journal.noLogs}</p> : workoutLogs.map(log => (
              <div key={log.id} className="p-4 rounded-xl bg-surface-card border border-surface-border flex justify-between items-center">
                <div>
                  <h4 className="text-sm font-extrabold uppercase tracking-tight">{log.type}</h4>
                  <p className="text-[9px] text-text-dim font-black uppercase mt-0.5">{log.duration} • {t.journal.form.intensity}: {t.journal.form.intensityLevels[log.intensity as keyof typeof t.journal.form.intensityLevels]}</p>
                </div>
                <div className="w-8 h-8 rounded-lg bg-brand/10 border border-brand/20 flex items-center justify-center text-brand"><Check className="w-4 h-4" /></div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function AddFoodForm({ t, onComplete, onCancel }: { t: any, onComplete: any, onCancel: () => void }) {
  const [foodName, setFoodName] = useState(''); const [amount, setAmount] = useState(''); const [calories, setCalories] = useState('');
  return (
    <div className="space-y-4">
      <div className="grid gap-3">
        <input placeholder={t.journal.form.foodName} className="w-full bg-surface border border-surface-border rounded-lg px-4 py-3 text-xs focus:border-brand outline-none" value={foodName} onChange={e => setFoodName(e.target.value)} />
        <div className="grid grid-cols-2 gap-3">
          <input placeholder={t.journal.form.amount} className="w-full bg-surface border border-surface-border rounded-lg px-4 py-3 text-xs focus:border-brand outline-none" value={amount} onChange={e => setAmount(e.target.value)} />
          <input placeholder={t.journal.form.calories} type="number" className="w-full bg-surface border border-surface-border rounded-lg px-4 py-3 text-xs focus:border-brand outline-none" value={calories} onChange={e => setCalories(e.target.value)} />
        </div>
      </div>
      <div className="flex gap-2">
        <button onClick={onCancel} className="flex-1 py-3 text-[10px] font-black uppercase tracking-widest text-text-dim">{t.journal.form.cancel}</button>
        <button onClick={() => onComplete({ foodName, amount, calories: parseInt(calories) || 0 })} className="flex-[2] py-3 bg-brand text-black rounded-xl text-[10px] font-black uppercase tracking-widest">{t.journal.form.confirm}</button>
      </div>
    </div>
  );
}

function AddWorkoutForm({ t, onComplete, onCancel }: { t: any, onComplete: any, onCancel: () => void }) {
  const [type, setType] = useState(''); const [duration, setDuration] = useState(''); const [intensity, setIntensity] = useState<'low' | 'moderate' | 'high'>('moderate');
  return (
    <div className="space-y-4">
      <div className="grid gap-3">
        <input placeholder={t.journal.form.workoutType} className="w-full bg-surface border border-surface-border rounded-lg px-4 py-3 text-xs focus:border-brand outline-none" value={type} onChange={e => setType(e.target.value)} />
        <input placeholder={t.journal.form.duration} className="w-full bg-surface border border-surface-border rounded-lg px-4 py-3 text-xs focus:border-brand outline-none" value={duration} onChange={e => setDuration(e.target.value)} />
        <div className="flex gap-2">
          {(['low', 'moderate', 'high'] as const).map(i => (
            <button key={i} onClick={() => setIntensity(i)} className={`flex-1 py-2 rounded-lg text-[9px] font-black uppercase tracking-widest border transition-all ${intensity === i ? 'bg-brand text-black border-brand' : 'border-surface-border text-text-dim'}`}>{t.journal.form.intensityLevels[i]}</button>
          ))}
        </div>
      </div>
      <div className="flex gap-2">
        <button onClick={onCancel} className="flex-1 py-3 text-[10px] font-black uppercase tracking-widest text-text-dim">{t.journal.form.cancel}</button>
        <button onClick={() => onComplete({ type, duration, intensity })} className="flex-[2] py-3 bg-brand text-black rounded-xl text-[10px] font-black uppercase tracking-widest">{t.journal.form.confirm}</button>
      </div>
    </div>
  );
}

function RecipesView({ t, onAddFood }: { t: any, onAddFood: any }) {
  const [search, setSearch] = useState(''); const [filterType, setFilterType] = useState<string>('all');
  const filtered = useMemo(() => RECIPES.filter(r => (r.name.toLowerCase().includes(search.toLowerCase()) || r.ingredients.some(i => i.toLowerCase().includes(search.toLowerCase()))) && (filterType === 'all' || r.type === filterType)), [search, filterType]);

  return (
    <div className="space-y-6 pb-12">
      <div className="space-y-4">
        <h3 className="text-2xl font-extrabold uppercase italic tracking-tighter">{t.recipes.title}</h3>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600" />
          <input placeholder={t.recipes.search} className="w-full bg-surface-card border border-surface-border rounded-xl pl-10 pr-4 py-4 text-xs focus:border-brand outline-none" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
          {(['all', 'breakfast', 'lunch', 'dinner', 'snack'] as const).map(type => (
            <button key={type} onClick={() => setFilterType(type)} className={`px-4 py-2 rounded-lg text-[9px] font-black uppercase tracking-widest border whitespace-nowrap transition-all ${filterType === type ? 'bg-brand text-black border-brand' : 'border-surface-border text-text-dim'}`}>{t.recipes.categories[type]}</button>
          ))}
        </div>
      </div>
      <div className="space-y-4">{filtered.map(recipe => <RecipeCard key={recipe.id} recipe={recipe} t={t} onAddFood={onAddFood} />)}</div>
    </div>
  );
}

const RecipeCard: React.FC<{ recipe: Recipe, t: any, onAddFood: any }> = ({ recipe, t, onAddFood }) => {
  const [isOpen, setIsOpen] = useState(false); const [isLogged, setIsLogged] = useState(false);
  const handleLog = (e: React.MouseEvent) => { e.stopPropagation(); onAddFood({ foodName: recipe.name, amount: "1 portion", calories: recipe.calories }); setIsLogged(true); };

  return (
    <div className="bg-surface-card border border-surface-border rounded-2xl overflow-hidden">
      <div className="w-full flex items-center pr-4">
        <button onClick={() => setIsOpen(!isOpen)} className="flex-1 text-left p-5 flex items-center justify-between">
          <div className="space-y-1">
            <div className="flex gap-2">{recipe.dietaryTags.map(tag => <span key={tag} className="text-[8px] font-black uppercase tracking-widest text-brand">{tag}</span>)}</div>
            <h4 className="font-extrabold text-sm uppercase tracking-tight italic">{recipe.name}</h4>
            <p className="text-[9px] font-black text-text-dim uppercase tracking-widest">{recipe.calories} kcal • {recipe.prepTime}</p>
          </div>
          <ChevronRight className={`w-4 h-4 text-zinc-700 transition-transform ${isOpen ? 'rotate-90' : ''}`} />
        </button>
        <button onClick={handleLog} disabled={isLogged} className={`shrink-0 w-8 h-8 rounded-lg flex items-center justify-center transition-all ${isLogged ? 'bg-brand text-black shadow-lg shadow-brand/20' : 'bg-surface border border-surface-border text-text-dim hover:text-white'}`}>
          {isLogged ? <CheckCircle2 className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
        </button>
      </div>

      {isOpen && (
        <div className="px-5 pb-5 pt-0 space-y-4 animate-in slide-in-from-top-2 border-t border-surface-border mt-2 p-5 bg-surface/30">
          <p className="text-xs text-text-dim italic leading-relaxed mt-4">{recipe.description}</p>
          <div className="grid grid-cols-4 gap-2">
            <MacroMini label={t.recipes.macros.p} value={recipe.protein} />
            <MacroMini label={t.recipes.macros.f} value={recipe.fats} />
            <MacroMini label={t.recipes.macros.c} value={recipe.carbs} />
            <MacroMini label={t.recipes.macros.k} value={recipe.calories} />
          </div>
          <div className="space-y-2">
             <p className="text-[9px] font-black uppercase text-text-dim tracking-widest">{t.recipes.instructions}</p>
             <div className="space-y-1">{recipe.instructions.map((step, i) => <p key={i} className="text-xs text-zinc-300 font-bold leading-relaxed">• {step}</p>)}</div>
          </div>
        </div>
      )}
    </div>
  );
}

function MacroMini({ label, value }: { label: string, value: number }) {
  return (
    <div className="p-2 rounded-lg bg-surface border border-surface-border text-center">
      <span className="text-[8px] font-black text-text-dim block mb-0.5">{label}</span>
      <span className="text-xs font-black text-white">{value}</span>
    </div>
  );
}

function BiometricsView({ t, foodLogs, workoutLogs, profile, onEditProfile, language }: { 
  t: any, foodLogs: FoodLogEntry[], workoutLogs: WorkoutLogEntry[], profile: UserProfile, onEditProfile: () => void, language: Language
}) {
  const [timeRange, setTimeRange] = useState<'week' | 'month'>('week');
  const stats = useMemo(() => {
    const period = timeRange === 'week' ? 7 : 30; const now = new Date(); const data = [];
    for (let i = period - 1; i >= 0; i--) {
      const date = new Date(now); date.setDate(date.getDate() - i); const dateStr = date.toISOString().split('T')[0];
      data.push({ name: date.toLocaleDateString([], { weekday: 'short', day: 'numeric' }), calories: foodLogs.filter(l => l.timestamp.startsWith(dateStr)).reduce((sum, l) => sum + (l.calories || 0), 0), fullDate: dateStr });
    } return data;
  }, [timeRange, foodLogs, workoutLogs]);

  const totals = useMemo(() => ({ calories: foodLogs.reduce((sum, l) => sum + (l.calories || 0), 0), averageCalories: Math.round(foodLogs.reduce((sum, l) => sum + (l.calories || 0), 0) / (foodLogs.length || 1)) }), [foodLogs]);

  return (
    <div className="space-y-6 pb-12">
      <div className="flex items-center justify-between">
        <h3 className="text-2xl font-extrabold uppercase italic tracking-tighter underline decoration-brand decoration-4 underline-offset-4">{t.stats_title}</h3>
        <div className="flex p-1 bg-surface-card border border-surface-border rounded-xl">
          <button onClick={() => setTimeRange('week')} className={`px-3 py-1.5 text-[8px] font-black uppercase rounded-lg transition-all ${timeRange === 'week' ? 'bg-zinc-800 text-brand' : 'text-text-dim'}`}>{t.stats.week}</button>
          <button onClick={() => setTimeRange('month')} className={`px-3 py-1.5 text-[8px] font-black uppercase rounded-lg transition-all ${timeRange === 'month' ? 'bg-zinc-800 text-brand' : 'text-text-dim'}`}>{t.stats.month}</button>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <StatBox label={t.stats.calories} value={totals.calories.toString()} icon={<Flame className="text-brand w-3 h-3" />} />
        <StatBox label={t.stats.daily_average || 'Avg Daily'} value={`${totals.averageCalories}kcal`} icon={<Target className="text-brand w-3 h-3" />} />
      </div>
      <div className="p-6 rounded-[24px] bg-surface-card border border-surface-border h-[250px] overflow-hidden">
        <p className="text-[9px] font-black uppercase tracking-widest text-text-dim mb-4">{t.stats.calories} {t.stats.week}</p>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={stats}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
            <XAxis dataKey="name" stroke="#6b7280" fontSize={8} tickLine={false} axisLine={false} />
            <YAxis stroke="#6b7280" fontSize={8} tickLine={false} axisLine={false} />
            <Tooltip contentStyle={{ background: '#111827', border: '1px solid #374151', borderRadius: '12px', fontSize: '10px' }} cursor={{ fill: '#1f2937', opacity: 0.4 }} />
            <Bar dataKey="calories" fill="#FF6321" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <button onClick={onEditProfile} className="w-full mt-4 py-4 bg-zinc-900 border border-surface-border rounded-xl text-[10px] font-black uppercase tracking-widest text-text-dim hover:text-white hover:border-zinc-700 transition-colors">
        {language === 'ru' ? 'Изменить данные профиля' : 'Edit Profile Data'}
      </button>
    </div>
  );
}

function StatBox({ label, value, icon }: { label: string, value: string, icon: ReactNode }) {
  return (
    <div className="bg-surface-card border border-surface-border p-4 rounded-2xl space-y-1">
      <div className="flex items-center gap-2 opacity-60">
        {icon}
        <span className="text-[9px] font-black uppercase tracking-[0.2em] text-text-dim">{label}</span>
      </div>
      <p className="text-2xl font-display font-extrabold leading-none tracking-tighter italic">{value}</p>
    </div>
  );
}