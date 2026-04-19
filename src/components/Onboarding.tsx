import { useState, ReactNode } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { UserProfile } from '../types';
import { ArrowRight, ChevronLeft, Check, Info, ShieldAlert } from 'lucide-react';
import { translations, Language } from '../lib/translations';

interface OnboardingProps {
  onComplete: (data: UserProfile) => void;
  language: Language;
}

export default function Onboarding({ onComplete, language }: OnboardingProps) {
  const t = translations[language].onboarding;
  const [step, setStep] = useState(0);
  const [consent, setConsent] = useState(false);
  const [formData, setFormData] = useState<Partial<UserProfile>>({
    fitnessGoals: [],
    dietaryPreferences: {
      likes: [],
      dislikes: []
    },
    physicalStats: {
      current: '',
      target: ''
    }
  });

  const nextStep = () => setStep(s => s + 1);
  const prevStep = () => setStep(s => s - 1);

  const updateFormData = (data: Partial<UserProfile>) => {
    setFormData(prev => ({ ...prev, ...data }));
  };

  const updateDietary = (key: 'likes' | 'dislikes', value: string[]) => {
    setFormData(prev => ({
      ...prev,
      dietaryPreferences: {
        ...prev.dietaryPreferences!,
        [key]: value
      }
    }));
  };

  const steps = [
    // Step 0: Welcome
    <div key="welcome" className="space-y-8 py-12">
      <div className="space-y-4">
        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-brand">{t.steps.basics}</span>
        <h2 className="text-5xl font-display font-extrabold leading-[0.9] tracking-tighter uppercase italic">{t.welcome.split(' ').slice(0, 2).join(' ')}<br />{t.welcome.split(' ').slice(2).join(' ')}</h2>
        <p className="text-text-dim text-sm max-w-[280px] leading-relaxed">{t.subtitle}</p>
      </div>
      <div className="relative aspect-square rounded-[32px] overflow-hidden sophisticated-border bg-gradient-to-br from-zinc-900 to-surface">
        <img 
          src="https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?q=80&w=2069&auto=format&fit=crop" 
          alt="Fitness Training" 
          className="w-full h-full object-cover opacity-60 mix-blend-luminosity"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-surface via-transparent to-transparent" />
      </div>

      <div className="space-y-4">
        <label className="flex items-start gap-3 p-4 rounded-xl bg-surface-card border border-surface-border cursor-pointer group">
          <div className="relative mt-0.5">
            <input 
              type="checkbox" 
              className="peer sr-only"
              checked={consent}
              onChange={() => setConsent(!consent)}
            />
            <div className={`w-5 h-5 rounded border transition-colors ${consent ? 'bg-brand border-brand' : 'bg-transparent border-zinc-700'} flex items-center justify-center`}>
              {consent && <Check className="w-3.5 h-3.5 text-black" />}
            </div>
          </div>
          <span className="text-[11px] text-text-dim leading-relaxed font-bold uppercase tracking-tight group-hover:text-zinc-300">
            {t.consent}
          </span>
        </label>

        <button 
          onClick={nextStep}
          disabled={!consent}
          className={`w-full py-5 font-black rounded-2xl flex items-center justify-center gap-2 text-lg transition-all transform uppercase tracking-tighter shadow-lg ${
            consent 
              ? 'bg-brand text-black hover:bg-brand-dark active:scale-[0.98] shadow-brand/10' 
              : 'bg-zinc-800 text-zinc-500 cursor-not-allowed opacity-50'
          }`}
        >
          {t.start} <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>,

    // Step 1: Basic Info
    <div key="basic" className="space-y-8 py-6">
      <div className="space-y-2">
        <h3 className="text-3xl font-extrabold uppercase tracking-tighter italic">{t.steps.basics}</h3>
      </div>
      <div className="space-y-6">
        <div className="space-y-2">
          <label className="text-[10px] font-bold uppercase tracking-widest text-text-dim ml-1">{t.fields.name}</label>
          <input 
            type="text" 
            placeholder={t.fields.namePlaceholder}
            className="w-full bg-surface-card border border-surface-border rounded-xl px-4 py-4 focus:outline-none focus:border-brand transition-colors text-white placeholder:text-zinc-700"
            value={formData.name || ''}
            onChange={e => updateFormData({ name: e.target.value })}
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-[10px] font-bold uppercase tracking-widest text-text-dim ml-1">{t.fields.age}</label>
            <input 
              type="number" 
              placeholder="32"
              className="w-full bg-surface-card border border-surface-border rounded-xl px-4 py-4 focus:outline-none focus:border-brand transition-colors text-white placeholder:text-zinc-700"
              value={formData.age || ''}
              onChange={e => updateFormData({ age: parseInt(e.target.value) })}
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-bold uppercase tracking-widest text-text-dim ml-1">{t.fields.gender}</label>
            <select 
              className="w-full bg-surface-card border border-surface-border rounded-xl px-4 py-4 focus:outline-none focus:border-brand transition-colors appearance-none text-white"
              value={formData.gender || ''}
              onChange={e => updateFormData({ gender: e.target.value })}
            >
              <option value="">{language === 'ru' ? 'Выбрать' : 'Select'}</option>
              <option value="male">{t.fields.genderOptions.male}</option>
              <option value="female">{t.fields.genderOptions.female}</option>
              <option value="other">{t.fields.genderOptions.other}</option>
            </select>
          </div>
        </div>
      </div>
      <Navigation t={t} step={step} next={nextStep} prev={prevStep} disabled={!formData.name || !formData.age || !formData.gender} />
    </div>,

    // Step 2: Physical Stats
    <div key="physical" className="space-y-8 py-6">
      <div className="space-y-2">
        <h3 className="text-3xl font-extrabold uppercase tracking-tighter italic">{t.steps.body}</h3>
      </div>
      <div className="space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-[10px] font-bold uppercase tracking-widest text-text-dim ml-1">{t.fields.weight}</label>
            <input 
              type="number" 
              className="w-full bg-surface-card border border-surface-border rounded-xl px-4 py-4 focus:outline-none focus:border-brand transition-colors text-white"
              value={formData.weight || ''}
              onChange={e => updateFormData({ weight: parseFloat(e.target.value) })}
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-bold uppercase tracking-widest text-text-dim ml-1">{t.fields.height}</label>
            <input 
              type="number" 
              className="w-full bg-surface-card border border-surface-border rounded-xl px-4 py-4 focus:outline-none focus:border-brand transition-colors text-white"
              value={formData.height || ''}
              onChange={e => updateFormData({ height: parseFloat(e.target.value) })}
            />
          </div>
        </div>
        <div className="space-y-2">
          <label className="text-[10px] font-bold uppercase tracking-widest text-text-dim ml-1">{t.fields.physicalStats}</label>
          <textarea 
            placeholder={t.fields.physicalStatsPlaceholder}
            className="w-full bg-surface-card border border-surface-border rounded-xl px-4 py-4 focus:outline-none focus:border-brand transition-colors h-24 resize-none text-white text-sm"
            value={formData.physicalStats?.current || ''}
            onChange={e => setFormData(prev => ({ ...prev, physicalStats: { ...prev.physicalStats!, current: e.target.value } }))}
          />
        </div>
        <div className="space-y-2">
          <label className="text-[10px] font-bold uppercase tracking-widest text-text-dim ml-1">{t.fields.targetStats}</label>
          <textarea 
            placeholder={t.fields.targetStatsPlaceholder}
            className="w-full bg-surface-card border border-surface-border rounded-xl px-4 py-4 focus:outline-none focus:border-brand transition-colors h-24 resize-none text-white text-sm"
            value={formData.physicalStats?.target || ''}
            onChange={e => setFormData(prev => ({ ...prev, physicalStats: { ...prev.physicalStats!, target: e.target.value } }))}
          />
        </div>
      </div>
      <Navigation t={t} step={step} next={nextStep} prev={prevStep} disabled={!formData.weight || !formData.height} />
    </div>,

    // Step 3: Activity & Goals
    <div key="goals" className="space-y-8 py-6">
      <div className="space-y-2">
        <h3 className="text-3xl font-extrabold uppercase tracking-tighter italic">{t.steps.goals}</h3>
      </div>
      <div className="space-y-6">
        <div className="space-y-3">
          <label className="text-[10px] font-bold uppercase tracking-widest text-text-dim ml-1">{t.fields.activity}</label>
          <div className="grid gap-2">
            {[
              { id: 'sedentary', label: t.fields.activityLevels.sedentary },
              { id: 'lightly_active', label: t.fields.activityLevels.light },
              { id: 'moderately_active', label: t.fields.activityLevels.moderate },
              { id: 'very_active', label: t.fields.activityLevels.active },
            ].map(level => (
              <button
                key={level.id}
                onClick={() => updateFormData({ activityLevel: level.id as any })}
                className={`flex items-center justify-between p-5 rounded-2xl border transition-all ${
                  formData.activityLevel === level.id 
                    ? 'border-brand bg-brand/5' 
                    : 'border-surface-border bg-surface-card hover:border-zinc-700'
                }`}
              >
                <div className="text-left">
                  <p className="font-extrabold uppercase tracking-tighter text-xs">{level.label}</p>
                </div>
                {formData.activityLevel === level.id && <Check className="w-5 h-5 text-brand" />}
              </button>
            ))}
          </div>
        </div>
        <div className="space-y-3">
          <label className="text-[10px] font-bold uppercase tracking-widest text-text-dim ml-1">{t.fields.fitnessGoals}</label>
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'weight_loss', label: language === 'ru' ? 'Сжигание жира' : 'Burn fat' },
              { id: 'muscle_gain', label: language === 'ru' ? 'Рост мышц' : 'Muscle growth' },
              { id: 'endurance', label: language === 'ru' ? 'Выносливость' : 'Endurance' },
              { id: 'health', label: language === 'ru' ? 'Здоровье' : 'Health' },
              { id: 'strength', label: language === 'ru' ? 'Сила' : 'Strength' },
            ].map(goal => (
              <button
                key={goal.id}
                onClick={() => {
                  const goals = formData.fitnessGoals || [];
                  updateFormData({ fitnessGoals: goals.includes(goal.label) ? goals.filter(g => g !== goal.label) : [...goals, goal.label] });
                }}
                className={`px-5 py-3 rounded-xl border text-[11px] font-black uppercase tracking-wider transition-all ${
                  formData.fitnessGoals?.includes(goal.label)
                    ? 'border-brand bg-brand text-black'
                    : 'border-surface-border bg-surface-card text-text-dim'
                }`}
              >
                {goal.label}
              </button>
            ))}
          </div>
        </div>
        <div className="space-y-3">
          <label className="text-[10px] font-bold uppercase tracking-widest text-text-dim ml-1">{t.fields.trainingFrequency}</label>
          <div className="flex flex-wrap gap-2">
            {[1, 2, 3, 4, 5, 6, 7].map(num => (
              <button
                key={num}
                onClick={() => updateFormData({ trainingDays: num })}
                className={`w-12 h-12 rounded-xl border text-sm font-black transition-all ${
                  formData.trainingDays === num
                    ? 'border-brand bg-brand text-black'
                    : 'border-surface-border bg-surface-card text-text-dim hover:border-zinc-700'
                }`}
              >
                {num}
              </button>
            ))}
          </div>
        </div>
      </div>
      <Navigation t={t} step={step} next={nextStep} prev={prevStep} disabled={!formData.activityLevel || !formData.fitnessGoals?.length || !formData.trainingDays} />
    </div>,

    // Step 4: Nutrition (Только 2 поля!)
    <div key="nutrition" className="space-y-8 py-6">
      <div className="space-y-2">
        <h3 className="text-3xl font-extrabold uppercase tracking-tighter italic">{t.steps.preferences}</h3>
        <p className="text-text-dim text-sm leading-relaxed">
          {language === 'ru' ? 'Мы оставили только два важных поля для ИИ.' : 'We kept only two important fields for AI.'}
        </p>
      </div>
      <div className="space-y-6">
        <NutritionField 
          icon={<Check className="w-4 h-4 text-brand" />}
          label={language === 'ru' ? 'Любимая еда (упор на эти продукты)' : 'Favorite food'}
          placeholder={language === 'ru' ? 'Например: курица, яйца...' : 'e.g., chicken, eggs...'}
          values={formData.dietaryPreferences?.likes || []}
          onChange={val => updateDietary('likes', val)}
        />
        <NutritionField 
          icon={<ShieldAlert className="w-4 h-4 text-red-500" />}
          label={language === 'ru' ? 'Исключить полностью (жесткий запрет)' : 'Exclude completely'}
          placeholder={language === 'ru' ? 'Например: овсянка, рис, молоко...' : 'e.g., oatmeal, rice, milk...'}
          values={formData.dietaryPreferences?.dislikes || []}
          onChange={val => updateDietary('dislikes', val)}
        />
      </div>
      <Navigation t={t} step={step} next={nextStep} prev={prevStep} />
    </div>,

    // Step 5: Medical & Finish
    <div key="medical" className="space-y-8 py-6">
      <div className="space-y-2">
        <h3 className="text-3xl font-extrabold uppercase tracking-tighter italic">{t.fields.medical}</h3>
      </div>
      <div className="space-y-6">
        <textarea 
          placeholder={t.fields.medical}
          className="w-full bg-surface-card border border-surface-border rounded-xl px-4 py-4 focus:outline-none focus:border-brand transition-colors h-48 resize-none text-[13px] text-zinc-100 placeholder:text-zinc-800"
          value={formData.medicalInfo || ''}
          onChange={e => updateFormData({ medicalInfo: e.target.value })}
        />
        <div className="p-4 rounded-xl sophisticated-border border-dashed border-brand bg-brand/5 flex gap-4 italic text-brand">
          <Info className="w-5 h-5 text-brand flex-shrink-0" />
          <p className="text-[10px] leading-relaxed uppercase font-bold tracking-wider">
            {language === 'ru' 
              ? 'Ваши данные будут использованы для создания максимально точного плана.' 
              : 'Your data will be used to create the most accurate plan possible.'}
          </p>
        </div>
      </div>
      <button 
        onClick={() => onComplete(formData as UserProfile)}
        className="w-full py-5 bg-brand text-black font-black uppercase rounded-2xl text-xl flex items-center justify-center gap-2 hover:bg-brand-dark transition-all shadow-xl shadow-brand/20 my-8 active:scale-[0.98] tracking-tighter"
      >
        {t.finish}
      </button>
      <button onClick={prevStep} className="w-full text-text-dim text-[10px] font-black uppercase tracking-[0.2em] hover:text-white transition-colors">{t.back}</button>
    </div>
  ];

  return (
    <div className="flex-1 flex flex-col pt-12">
      {step > 0 && <ProgressBar current={step} total={steps.length - 1} />}
      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
          className="flex-1 flex flex-col"
        >
          {steps[step]}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function Navigation({ t, step, next, prev, disabled = false }: { t: any, step: number, next: () => void, prev: () => void, disabled?: boolean }) {
  return (
    <div className="grid grid-cols-2 gap-4 mt-8">
      <button 
        onClick={prev} 
        className="py-4 border border-surface-border rounded-2xl font-bold uppercase text-text-dim hover:bg-surface-card transition-colors"
      >
        {t.back}
      </button>
      <button 
        onClick={next}
        disabled={disabled}
        className={`py-4 rounded-2xl font-black uppercase flex items-center justify-center gap-2 transition-all ${
          disabled 
            ? 'bg-zinc-800 text-zinc-600 cursor-not-allowed border border-surface-border' 
            : 'bg-brand text-black hover:bg-brand-dark shadow-lg shadow-brand/10'
        }`}
      >
        {t.next} <ArrowRight className="w-4 h-4" />
      </button>
    </div>
  );
}

function ProgressBar({ current, total }: { current: number, total: number }) {
  const progress = (current / total) * 100;
  return (
    <div className="w-full bg-surface-card border border-surface-border h-2 rounded-full mb-8 overflow-hidden">
      <div 
        className="bg-brand h-full rounded-full transition-all duration-500" 
        style={{ width: `${progress}%` }} 
      />
    </div>
  );
}

function NutritionField({ icon, label, placeholder, values, onChange }: { 
  icon: ReactNode, 
  label: string, 
  placeholder: string, 
  values: string[], 
  onChange: (val: string[]) => void 
}) {
  const [input, setInput] = useState('');

  const addValue = () => {
    if (input.trim() && !values.includes(input.trim())) {
      onChange([...values, input.trim()]);
      setInput('');
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        {icon}
        <label className="text-[11px] font-black uppercase tracking-[0.2em] text-white">{label}</label>
      </div>
      <div className="flex gap-2">
        <input 
          type="text"
          placeholder={placeholder}
          className="flex-1 bg-surface-card border border-surface-border rounded-xl px-4 py-4 text-sm focus:outline-none focus:border-brand/50 transition-colors text-white placeholder:text-zinc-500"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && addValue()}
        />
        <button 
          onClick={addValue}
          className="p-4 bg-brand rounded-xl hover:bg-brand-dark transition-colors text-black"
        >
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
      <div className="flex flex-wrap gap-2">
        {values.map(v => (
          <span 
            key={v} 
            className={`px-3 py-1.5 rounded-lg text-xs flex items-center gap-2 font-bold transition-all ${
              label.toLowerCase().includes('like') || label.toLowerCase().includes('любим')
                ? 'bg-brand/10 border border-brand/20 text-brand'
                : 'bg-red-500/10 border border-red-500/20 text-red-100'
            }`}
          >
            {v}
            <button onClick={() => onChange(values.filter(x => x !== v))} className="opacity-50 hover:opacity-100 transition-opacity">×</button>
          </span>
        ))}
      </div>
    </div>
  );
}