/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, ReactNode, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { UserProfile, FitnessPlan, FoodLogEntry, WorkoutLogEntry, Achievement } from './types';
import Onboarding from './components/Onboarding';
import Dashboard from './components/Dashboard';
import { generateFitnessPlan } from './services/ai';
import { INITIAL_ACHIEVEMENTS } from './constants';
import { Activity, Dumbbell, Utensils, User as UserIcon, Loader2, Sparkles, BookOpen, ScrollText, Globe, LogOut, LogIn, Phone, Hash, ArrowLeft } from 'lucide-react';
import { translations, Language } from './lib/translations';
import { auth, db } from './lib/firebase';
import { onAuthStateChanged, signInWithPopup, GoogleAuthProvider, signOut, User, RecaptchaVerifier, signInWithPhoneNumber, ConfirmationResult } from 'firebase/auth';
import { doc, getDoc, setDoc, collection, query, onSnapshot, addDoc, deleteDoc, where, getDocs } from 'firebase/firestore';

export default function App() {
  const [language, setLanguage] = useState<Language>('ru');
  const t = translations[language];

  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [plan, setPlan] = useState<FitnessPlan | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [foodLogs, setFoodLogs] = useState<FoodLogEntry[]>([]);
  const [workoutLogs, setWorkoutLogs] = useState<WorkoutLogEntry[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>(INITIAL_ACHIEVEMENTS);
  const [activeView, setActiveView] = useState<'plan' | 'journal' | 'recipes' | 'biometrics'>('plan');

  const [loginMethod, setLoginMethod] = useState<'google' | 'phone' | null>(null);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  const [isSendingCode, setIsSendingCode] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (authUser) => {
      setUser(authUser);
      if (authUser) {
        await fetchUserData(authUser.uid);
      } else {
        setIsLoading(false);
      }
    });
    return () => unsubscribe();
  }, []);

  const fetchUserData = async (uid: string) => {
    setIsLoading(true);
    try {
      const userDoc = await getDoc(doc(db, 'users', uid));
      if (userDoc.exists()) {
        setProfile(userDoc.data() as UserProfile);
        
        const plansRef = collection(db, 'users', uid, 'plans');
        const planSnap = await getDocs(plansRef);
        if (!planSnap.empty) {
          setPlan(planSnap.docs[0].data() as FitnessPlan);
        }

        onSnapshot(collection(db, 'users', uid, 'foodLogs'), (snap) => {
          setFoodLogs(snap.docs.map(d => ({ ...d.data(), id: d.id }) as FoodLogEntry));
        });
        onSnapshot(collection(db, 'users', uid, 'workoutLogs'), (snap) => {
          setWorkoutLogs(snap.docs.map(d => ({ ...d.data(), id: d.id }) as WorkoutLogEntry));
        });
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async () => {
    setError(null);
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const setupRecaptcha = () => {
    if ((window as any).recaptchaVerifier) return (window as any).recaptchaVerifier;
    const verifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
      'size': 'invisible'
    });
    (window as any).recaptchaVerifier = verifier;
    return verifier;
  };

  const onPhoneSignIn = async () => {
    setError(null);
    setIsSendingCode(true);
    try {
      const verifier = setupRecaptcha();
      const result = await signInWithPhoneNumber(auth, phoneNumber, verifier);
      setConfirmationResult(result);
    } catch (err: any) {
      setError(err.message);
      if ((window as any).recaptchaVerifier) {
        (window as any).recaptchaVerifier.clear();
        (window as any).recaptchaVerifier = null;
      }
    } finally {
      setIsSendingCode(false);
    }
  };

  const onVerifyCode = async () => {
    if (!confirmationResult) return;
    setError(null);
    setIsLoading(true);
    try {
      await confirmationResult.confirm(verificationCode);
    } catch (err: any) {
      setError(err.message);
      setIsLoading(false);
    }
  };

  const logout = () => {
    signOut(auth);
    setLoginMethod(null);
    setConfirmationResult(null);
    setPhoneNumber('');
    setVerificationCode('');
  };

  const toggleLanguage = () => {
    setLanguage(prev => prev === 'ru' ? 'en' : 'ru');
  };

  const unlockAchievement = (id: string) => {
    setAchievements(prev => prev.map(ach => 
      ach.id === id ? { ...ach, unlockedAt: new Date().toISOString() } : ach
    ));
  };

  const handleOnboardingComplete = async (userData: UserProfile) => {
    if (!user) return;
    setIsLoading(true);
    setError(null);
    try {
      await setDoc(doc(db, 'users', user.uid), userData);
      setProfile(userData);
      
      const generatedPlan = await generateFitnessPlan(userData, language);
      const planData = { ...generatedPlan, userId: user.uid, createdAt: new Date().toISOString() };
      
      await addDoc(collection(db, 'users', user.uid, 'plans'), planData);
      setPlan(planData as FitnessPlan);
      unlockAchievement('warmup');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = async () => {
    if (!user) return;
    if (confirm(t.resetPlan)) {
      setPlan(null);
    }
  };

  const regeneratePlan = async () => {
    if (!user || !profile) return;
    setIsLoading(true);
    setError(null);
    try {
      const generatedPlan = await generateFitnessPlan(profile, language);
      const planData = { ...generatedPlan, userId: user.uid, createdAt: new Date().toISOString() };
      
      const plansRef = collection(db, 'users', user.uid, 'plans');
      const planSnap = await getDocs(plansRef);
      if (!planSnap.empty) {
        await setDoc(doc(db, 'users', user.uid, 'plans', planSnap.docs[0].id), planData);
      } else {
        await addDoc(plansRef, planData);
      }
      
      setPlan(planData as FitnessPlan);
      unlockAchievement('warmup');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const addFoodLog = async (entry: Omit<FoodLogEntry, 'id' | 'timestamp'>) => {
    if (!user) return;
    const newLog = {
      ...entry,
      userId: user.uid,
      timestamp: new Date().toISOString()
    };
    try {
      await addDoc(collection(db, 'users', user.uid, 'foodLogs'), newLog);
      if (foodLogs.length + 1 >= 5) unlockAchievement('foodie');
    } catch (err: any) {
      setError(err.message);
    }
  };

  const removeFoodLog = async (foodName: string) => {
    if (!user) return;
    const q = query(collection(db, 'users', user.uid, 'foodLogs'), where('foodName', '==', foodName));
    const snap = await getDocs(q);
    snap.forEach(async (d) => await deleteDoc(doc(db, 'users', user.uid, 'foodLogs', d.id)));
  };

  const addWorkoutLog = async (entry: Omit<WorkoutLogEntry, 'id' | 'timestamp'>) => {
    if (!user) return;
    const newLog = {
      ...entry,
      userId: user.uid,
      timestamp: new Date().toISOString()
    };
    try {
      await addDoc(collection(db, 'users', user.uid, 'workoutLogs'), newLog);
      unlockAchievement('athlete');
    } catch (err: any) {
      setError(err.message);
    }
  };

  const removeWorkoutLog = async (workoutType: string) => {
    if (!user) return;
    const q = query(collection(db, 'users', user.uid, 'workoutLogs'), where('type', '==', workoutType));
    const snap = await getDocs(q);
    snap.forEach(async (d) => await deleteDoc(doc(db, 'users', user.uid, 'workoutLogs', d.id)));
  };

  return (
    <div className="min-h-screen bg-surface flex flex-col items-center">
      <div className="w-full max-w-md min-h-screen flex flex-col bg-surface shadow-2xl overflow-hidden relative border-x border-surface-border">
        
        <header className="sticky top-0 z-50 px-6 py-4 bg-surface/80 backdrop-blur-md border-b border-surface-border flex items-center justify-between">
          <div className="flex items-center gap-2" onClick={handleReset} style={{ cursor: 'pointer' }}>
            <div className="w-8 h-8 rounded-lg fitness-gradient flex items-center justify-center">
              <Activity className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-display font-extrabold tracking-tighter text-white uppercase italic">PULSE</h1>
            <div className="absolute -bottom-6 left-0 flex items-center gap-2">
              <span className="px-1.5 py-0.5 rounded bg-zinc-800 text-[8px] text-zinc-400 font-mono border border-surface-border uppercase tracking-tighter">v3.7.Elite</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={toggleLanguage}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-surface-card border border-surface-border hover:bg-zinc-800 transition-colors"
            >
              <Globe className="w-4 h-4 text-brand" />
              <span className="text-[10px] font-black uppercase text-white">{language}</span>
            </button>
            {user && (
              <div className="flex items-center gap-2">
                <button 
                  onClick={logout}
                  className="p-2 rounded-lg bg-surface-card border border-surface-border hover:bg-red-500/10 transition-colors"
                  title="Logout"
                >
                  <LogOut className="w-4 h-4 text-zinc-400 hover:text-red-500" />
                </button>
              </div>
            )}
          </div>
        </header>

        <main className="flex-1 overflow-y-auto w-full px-6 flex flex-col pb-24">
          <AnimatePresence mode="wait">
            {isLoading ? (
              <motion.div 
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex-1 flex flex-col items-center justify-center gap-6 py-12"
              >
                <div className="relative">
                  <Loader2 className="w-16 h-16 text-brand animate-spin" />
                  <Sparkles className="w-6 h-6 text-brand absolute top-0 right-0 animate-pulse" />
                </div>
                <div className="text-center space-y-2">
                  <h2 className="text-2xl font-extrabold uppercase tracking-tighter">{t.analyzing}</h2>
                  <p className="text-text-dim text-sm max-w-[250px]">{t.analyzingSub}</p>
                </div>
              </motion.div>
            ) : error ? (
              <motion.div 
                key="error"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex-1 flex flex-col items-center justify-center gap-6 py-12 text-center"
              >
                <div className="w-16 h-16 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-500">
                  <Activity className="w-8 h-8" />
                </div>
                <div className="space-y-4 px-6 w-full max-w-sm">
                  <h2 className="text-xl font-extrabold uppercase">{t.error}</h2>
                  <div className="p-4 rounded-xl bg-red-500/5 border border-red-500/10">
                    <p className="text-text-dim text-xs leading-relaxed whitespace-pre-wrap text-left break-all">{error}</p>
                  </div>
                </div>
                <div className="flex flex-col gap-2 w-full">
                  <button 
                    onClick={() => profile && handleOnboardingComplete(profile)}
                    className="w-full py-4 bg-brand text-black rounded-xl font-black uppercase tracking-tighter hover:bg-brand-dark transition-all active:scale-[0.98]"
                  >
                    {t.retry}
                  </button>
                </div>
              </motion.div>
            ) : !user ? (
               <motion.div 
                key="login"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex-1 flex flex-col items-center justify-center gap-8 py-12 text-center"
              >
                <div id="recaptcha-container"></div>
                <div className="w-20 h-20 rounded-3xl fitness-gradient flex items-center justify-center shadow-2xl shadow-brand/20">
                  <Activity className="w-10 h-10 text-white" />
                </div>
                <div className="space-y-3">
                  <h2 className="text-3xl font-extrabold uppercase italic leading-none">{t.welcome}</h2>
                  <p className="text-text-dim text-sm max-w-[200px] mx-auto leading-relaxed">{t.loginDesc}</p>
                </div>
                <AnimatePresence mode="wait">
                  {!loginMethod ? (
                    <motion.div key="methods" className="flex flex-col gap-3 w-full px-4">
                      <button onClick={login} className="group relative flex items-center gap-3 px-8 py-4 bg-white text-black rounded-2xl font-black uppercase tracking-tighter hover:scale-[1.02] transition-all overflow-hidden">
                         <LogIn className="w-5 h-5 relative z-10" />
                         <span className="relative z-10">{language === 'ru' ? 'Google Вход' : 'Google Sign In'}</span>
                      </button>
                      <button onClick={() => setLoginMethod('phone')} className="group relative flex items-center gap-3 px-8 py-4 bg-zinc-900 text-white rounded-2xl font-black uppercase tracking-tighter hover:scale-[1.02] transition-all border border-surface-border overflow-hidden">
                         <Phone className="w-5 h-5 relative z-10 text-brand" />
                         <span className="relative z-10">{language === 'ru' ? 'Номер телефона' : 'Phone Number'}</span>
                      </button>
                    </motion.div>
                  ) : loginMethod === 'phone' && !confirmationResult ? (
                    <motion.div key="phone-input" className="w-full space-y-4 px-4">
                      <div className="relative">
                        <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-brand" />
                        <input type="tel" placeholder="+7 900 000 00 00" className="w-full bg-surface-card border border-surface-border rounded-xl pl-12 pr-4 py-4 text-sm focus:border-brand outline-none transition-all" value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} />
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => setLoginMethod(null)} className="flex items-center justify-center p-4 bg-zinc-900 border border-surface-border rounded-xl hover:bg-zinc-800 transition-colors">
                          <ArrowLeft className="w-5 h-5 text-zinc-400" />
                        </button>
                        <button onClick={onPhoneSignIn} disabled={isSendingCode || !phoneNumber} className="flex-1 py-4 bg-brand text-black rounded-xl font-black uppercase tracking-tighter hover:bg-brand-dark transition-all disabled:opacity-50">
                           {isSendingCode ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : t.sendCode}
                        </button>
                      </div>
                    </motion.div>
                  ) : confirmationResult ? (
                    <motion.div key="code-input" className="w-full space-y-4 px-4">
                      <div className="relative">
                        <Hash className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-brand" />
                        <input type="text" placeholder="000000" className="w-full bg-surface-card border border-surface-border rounded-xl pl-12 pr-4 py-4 text-sm focus:border-brand outline-none transition-all tracking-[0.5em] text-center font-black" value={verificationCode} onChange={(e) => setVerificationCode(e.target.value)} />
                      </div>
                      <div className="flex gap-2">
                         <button onClick={() => setConfirmationResult(null)} className="flex items-center justify-center p-4 bg-zinc-900 border border-surface-border rounded-xl hover:bg-zinc-800 transition-colors">
                          <ArrowLeft className="w-5 h-5 text-zinc-400" />
                        </button>
                        <button onClick={onVerifyCode} disabled={!verificationCode} className="flex-1 py-4 bg-brand text-black rounded-xl font-black uppercase tracking-tighter hover:bg-brand-dark transition-all disabled:opacity-50">
                           {t.verifyCode}
                        </button>
                      </div>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </motion.div>
            ) : !profile ? (
              <Onboarding onComplete={handleOnboardingComplete} language={language} />
            ) : plan ? (
              <Dashboard 
                plan={plan} 
                profile={profile} 
                activeView={activeView}
                foodLogs={foodLogs}
                workoutLogs={workoutLogs}
                achievements={achievements}
                onAddFood={addFoodLog}
                onAddWorkout={addWorkoutLog}
                onRemoveFood={removeFoodLog}
                onRemoveWorkout={removeWorkoutLog}
                onRegenerate={regeneratePlan}
                language={language}
                onEditProfile={() => {
                  setProfile(null);
                  setPlan(null);
                }}
              />
            ) : null}
          </AnimatePresence>
        </main>

        {plan && !isLoading && (
          <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-surface/90 backdrop-blur-xl border-t border-surface-border px-4 py-4 flex justify-between items-center z-50">
             <NavIcon icon={<ScrollText className="w-5 h-5" />} label={t.nav.plan} active={activeView === 'plan'} onClick={() => setActiveView('plan')} />
             <NavIcon icon={<BookOpen className="w-5 h-5" />} label={t.nav.journal} active={activeView === 'journal'} onClick={() => setActiveView('journal')} />
             <NavIcon icon={<Utensils className="w-5 h-5" />} label={t.nav.recipes} active={activeView === 'recipes'} onClick={() => setActiveView('recipes')} />
             <NavIcon icon={<Activity className="w-5 h-5" />} label={t.nav.stats} active={activeView === 'biometrics'} onClick={() => setActiveView('biometrics')} />
          </nav>
        )}
      </div>
    </div>
  );
}

function NavIcon({ icon, label, active = false, onClick }: { icon: ReactNode, label: string, active?: boolean, onClick: () => void }) {
  return (
    <button onClick={onClick} className={`flex flex-col items-center gap-1 transition-all flex-1 ${active ? 'text-brand scale-110' : 'text-zinc-600 hover:text-zinc-400'}`}>
      {icon}
      <span className="text-[9px] font-black uppercase tracking-widest">{label}</span>
      {active && <motion.div layoutId="nav-active" className="w-1 h-1 rounded-full bg-brand mt-1" />}
    </button>
  );
}