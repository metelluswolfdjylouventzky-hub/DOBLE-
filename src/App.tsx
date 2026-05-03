/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { 
  LayoutDashboard, 
  PlusCircle, 
  History, 
  Calendar, 
  Settings, 
  Wallet, 
  TrendingUp, 
  Lock, 
  ChevronRight,
  ArrowUpCircle,
  ArrowDownCircle,
  X,
  CreditCard,
  PieChart as PieChartIcon,
  Download,
  Fingerprint,
  Bell,
  Trash2,
  Edit2,
  User,
  Mail,
  Briefcase,
  LogOut
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  Tooltip as RechartsTooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis
} from 'recharts';
import { format, startOfMonth, endOfMonth, isSameMonth, parseISO, addMonths } from 'date-fns';
import { fr } from 'date-fns/locale';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { 
  CategoryType, 
  Transaction, 
  RecurringPayment, 
  DEFAULT_CATEGORIES, 
  DEVISES,
  Category,
  UserProfile
} from './types.ts';
import { ALL_ICONS, ICON_LIBRARY } from './icons.ts';

const IconRenderer = ({ name, className }: { name: string, className?: string }) => {
  const IconComponent = (ALL_ICONS as any)[name] || ALL_ICONS.CircleHelp;
  return <IconComponent className={className} />;
};

// --- Utility Functions ---

const saveToLocal = (key: string, data: any) => {
  localStorage.setItem(key, JSON.stringify(data));
};

const getFromLocal = (key: string, defaultValue: any) => {
  const saved = localStorage.getItem(key);
  try {
    return saved ? JSON.parse(saved) : defaultValue;
  } catch {
    return defaultValue;
  }
};

// --- Components ---

const PinPad = ({ onUnlock }: { onUnlock: (pin: string) => void }) => {
  const [pin, setPin] = useState('');

  useEffect(() => {
    if (pin.length === 4) {
      onUnlock(pin);
      setPin('');
    }
  }, [pin, onUnlock]);

  const handlePress = (num: string) => {
    if (pin.length < 4) setPin(prev => prev + num);
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 bg-[#0a0a0a] z-50 flex flex-col items-center justify-center p-6"
    >
      <div className="mb-12 text-center">
        <div className="bg-emerald-500/10 p-4 rounded-full inline-block mb-4">
          <Lock className="w-8 h-8 text-emerald-500" />
        </div>
        <h2 className="text-2xl font-bold text-white mb-2">MonBudgetPro Sécurisé</h2>
        <p className="text-gray-400">Entrez votre code PIN pour continuer</p>
      </div>

      <div className="flex gap-4 mb-12">
        {[...Array(4)].map((_, i) => (
          <div 
            key={i} 
            className={`w-4 h-4 rounded-full border-2 border-emerald-500 ${pin.length > i ? 'bg-emerald-500' : ''}`} 
          />
        ))}
      </div>

      <div className="grid grid-cols-3 gap-6">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'clear'].map((btn, i) => (
          <button
            key={i}
            onClick={() => btn === 'clear' ? setPin('') : (btn !== '' && handlePress(btn))}
            className={`w-16 h-16 rounded-full flex items-center justify-center text-xl font-semibold transition-colors
              ${btn === '' ? 'invisible' : 'bg-[#1a1a1a] hover:bg-[#2a2a2a] text-white'}
              ${btn === 'clear' ? 'bg-red-500/10 text-red-500' : ''}
            `}
          >
            {btn === 'clear' ? <X className="w-6 h-6" /> : btn}
          </button>
        ))}
      </div>
      
      <button className="mt-12 flex items-center gap-2 text-emerald-500/80 font-medium">
        <Fingerprint className="w-6 h-6" />
        <span>Empreinte digitale</span>
      </button>
    </motion.div>
  );
};

const LoginScreen = ({ onLogin }: { onLogin: (profile: UserProfile) => void }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [profession, setProfession] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name && email && profession) {
      onLogin({ name, email, profession });
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="fixed inset-0 bg-[#0a0a0a] z-50 flex flex-col items-center justify-center p-8"
    >
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <div className="bg-emerald-500/20 w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-emerald-500/20">
            <Wallet className="w-10 h-10 text-emerald-500" />
          </div>
          <h1 className="text-3xl font-black tracking-tighter text-white mb-2">MonBudgetPro</h1>
          <p className="text-gray-400 font-medium">Prenez le contrôle de vos finances dès aujourd'hui.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 bg-[#111] p-8 rounded-[32px] border border-white/5 shadow-2xl">
          <div className="space-y-2">
            <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Nom Complet</label>
            <div className="relative">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
              <input 
                type="text" 
                required
                placeholder="Ex: Metellus Wolfdjy"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-white/5 border border-gray-800 rounded-2xl py-4 pl-12 pr-4 text-white font-bold outline-none focus:border-emerald-500 transition-all"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Adresse Email</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
              <input 
                type="email" 
                required
                placeholder="metellus@exemple.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-white/5 border border-gray-800 rounded-2xl py-4 pl-12 pr-4 text-white font-bold outline-none focus:border-emerald-500 transition-all"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Profession</label>
            <div className="relative">
              <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
              <input 
                type="text" 
                required
                placeholder="Ex: Travailleur"
                value={profession}
                onChange={(e) => setProfession(e.target.value)}
                className="w-full bg-white/5 border border-gray-800 rounded-2xl py-4 pl-12 pr-4 text-white font-bold outline-none focus:border-emerald-500 transition-all"
              />
            </div>
          </div>

          <button 
            type="submit"
            className="w-full bg-emerald-500 text-black py-5 rounded-2xl font-black uppercase tracking-widest shadow-lg shadow-emerald-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all mt-4"
          >
            Commencer mon voyage
          </button>
        </form>

        <p className="text-center text-[10px] text-gray-600 font-bold uppercase tracking-widest">
          En continuant, vous acceptez nos conditions d'utilisation.
        </p>
      </div>
    </motion.div>
  );
};

export default function App() {
  // State
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    // ... initial transactions ...
    return getFromLocal('transactions', []);
  });

  const [categories, setCategories] = useState<Category[]>(() => getFromLocal('categories', DEFAULT_CATEGORIES));
  const [selectedCategoryForEdit, setSelectedCategoryForEdit] = useState<Category | null>(null);
  const [showCategoryManager, setShowCategoryManager] = useState(false);
  const [selectedRecurringForEdit, setSelectedRecurringForEdit] = useState<RecurringPayment | null>(null);

  const [recurring, setRecurring] = useState<RecurringPayment[]>(() => {
    const saved = getFromLocal('recurring', []);
    if (saved.length === 0) {
      return [
        {
          id: 'r1',
          amount: 15000,
          categoryId: 'housing',
          description: 'Loyer Appartement',
          dayOfMonth: 1,
          type: CategoryType.EXPENSE
        },
        {
          id: 'r2',
          amount: 500,
          categoryId: 'leisure',
          description: 'Netflix',
          dayOfMonth: 5,
          type: CategoryType.EXPENSE
        }
      ];
    }
    return saved;
  });
  const [currency, setCurrency] = useState(() => getFromLocal('currency', 'HTG'));
  const [pin, setPin] = useState(() => getFromLocal('pin', null));
  const [isLocked, setIsLocked] = useState(!!pin);
  const [profile, setProfile] = useState<UserProfile | null>(() => getFromLocal('profile', null));
  const [isPremium, setIsPremium] = useState(() => getFromLocal('isPremium', false));
  const [cardInfo] = useState({
    number: '',
    name: 'UTILISATEUR',
    expiry: ''
  });
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [currentView, setCurrentView] = useState<'dashboard' | 'history' | 'recurring' | 'settings' | 'forecast'>('dashboard');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showAddRecurringModal, setShowAddRecurringModal] = useState(false);

  // Sync with LocalStorage
  useEffect(() => saveToLocal('transactions', transactions), [transactions]);
  useEffect(() => saveToLocal('recurring', recurring), [recurring]);
  useEffect(() => saveToLocal('currency', currency), [currency]);
  useEffect(() => saveToLocal('pin', pin), [pin]);
  useEffect(() => saveToLocal('categories', categories), [categories]);
  useEffect(() => saveToLocal('isPremium', isPremium), [isPremium]);
  useEffect(() => saveToLocal('cardInfo', cardInfo), [cardInfo]);
  useEffect(() => saveToLocal('profile', profile), [profile]);

  // Process Recurring Payments
  useEffect(() => {
    const today = new Date();
    const currentMonthKey = format(today, 'yyyy-MM');
    
    setRecurring(prev => {
      let changed = false;
      const updated = prev.map(item => {
        if (item.lastProcessedMonth !== currentMonthKey && today.getDate() >= item.dayOfMonth) {
          const newTransaction: Transaction = {
            id: crypto.randomUUID(),
            amount: item.amount,
            categoryId: item.categoryId,
            subcategory: item.subcategory,
            description: item.description,
            date: today.toISOString(),
            type: item.type,
            isRecurring: true,
          };
          setTransactions(t => [...t, newTransaction]);
          changed = true;
          return { ...item, lastProcessedMonth: currentMonthKey };
        }
        return item;
      });
      return changed ? updated : prev;
    });
  }, []);

  // Calculations
  const currentMonth = new Date();
  const monthTransactions = useMemo(() => 
    transactions.filter(t => isSameMonth(parseISO(t.date), currentMonth)),
  [transactions, currentMonth]);

  const monthlyIncome = useMemo(() => 
    monthTransactions.filter(t => t.type === CategoryType.INCOME).reduce((sum, t) => sum + t.amount, 0),
  [monthTransactions]);

  const monthlyExpenses = useMemo(() => 
    monthTransactions.filter(t => t.type === CategoryType.EXPENSE).reduce((sum, t) => sum + t.amount, 0),
  [monthTransactions]);

  const balance = monthlyIncome - monthlyExpenses;

  const upcomingReminders = useMemo(() => {
    const today = new Date();
    const currentYear = today.getFullYear();
    const currentMonthNum = today.getMonth();

    return recurring.filter(r => {
      if (!r.reminderDaysBefore) return false;
      
      const dueDate = new Date(currentYear, currentMonthNum, r.dayOfMonth);
      // Si la date est déjà passée ce mois-ci, on regarde le mois prochain
      if (dueDate < today) {
        dueDate.setMonth(dueDate.getMonth() + 1);
      }
      
      const diffTime = dueDate.getTime() - today.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      return diffDays >= 0 && diffDays <= r.reminderDaysBefore;
    });
  }, [recurring]);

  const usageScore = useMemo(() => {
    const score = (transactions.length * 5) + (recurring.length * 10);
    return Math.min(100, score);
  }, [transactions, recurring]);

  const currentDevise = DEVISES.find(d => d.code === currency) || DEVISES[0];

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: currentDevise.code,
    }).format(amount);
  };

  const chartData = useMemo(() => {
    const expensesByCategory = monthTransactions
      .filter(t => t.type === CategoryType.EXPENSE)
      .reduce((acc, t) => {
        const cat = DEFAULT_CATEGORIES.find(c => c.id === t.categoryId);
        const name = cat?.name || 'Autre';
        acc[name] = (acc[name] || 0) + t.amount;
        return acc;
      }, {} as Record<string, number>);

    return Object.entries(expensesByCategory).map(([name, value]) => ({
      name,
      value,
      color: DEFAULT_CATEGORIES.find(c => c.name === name)?.color || '#94a3b8'
    }));
  }, [monthTransactions]);

  const forecastBalance = useMemo(() => {
    const remainingRecurring = recurring.filter(r => {
      const alreadyPaid = transactions.some(t => 
        t.isRecurring && 
        t.description === r.description && 
        isSameMonth(parseISO(t.date), currentMonth)
      );
      return !alreadyPaid;
    }).reduce((sum, r) => sum + (r.type === CategoryType.EXPENSE ? -r.amount : r.amount), 0);
    
    return balance + remainingRecurring;
  }, [balance, recurring, transactions, currentMonth]);

  const handleUnlock = (unlockPin: string) => {
    if (!pin) {
      setPin(unlockPin);
      setIsLocked(false);
    } else if (unlockPin === pin) {
      setIsLocked(false);
    }
  };

  const generatePDFReport = () => {
    if (!isPremium) {
      alert("⚠️ Fonctionnalité Premium : Vous devez passer à la version Premium pour exporter vos rapports en PDF.");
      setShowPaymentModal(true);
      return;
    }
    const doc = new jsPDF();
    const title = `Rapport Financier - ${format(currentMonth, 'MMMM yyyy', { locale: fr })}`;
    
    doc.setFontSize(20);
    doc.text('MonBudgetPro', 14, 22);
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Généré le ${format(new Date(), 'dd/MM/yyyy HH:mm')}`, 14, 30);
    
    doc.setFontSize(14);
    doc.setTextColor(0);
    doc.text(title, 14, 45);
    
    doc.text(`Solde du mois: ${formatCurrency(balance)}`, 14, 55);
    doc.text(`Revenus: ${formatCurrency(monthlyIncome)}`, 14, 62);
    doc.text(`Dépenses: ${formatCurrency(monthlyExpenses)}`, 14, 69);

    const tableData = monthTransactions.map(t => [
      format(parseISO(t.date), 'dd/MM/yyyy'),
      t.description || (categories.find(c => c.id === t.categoryId)?.name),
      t.type === CategoryType.INCOME ? 'Revenu' : 'Dépense',
      formatCurrency(t.amount)
    ]);

    autoTable(doc, {
      startY: 80,
      head: [['Date', 'Description', 'Type', 'Montant']],
      body: tableData,
      theme: 'striped',
      headStyles: { fillColor: [16, 185, 129] }
    });

    doc.save(`MonBudgetPro_Rapport_${format(currentMonth, 'yyyy_MM')}.pdf`);
  };

  const handleMonCashPayment = async () => {
    // Dans une application réelle, vous feriez :
    // const response = await fetch('/api/moncash/pay', { method: 'POST', ... });
    // const { payment_url } = await response.json();
    // window.location.href = payment_url;
    
    // Simulation du succès pour la démonstration :
    alert("Redirection vers la plateforme de paiement MonCash...");
    
    setTimeout(() => {
      setIsPremium(true);
      if (profile) {
        setProfile({ ...profile, profession: 'Premium' });
      }
      setShowPaymentModal(false);
      alert("Félicitations ! Votre paiement MonCash a été validé. Votre statut est maintenant : Premium (Adieu 'Travailleur' !)");
    }, 2000);
  };

  const handleLogout = () => {
    if (confirm('Voulez-vous vraiment vous déconnecter ?')) {
      setProfile(null);
      setIsLocked(false);
      // Optionnel: On peut aussi purger le reste si on veut une déconnexion totale
      // setTransactions([]); setRecurring([]);
    }
  };

  const handleCreateRecurring = (data: Partial<RecurringPayment>) => {
    const newR: RecurringPayment = {
      id: crypto.randomUUID(),
      amount: Number(data.amount),
      categoryId: data.categoryId || 'other',
      subcategory: data.subcategory,
      description: data.description || '',
      dayOfMonth: Number(data.dayOfMonth) || 1,
      type: data.type || CategoryType.EXPENSE,
      reminderDaysBefore: data.reminderDaysBefore
    };
    setRecurring(prev => [...prev, newR]);
  };

  const handleUpdateRecurring = (updated: RecurringPayment) => {
    setRecurring(prev => prev.map(r => r.id === updated.id ? updated : r));
  };

  const handleDeleteRecurring = (id: string) => {
    if (confirm('Supprimer ce paiement récurrent ?')) {
      setRecurring(prev => prev.filter(r => r.id !== id));
    }
  };

  const handleAddTransaction = (data: Partial<Transaction>) => {
    const newT: Transaction = {
      id: crypto.randomUUID(),
      amount: Number(data.amount),
      categoryId: data.categoryId || 'other',
      subcategory: data.subcategory,
      description: data.description || '',
      date: new Date().toISOString(),
      type: data.type || CategoryType.EXPENSE,
      isRecurring: false,
    };
    setTransactions(prev => [newT, ...prev]);
    setShowAddModal(false);
  };

  if (!profile) return <LoginScreen onLogin={setProfile} />;
  if (isLocked) return <PinPad onUnlock={handleUnlock} />;

  return (
    <div className="min-h-screen bg-[#111827] text-white pb-24 font-sans select-none tracking-tight flex flex-col">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 h-16 bg-[#1f2937]/90 backdrop-blur-md z-40 border-b border-gray-800 px-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-emerald-500 rounded flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <TrendingUp className="w-5 h-5 text-gray-900" />
          </div>
          <h1 className="text-xl font-bold tracking-tight">MonBudget<span className="text-emerald-400">Pro</span></h1>
        </div>
        
        <div className="flex items-center gap-2 sm:gap-4">
          <div className="hidden md:flex items-center gap-2 bg-gray-900 px-3 py-1 rounded-full border border-gray-700">
            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
              {format(currentMonth, 'MMMM yyyy', { locale: fr })}
            </span>
          </div>
          
          {!isPremium && (
            <button 
              onClick={() => setShowPaymentModal(true)}
              className="p-2 bg-emerald-500/10 hover:bg-emerald-500/20 rounded-full transition-all text-emerald-400 border border-emerald-500/20 flex items-center gap-2 px-3"
            >
              <CreditCard className="w-4 h-4" />
              <span className="hidden xs:inline text-[9px] font-black uppercase tracking-widest">Premium</span>
            </button>
          )}

          <button 
            onClick={() => setIsLocked(true)}
            className="p-2 hover:bg-white/5 rounded-full transition-colors text-emerald-400"
            title="Verrouiller"
          >
            <Lock className="w-5 h-5" />
          </button>

          <button 
            onClick={handleLogout}
            className="p-2 hover:bg-red-500/10 rounded-full transition-colors text-red-400"
            title="Déconnexion"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="pt-20 px-4 max-w-lg mx-auto">
        <AnimatePresence mode="wait">
          {currentView === 'dashboard' && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              {/* Usage Progress Indicator */}
              <div className="bg-[#1f2937] border border-gray-800 rounded-2xl p-4 shadow-xl">
                <div className="flex justify-between items-end mb-2">
                  <div>
                    <h3 className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Progression Pro</h3>
                    <p className="text-xs font-bold text-white">Niveau : {usageScore < 30 ? 'Novice' : usageScore < 70 ? 'Initié' : 'Expert'}</p>
                  </div>
                  <span className="text-[10px] font-black text-emerald-500 uppercase tracking-tighter">{usageScore}%</span>
                </div>
                <div className="h-2 w-full bg-gray-900 rounded-full overflow-hidden border border-white/5">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${usageScore}%` }}
                    className="h-full bg-gradient-to-r from-emerald-600 to-emerald-400 rounded-full"
                  />
                </div>
                <p className="text-[9px] text-gray-500 font-medium mt-2 italic">
                  {usageScore < 100 
                    ? `Encore ${100 - usageScore} points d'activité pour devenir un maître du budget.`
                    : "Vous êtes un maître du budget ! Passez à Premium pour débloquer tout votre potentiel."}
                </p>
              </div>

              {/* Premium Upsell Dashboard */}
              {!isPremium && (
                <div 
                  onClick={() => setShowPaymentModal(true)}
                  className="bg-emerald-500/10 border border-emerald-500/30 p-4 rounded-2xl flex items-center justify-between cursor-pointer hover:bg-emerald-500/20 transition-all group"
                >
                  <div className="flex items-center gap-3">
                    <div className="bg-emerald-500 p-2 rounded-xl text-gray-900 shadow-lg shadow-emerald-500/20 group-hover:scale-110 transition-transform">
                      <Download className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-emerald-400">Cliquez pour passer à Premium</h4>
                      <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Seulement 5$ / mois • PDF illimités</p>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-emerald-500/50" />
                </div>
              )}

              {/* Balance Card */}
              <div className="bg-[#1f2937] border border-gray-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 blur-3xl rounded-full" />
                <div className="relative z-10">
                  <div className="flex justify-between items-start mb-6">
                    <div>
                      <p className="text-gray-400 text-[10px] uppercase tracking-widest font-bold mb-1">Solde du mois</p>
                      <h2 className={`text-4xl font-bold tracking-tight ${balance >= 0 ? 'text-white' : 'text-red-400'}`}>
                        {formatCurrency(balance)}
                      </h2>
                      <p className="text-[10px] text-gray-500 mt-1 italic">Revenus moins dépenses réelles</p>
                    </div>
                    <div className="bg-emerald-500/10 text-emerald-400 text-[10px] font-black px-3 py-1 rounded-full border border-emerald-500/20 uppercase tracking-tighter">
                      {format(currentMonth, 'MMMM', { locale: fr })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3">
                    <div className="flex justify-between items-center p-3 rounded-xl bg-gray-900/50 border border-gray-800/50">
                      <div>
                        <p className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">Revenus Totaux</p>
                        <p className="text-lg font-bold text-emerald-400">{formatCurrency(monthlyIncome)}</p>
                      </div>
                      <div className="w-8 h-8 rounded-full bg-emerald-500/10 flex items-center justify-center">
                        <ArrowUpCircle className="w-5 h-5 text-emerald-500" />
                      </div>
                    </div>
                    <div className="flex justify-between items-center p-3 rounded-xl bg-gray-900/50 border border-gray-800/50">
                      <div>
                        <p className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">Dépenses du mois</p>
                        <p className="text-lg font-bold text-red-400">{formatCurrency(monthlyExpenses)}</p>
                      </div>
                      <div className="w-8 h-8 rounded-full bg-red-500/10 flex items-center justify-center">
                        <ArrowDownCircle className="w-5 h-5 text-red-500" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Reminders Section */}
              {upcomingReminders.length > 0 && (
                <section className="space-y-3">
                  <div className="flex items-center gap-2 px-1">
                    <Bell className="w-4 h-4 text-emerald-500" />
                    <h3 className="text-sm font-bold text-gray-400 uppercase tracking-[0.2em]">Rappels Proches</h3>
                  </div>
                  <div className="space-y-2">
                    {upcomingReminders.map(r => (
                      <div key={r.id} className="bg-emerald-500/10 border border-emerald-500/20 p-4 rounded-xl flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="bg-emerald-500 rounded-lg p-2 text-gray-900">
                            <Calendar className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="text-sm font-bold">{r.description}</p>
                            <p className="text-[10px] text-emerald-500 font-bold">Échéance le {r.dayOfMonth}</p>
                          </div>
                        </div>
                        <p className="font-bold text-sm">{formatCurrency(r.amount)}</p>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Forecast Widget */}
              <div 
                onClick={() => setCurrentView('forecast')}
                className="bg-gradient-to-br from-[#1f2937] to-[#111827] border border-emerald-500/20 rounded-2xl p-5 flex items-center justify-between cursor-pointer hover:bg-brand-card transition-all shadow-lg"
              >
                <div className="flex items-center gap-4">
                  <div className="p-2.5 bg-emerald-500/10 rounded-xl border border-emerald-500/20">
                    <TrendingUp className="w-5 h-5 text-emerald-400" />
                  </div>
                  <div>
                    <h3 className="text-[10px] text-emerald-400 font-bold uppercase tracking-[0.2em]">Prévisions fin de mois</h3>
                    <p className="font-bold text-xl text-white">{formatCurrency(forecastBalance)}</p>
                    <p className="text-[10px] text-gray-500 mt-0.5">Estimation de l'épargne projetée</p>
                  </div>
                </div>
                <div className="text-gray-600">
                  <ChevronRight className="w-5 h-5" />
                </div>
              </div>

              {/* Chart Section */}
              {chartData.length > 0 && (
                <section className="bg-[#1f2937] border border-gray-800 rounded-2xl p-6 shadow-xl">
                  <h3 className="text-sm font-bold text-gray-400 mb-6 uppercase tracking-[0.2em]">Répartition des dépenses</h3>
                  <div className="h-64 relative">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={chartData}
                          innerRadius={65}
                          outerRadius={90}
                          paddingAngle={4}
                          dataKey="value"
                        >
                          {chartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} stroke="rgba(255,255,255,0.05)" strokeWidth={1} />
                          ))}
                        </Pie>
                        <RechartsTooltip 
                          contentStyle={{ backgroundColor: '#111827', border: '1px solid #374151', borderRadius: '12px', fontSize: '12px', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.3)' }}
                          itemStyle={{ color: '#fff' }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                      <span className="text-2xl font-bold">
                        {Math.round((monthlyExpenses / (monthlyIncome || 1)) * 100)}%
                      </span>
                      <span className="text-[10px] text-gray-500 uppercase font-black">Consommés</span>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3 mt-6">
                    {chartData.map((data, i) => (
                      <div key={i} className="flex items-center justify-between p-2 rounded-lg bg-gray-900/20 border border-gray-800/30">
                        <div className="flex items-center gap-2 overflow-hidden">
                          <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: data.color }} />
                          <span className="text-[10px] text-gray-400 font-bold uppercase truncate">{data.name}</span>
                        </div>
                        <span className="text-[10px] font-black text-white">{formatCurrency(data.value)}</span>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Recent Transactions */}
              <section className="space-y-4">
                <div className="flex justify-between items-center px-1">
                  <h3 className="text-sm font-bold text-gray-400 uppercase tracking-[0.2em]">Activités Récentes</h3>
                  <button 
                    onClick={() => setCurrentView('history')}
                    className="text-[10px] bg-white/5 border border-white/10 px-3 py-1 rounded-full text-emerald-400 font-black hover:bg-white/10 transition-colors uppercase tracking-widest"
                  >
                    Voir complet
                  </button>
                </div>
                <div className="space-y-3">
                  {monthTransactions.slice(0, 5).map((t) => {
                    const cat = categories.find(c => c.id === t.categoryId);
                    return (
                      <div key={t.id} className="bg-[#1f2937]/50 border border-gray-800/50 p-4 rounded-xl flex items-center justify-between group hover:border-gray-700 transition-colors">
                        <div className="flex items-center gap-4">
                          <div 
                            className="w-10 h-10 rounded-lg flex items-center justify-center bg-gray-900 text-white border border-gray-800 group-hover:border-emerald-500/30 transition-colors"
                            style={{ color: cat?.color }}
                          >
                            <IconRenderer name={cat?.icon || 'HelpCircle'} className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="font-bold text-sm text-gray-200">{t.description || cat?.name}</p>
                            <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">{t.subcategory || 'Divers'}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className={`font-bold ${t.type === CategoryType.INCOME ? 'text-emerald-400' : 'text-white'}`}>
                            {t.type === CategoryType.INCOME ? '+' : '-'}{formatCurrency(t.amount)}
                          </p>
                          <p className="text-[10px] text-gray-600 uppercase font-black tracking-tighter">{format(parseISO(t.date), 'dd MMM')}</p>
                        </div>
                      </div>
                    );
                  })}
                  {monthTransactions.length === 0 && (
                    <div className="text-center py-12 border-2 border-dashed border-gray-800 rounded-2xl bg-gray-900/20">
                      <Wallet className="w-12 h-12 text-gray-800 mx-auto mb-2" />
                      <p className="text-gray-500 text-[10px] font-bold uppercase tracking-widest">Aucun mouvement ce mois</p>
                    </div>
                  )}
                </div>
              </section>
            </motion.div>
          )}

          {currentView === 'history' && (
            <motion.div
              key="history"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <h2 className="text-2xl font-bold mb-6">Historique</h2>
              <div className="space-y-3">
                {transactions.map((t) => (
                   <div key={t.id} className="bg-white/5 border border-white/5 p-4 rounded-2xl flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full flex items-center justify-center bg-[#1a1a1a] text-white">
                        {DEFAULT_CATEGORIES.find(c => c.id === t.categoryId)?.name[0] || 'T'}
                      </div>
                      <div>
                        <p className="font-bold text-sm">{t.description}</p>
                        <p className="text-xs text-gray-500">{format(parseISO(t.date), 'dd MMMM yyyy')}</p>
                      </div>
                    </div>
                    <p className={`font-bold ${t.type === CategoryType.INCOME ? 'text-emerald-400' : 'text-white'}`}>
                      {t.type === CategoryType.INCOME ? '+' : '-'}{formatCurrency(t.amount)}
                    </p>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {currentView === 'recurring' && (
            <motion.div
              key="recurring"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.02 }}
              className="space-y-6"
            >
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold tracking-tight">Paiements Récurrents</h2>
                <button 
                  onClick={() => setShowAddRecurringModal(true)}
                  className="bg-emerald-500/10 p-2.5 rounded-xl text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20 transition-all"
                >
                  <PlusCircle className="w-5 h-5" />
                </button>
              </div>
              <p className="text-gray-400 text-xs font-medium leading-relaxed bg-gray-900/30 p-4 rounded-xl border border-gray-800">
                Ces montants (loyers, abonnements) sont automatiquement ajoutés à vos transactions lors de leur échéance mensuelle.
              </p>
              
              <div className="space-y-3">
                {recurring.map(r => (
                  <div 
                    key={r.id} 
                    onClick={() => setSelectedRecurringForEdit(r)}
                    className="bg-[#1f2937] border border-gray-800 p-5 rounded-2xl flex items-center justify-between group hover:border-emerald-500/30 cursor-pointer transition-all shadow-md"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-gray-900 border border-gray-800 flex items-center justify-center text-blue-400 group-hover:border-emerald-500/30 transition-colors">
                        {r.description.toLowerCase().includes('netflix') ? <PieChartIcon className="w-6 h-6 text-red-500" /> : <Calendar className="w-6 h-6" />}
                      </div>
                      <div>
                        <p className="font-bold text-gray-200">{r.description}</p>
                        <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mt-0.5">
                          Automatisé • {r.dayOfMonth} du mois
                          {r.reminderDaysBefore ? ` • Rappel: ${r.reminderDaysBefore}j` : ''}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="font-black text-lg">{formatCurrency(r.amount)}</p>
                        <span className="text-[9px] text-emerald-500 font-black bg-emerald-500/5 border border-emerald-500/20 px-2 py-0.5 rounded-full uppercase">Actif</span>
                      </div>
                      <ChevronRight className="w-5 h-5 text-gray-700" />
                    </div>
                  </div>
                ))}
              </div>

              <AnimatePresence>
                {selectedRecurringForEdit && (
                  <RecurringEditor 
                    payment={selectedRecurringForEdit}
                    categories={categories}
                    onClose={() => setSelectedRecurringForEdit(null)}
                    onSave={(updated) => {
                      handleUpdateRecurring(updated);
                      setSelectedRecurringForEdit(null);
                    }}
                    onDelete={(id) => {
                      handleDeleteRecurring(id);
                      setSelectedRecurringForEdit(null);
                    }}
                  />
                )}
              </AnimatePresence>
            </motion.div>
          )}

          {currentView === 'settings' && (
            <motion.div
              key="settings"
              className="space-y-8"
            >
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold tracking-tight">Réglages Système</h2>
                {isPremium && (
                  <span className="bg-emerald-500 text-gray-900 text-[10px] font-black px-2 py-1 rounded-md uppercase tracking-tighter shadow-lg shadow-emerald-500/20">Modèle Premium</span>
                )}
              </div>

              <section className="space-y-4">
                <h3 className="text-emerald-500 text-[10px] font-black uppercase tracking-[0.2em] ml-1">Mon Profil Client</h3>
                <div className="bg-[#1f2937] border border-gray-800 rounded-2xl p-5 flex items-center gap-4 shadow-xl">
                  <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
                    <User className="w-8 h-8 text-emerald-400" />
                  </div>
                  <div className="flex-1">
                    <p className="text-lg font-bold text-white leading-tight">{profile?.name}</p>
                    <p className="text-xs text-gray-500 font-medium">{profile?.email}</p>
                    <p className="text-[10px] text-emerald-500 font-black uppercase tracking-widest mt-1">{profile?.profession}</p>
                  </div>
                  <button 
                    onClick={() => {
                        const newName = prompt("Nouveau nom:", profile?.name || "") || profile?.name;
                        const newEmail = prompt("Nouvel email:", profile?.email || "") || profile?.email;
                        const newProf = prompt("Nouvelle profession:", profile?.profession || "") || profile?.profession;
                        if (newName && newEmail && newProf) {
                            setProfile({ name: newName, email: newEmail, profession: newProf });
                        }
                    }}
                    className="p-2 bg-white/5 rounded-xl text-gray-400 hover:text-white transition-colors"
                  >
                    <Edit2 className="w-5 h-5" />
                  </button>
                </div>
              </section>
              
              <section className="space-y-4">
                <h3 className="text-emerald-500 text-[10px] font-black uppercase tracking-[0.2em] ml-1">Configuration Compte</h3>
                <div className="bg-brand-card border border-gray-800 rounded-2xl divide-y divide-gray-800 overflow-hidden shadow-xl">
                  <div 
                    onClick={() => setShowCategoryManager(true)}
                    className="p-5 flex items-center justify-between hover:bg-white/[0.02] cursor-pointer transition-colors"
                  >
                    <div>
                      <p className="font-bold text-gray-200">Gérer les catégories</p>
                      <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Modifier icônes et couleurs</p>
                    </div>
                    <ChevronRight className="w-5 h-5 text-gray-600" />
                  </div>
                  <div className="p-5 flex items-center justify-between hover:bg-white/[0.02] transition-colors">
                    <div>
                      <p className="font-bold text-gray-200">Devise Principale</p>
                      <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Format HTG / USD / EUR</p>
                    </div>
                    <select 
                      value={currency} 
                      onChange={(e) => setCurrency(e.target.value)}
                      className="bg-gray-900 border border-gray-700 rounded-lg py-1 px-3 text-emerald-400 text-xs font-black focus:ring-0 cursor-pointer uppercase tracking-widest outline-none"
                    >
                      {DEVISES.map(d => (
                        <option key={d.code} value={d.code}>{d.code} - {d.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </section>

              <section className="space-y-4">
                <h3 className="text-emerald-500 text-[10px] font-black uppercase tracking-[0.2em] ml-1">Statut Premium</h3>
                <div className={`${isPremium ? 'bg-emerald-600' : 'bg-gray-800'} rounded-3xl p-8 relative overflow-hidden shadow-2xl`}>
                  <div className="relative z-10">
                    <div className="flex justify-between items-start mb-4">
                      <h4 className="font-black text-2xl text-white tracking-tighter leading-none">
                        {isPremium ? 'ACCÈS PREMIUM\nACTIVÉ' : 'PASSER AU\nPREMIUM'}
                      </h4>
                      <div className="bg-white/20 p-3 rounded-2xl">
                        <Download className="w-6 h-6 text-white" />
                      </div>
                    </div>
                    <p className="text-sm font-medium text-emerald-50 mb-8 max-w-[80%]">
                      {isPremium 
                        ? 'Toutes les fonctionnalités sont débloquées : Rapports PDF illimités, pas de publicité, catégories personnalisées.'
                        : 'Débloquez les exportations PDF et retirez les publicités pour une gestion professionnelle. L\'argent de l\'abonnement sera versé sur le compte bancaire Meru du fondateur.'
                      }
                    </p>
                    {isPremium ? (
                      <button 
                        onClick={generatePDFReport}
                        className="w-full bg-black text-white py-4 rounded-2xl text-xs font-black uppercase tracking-[0.25em] shadow-lg hover:bg-gray-900 transition-colors"
                      >
                        GÉNÉRER RAPPORT PDF
                      </button>
                    ) : (
                      <button 
                        onClick={() => setShowPaymentModal(true)}
                        className="w-full bg-white text-emerald-700 py-4 rounded-2xl text-xs font-black uppercase tracking-[0.25em] shadow-lg hover:bg-emerald-50 transition-colors"
                      >
                        ACTIVER MAINTENANT (5$ / mois)
                      </button>
                    )}
                  </div>
                </div>
              </section>

              <div className="p-5 flex items-center justify-between bg-red-500/5 border border-red-500/10 rounded-2xl">
                <div>
                  <p className="font-bold text-red-400">Déconnexion</p>
                  <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Quitter votre session actuelle</p>
                </div>
                <button 
                  onClick={handleLogout}
                  className="p-2.5 text-red-500 hover:bg-red-500/10 rounded-xl transition-all"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>

              <div className="p-5 flex items-center justify-between bg-red-500/5 border border-red-500/10 rounded-2xl">
                <div>
                  <p className="font-bold text-red-400">Purger le système</p>
                  <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Réinitialisation complète</p>
                </div>
                <button 
                  onClick={() => { if(confirm('Tout effacer ?')) { setTransactions([]); setRecurring([]); } }}
                  className="p-2.5 text-red-500 hover:bg-red-500/10 rounded-xl transition-all"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </motion.div>
          )}

          {currentView === 'forecast' && (
            <motion.div
              key="forecast"
              className="space-y-6"
            >
              <h2 className="text-2xl font-bold">Prévisions de Fin de Mois</h2>
              <div className="bg-emerald-500/10 border border-emerald-500/20 p-6 rounded-3xl">
                <p className="text-gray-400 text-sm mb-2">Basé sur vos dépenses récurrentes restantes et votre solde actuel.</p>
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl font-extrabold text-emerald-400">{formatCurrency(forecastBalance)}</span>
                  <span className="text-gray-500 text-sm">estimé</span>
                </div>
              </div>

              <div className="bg-[#111111] p-6 rounded-3xl border border-white/5 h-80">
                <h3 className="text-xs font-bold text-gray-500 uppercase mb-6 tracking-widest">Progression mensuelle</h3>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={[
                    { name: 'Actuel', val: balance },
                    { name: 'Prévu', val: forecastBalance }
                  ]}>
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} />
                    <Bar dataKey="val" radius={[8, 8, 0, 0]}>
                      {[{ val: balance }, { val: forecastBalance }].map((entry, index) => (
                        <Cell key={index} fill={entry.val >= 0 ? '#22c55e' : '#ef4444'} fillOpacity={index === 1 ? 0.3 : 1} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Bottom Nav */}
      <nav className="fixed bottom-0 left-0 right-0 h-20 bg-[#1f2937]/95 backdrop-blur-xl border-t border-gray-800 px-4 flex items-center justify-around z-50 shadow-[0_-10px_30px_rgba(0,0,0,0.3)]">
        <NavButton active={currentView === 'dashboard'} onClick={() => setCurrentView('dashboard')} icon={<LayoutDashboard />} label="Tableau" />
        <NavButton active={currentView === 'history'} onClick={() => setCurrentView('history')} icon={<History />} label="Historique" />
        <div className="relative -top-6">
          <button 
            onClick={() => setShowAddModal(true)}
            className="w-15 h-15 bg-emerald-500 rounded-2xl flex items-center justify-center text-gray-900 shadow-2xl shadow-emerald-500/40 hover:scale-105 active:scale-95 transition-all outline-none border-[6px] border-[#111827]"
          >
            <PlusCircle className="w-9 h-9" />
          </button>
        </div>
        <NavButton active={currentView === 'recurring'} onClick={() => setCurrentView('recurring')} icon={<Calendar />} label="Auto" />
        <NavButton active={currentView === 'settings'} onClick={() => setCurrentView('settings')} icon={<Settings />} label="Réglages" />
      </nav>

      <footer className="hidden sm:flex fixed bottom-20 left-0 right-0 h-10 bg-brand-bg/50 backdrop-blur-sm px-8 items-center justify-between text-[10px] uppercase tracking-[0.2em] text-gray-600 font-bold border-t border-gray-800/30 z-40">
        <div className="flex gap-8">
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
            <span>Synchronisation Cloud OK</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
            <span>Mode Sans Publicité</span>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <span>v2.4.0 (Stable)</span>
          <span className="text-gray-800">|</span>
          <span className="text-emerald-500/60">Haiti: District Ouest</span>
        </div>
      </footer>

      {/* Modals */}
      <AnimatePresence>
        {showPaymentModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               exit={{ opacity: 0 }}
               onClick={() => setShowPaymentModal(false)}
               className="absolute inset-0 bg-black/90 backdrop-blur-md"
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-md bg-[#1f2937] rounded-[32px] border border-gray-700 p-8 shadow-2xl"
            >
              <h2 className="text-2xl font-bold mb-2">Abonnement Premium</h2>
              <p className="text-gray-400 text-sm mb-6 uppercase tracking-widest font-bold">Paiement sécurisé par carte</p>
              
              <div className="space-y-6">
                <div className="bg-gray-900/50 p-4 rounded-2xl border border-gray-800">
                  <p className="text-[10px] text-emerald-400 font-bold uppercase mb-1">Passer à Premium</p>
                  <p className="text-sm font-bold">Abonnement Mensuel MonBudgetPro</p>
                  <p className="text-[10px] text-gray-500 font-mono mt-1">5$ USD / mois</p>
                </div>

                <div className="space-y-3">
                  <button 
                    onClick={handleMonCashPayment}
                    className="w-full bg-[#cc0000] text-white py-5 rounded-2xl font-black uppercase tracking-widest shadow-lg shadow-red-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-3"
                  >
                    <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center text-[#cc0000] font-black text-xs">M</div>
                    Payer avec MonCash
                  </button>
                  <p className="text-center text-[10px] text-gray-500 font-bold uppercase tracking-widest">Ou utiliser une carte bancaire</p>
                </div>

                <div className="space-y-4 opacity-50 pointer-events-none">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Numéro de carte</label>
                    <input type="text" placeholder="**** **** **** ****" className="w-full bg-white/5 border border-gray-800 rounded-xl p-4 text-sm font-mono" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Exp</label>
                      <input type="text" placeholder="MM/YY" className="w-full bg-white/5 border border-gray-800 rounded-xl p-4 text-sm font-mono" />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">CVC</label>
                      <input type="text" placeholder="***" className="w-full bg-white/5 border border-gray-800 rounded-xl p-4 text-sm font-mono" />
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
        {showAddModal && (
          <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center p-0 sm:p-4">
            <motion.div 
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               exit={{ opacity: 0 }}
               onClick={() => setShowAddModal(false)}
               className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              className="relative w-full max-w-lg bg-[#0f0f0f] rounded-t-[32px] sm:rounded-[32px] border border-white/10 p-8 shadow-2xl"
            >
              <div className="w-12 h-1 bg-white/10 rounded-full mx-auto mb-8 sm:hidden" />
              <h2 className="text-2xl font-bold mb-8">Nouvelle transaction</h2>
              
              <AddTransactionForm 
                onAdd={handleAddTransaction} 
                onCancel={() => setShowAddModal(false)} 
                currency={currentDevise.symbol}
                categories={categories}
              />
            </motion.div>
          </div>
        )}
        {showAddRecurringModal && (
          <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center p-0 sm:p-4">
            <motion.div 
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               exit={{ opacity: 0 }}
               onClick={() => setShowAddRecurringModal(false)}
               className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              className="relative w-full max-w-lg bg-[#0f0f0f] rounded-t-[32px] sm:rounded-[32px] border border-white/10 p-8 shadow-2xl"
            >
              <div className="w-12 h-1 bg-white/10 rounded-full mx-auto mb-8 sm:hidden" />
              <h2 className="text-2xl font-bold mb-8">Nouveau Récurrent</h2>
              
              <AddRecurringForm 
                onAdd={handleCreateRecurring} 
                onCancel={() => setShowAddRecurringModal(false)} 
                currency={currentDevise.symbol}
                categories={categories}
              />
            </motion.div>
          </div>
        )}
        {showCategoryManager && (
          <CategoryManager 
            categories={categories} 
            onClose={() => { setShowCategoryManager(false); setSelectedCategoryForEdit(null); }}
            onSave={(updated) => setCategories(updated)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

const NavButton = ({ active, onClick, icon, label }: any) => (
  <button 
    onClick={onClick}
    className={`flex flex-col items-center gap-1 transition-all flex-1 py-1
      ${active ? 'text-emerald-400' : 'text-gray-500'}
    `}
  >
    {React.cloneElement(icon, { className: `w-6 h-6 ${active ? 'fill-emerald-400/10' : ''}` })}
    <span className="text-[10px] font-bold uppercase tracking-widest">{label}</span>
  </button>
);

const RecurringEditor = ({ payment, categories, onClose, onSave, onDelete }: { payment: RecurringPayment, categories: Category[], onClose: () => void, onSave: (p: RecurringPayment) => void, onDelete: (id: string) => void }) => {
  const [formData, setFormData] = useState<RecurringPayment>(payment);

  return (
    <motion.div 
      initial={{ y: '100%' }}
      animate={{ y: 0 }}
      exit={{ y: '100%' }}
      className="absolute inset-0 bg-[#0f0f0f] z-[80] flex flex-col"
    >
      <header className="h-16 border-b border-gray-800 px-6 flex items-center justify-between">
        <button onClick={onClose} className="p-2"><X className="w-6 h-6" /></button>
        <h2 className="text-lg font-bold">Paiement Récurrent</h2>
        <button onClick={() => onSave(formData)} className="text-emerald-500 font-bold p-2">Sauver</button>
      </header>

      <div className="flex-1 overflow-y-auto p-8 space-y-8">
        <div className="space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Description</label>
            <input 
              type="text" 
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              className="w-full bg-white/5 border border-gray-800 rounded-2xl p-5 font-bold outline-none focus:border-emerald-500 transition-all"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Montant</label>
              <input 
                type="number" 
                value={formData.amount}
                onChange={(e) => setFormData(prev => ({ ...prev, amount: Number(e.target.value) }))}
                className="w-full bg-white/5 border border-gray-800 rounded-2xl p-5 font-bold outline-none focus:border-emerald-500 transition-all"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Jour du mois</label>
              <input 
                type="number" 
                min="1" 
                max="31"
                value={formData.dayOfMonth}
                onChange={(e) => setFormData(prev => ({ ...prev, dayOfMonth: Number(e.target.value) }))}
                className="w-full bg-white/5 border border-gray-800 rounded-2xl p-5 font-bold outline-none focus:border-emerald-500 transition-all"
              />
            </div>
          </div>

          <div className="space-y-4 pt-4 border-t border-gray-800">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold">Rappel de paiement</h3>
                <p className="text-xs text-gray-500">Avertir avant la date d'échéance</p>
              </div>
              <div className="flex items-center gap-2">
                <input 
                  type="number" 
                  placeholder="0"
                  min="0"
                  max="10"
                  value={formData.reminderDaysBefore || ''}
                  onChange={(e) => setFormData(prev => ({ ...prev, reminderDaysBefore: e.target.value ? Number(e.target.value) : undefined }))}
                  className="w-16 bg-white/5 border border-gray-800 rounded-xl p-3 text-center font-bold outline-none focus:border-emerald-500"
                />
                <span className="text-[10px] text-gray-500 font-bold uppercase">Jours avant</span>
              </div>
            </div>
          </div>
        </div>

        <button 
          onClick={() => onDelete(payment.id)}
          className="w-full mt-12 p-5 rounded-2xl bg-red-500/5 text-red-500 border border-red-500/20 font-bold flex items-center justify-center gap-2 hover:bg-red-500/10 transition-all"
        >
          <Trash2 className="w-5 h-5" />
          <span>Supprimer Récurrent</span>
        </button>
      </div>
    </motion.div>
  );
};

const CategoryManager = ({ categories, onClose, onSave }: { categories: Category[], onClose: () => void, onSave: (cats: Category[]) => void }) => {
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  return (
    <motion.div 
      initial={{ opacity: 0, x: '100%' }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: '100%' }}
      className="fixed inset-0 bg-[#0a0a0a] z-[70] flex flex-col"
    >
      <header className="h-16 border-b border-gray-800 px-6 flex items-center justify-between bg-[#1f2937]">
        <h2 className="text-xl font-bold">Catégories</h2>
        <button onClick={onClose} className="p-2 bg-white/5 rounded-xl"><X className="w-6 h-6" /></button>
      </header>

      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        <div className="space-y-3">
          {categories.map(cat => (
            <div 
              key={cat.id} 
              onClick={() => setEditingCategory(cat)}
              className="bg-[#1f2937] border border-gray-800 p-4 rounded-2xl flex items-center justify-between cursor-pointer hover:border-emerald-500/30 transition-all"
            >
              <div className="flex items-center gap-4">
                <div 
                  className="w-12 h-12 rounded-xl bg-gray-900 flex items-center justify-center border border-gray-800"
                  style={{ color: cat.color }}
                >
                  <IconRenderer name={cat.icon} className="w-6 h-6" />
                </div>
                <div>
                  <p className="font-bold">{cat.name}</p>
                  <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">{cat.type === CategoryType.INCOME ? 'Revenu' : 'Dépense'}</p>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-gray-600" />
            </div>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {editingCategory && (
          <CategoryEditor 
            category={editingCategory} 
            onClose={() => setEditingCategory(null)}
            onSave={(updated) => {
              onSave(categories.map(c => c.id === updated.id ? updated : c));
              setEditingCategory(null);
            }}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
};

const CategoryEditor = ({ category, onClose, onSave }: { category: Category, onClose: () => void, onSave: (cat: Category) => void }) => {
  const [formData, setFormData] = useState(category);
  const [showIconPicker, setShowIconPicker] = useState(false);

  return (
    <motion.div 
      initial={{ y: '100%' }}
      animate={{ y: 0 }}
      exit={{ y: '100%' }}
      className="absolute inset-0 bg-[#0f0f0f] z-[80] flex flex-col"
    >
      <header className="h-16 border-b border-gray-800 px-6 flex items-center justify-between">
        <button onClick={onClose} className="p-2"><X className="w-6 h-6" /></button>
        <h2 className="text-lg font-bold">Modifier {category.name}</h2>
        <button onClick={() => onSave(formData)} className="text-emerald-500 font-bold p-2">Sauver</button>
      </header>

      <div className="flex-1 overflow-y-auto p-8 space-y-8">
        <div className="flex flex-col items-center gap-4">
          <div 
            onClick={() => setShowIconPicker(true)}
            className="w-24 h-24 rounded-3xl bg-gray-900 border-2 border-gray-800 flex items-center justify-center cursor-pointer hover:border-emerald-500 transition-all shadow-2xl shadow-emerald-500/10"
            style={{ color: formData.color }}
          >
            <IconRenderer name={formData.icon} className="w-10 h-10" />
            <div className="absolute translate-y-10 translate-x-10 bg-emerald-500 p-1.5 rounded-full border-4 border-[#0f0f0f]">
              <ALL_ICONS.Edit className="w-3 h-3 text-gray-900" />
            </div>
          </div>
          <p className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">Appuyez pour changer l'icône</p>
        </div>

        <div className="space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Nom de la catégorie</label>
            <input 
              type="text" 
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              className="w-full bg-white/5 border border-gray-800 rounded-2xl p-5 font-bold outline-none focus:border-emerald-500 transition-all"
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Couleur</label>
            <div className="flex flex-wrap gap-3">
              {['#22c55e', '#10b981', '#059669', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'].map(c => (
                <div 
                  key={c}
                  onClick={() => setFormData(prev => ({ ...prev, color: c }))}
                  className={`w-10 h-10 rounded-full cursor-pointer transition-all border-4 ${formData.color === c ? 'border-white scale-110' : 'border-transparent'}`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {showIconPicker && (
          <div className="absolute inset-0 bg-[#0a0a0a] z-[90] p-8 overflow-y-auto">
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-xl font-bold">Choisir une icône</h3>
              <button onClick={() => setShowIconPicker(false)}><X className="w-6 h-6" /></button>
            </div>
            <div className="space-y-8">
              {Object.entries(ICON_LIBRARY).map(([group, icons]) => (
                <div key={group} className="space-y-4">
                  <h4 className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">{group}</h4>
                  <div className="grid grid-cols-4 gap-4">
                    {icons.map((Icon: any, idx) => {
                       const iconName = Object.keys(ALL_ICONS).find(key => (ALL_ICONS as any)[key] === Icon);
                       return (
                        <div 
                          key={idx}
                          onClick={() => {
                            if (iconName) setFormData(prev => ({ ...prev, icon: iconName as any }));
                            setShowIconPicker(false);
                          }}
                          className={`aspect-square rounded-2xl bg-gray-900 flex items-center justify-center hover:bg-emerald-500/10 cursor-pointer border border-gray-800 transition-all ${formData.icon === iconName ? 'border-emerald-500 scale-105' : ''}`}
                        >
                          <Icon className="w-6 h-6" />
                        </div>
                       );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

const AddRecurringForm = ({ onAdd, onCancel, currency, categories }: any) => {
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [dayOfMonth, setDayOfMonth] = useState('1');
  const [reminderDaysBefore, setReminderDaysBefore] = useState('3');
  const [type, setType] = useState(CategoryType.EXPENSE);
  const [categoryId, setCategoryId] = useState(categories.filter((c: any) => c.type === CategoryType.EXPENSE)[0]?.id);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || !description) return;
    onAdd({ 
      amount: Number(amount), 
      description, 
      dayOfMonth: Number(dayOfMonth), 
      reminderDaysBefore: Number(reminderDaysBefore),
      type,
      categoryId 
    });
    onCancel();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex gap-2 p-1 bg-white/5 rounded-2xl overflow-hidden">
        <button 
          type="button" 
          onClick={() => setType(CategoryType.EXPENSE)}
          className={`flex-1 py-3 text-sm font-bold rounded-xl transition-all ${type === CategoryType.EXPENSE ? 'bg-white/10 text-white' : 'text-gray-500'}`}
        >
          DÉPENSE
        </button>
        <button 
          type="button" 
          onClick={() => setType(CategoryType.INCOME)}
          className={`flex-1 py-3 text-sm font-bold rounded-xl transition-all ${type === CategoryType.INCOME ? 'bg-emerald-500 text-black' : 'text-gray-500'}`}
        >
          REVENU
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1">Montant ({currency})</label>
          <input 
            type="number" 
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full bg-white/5 border border-gray-800 rounded-xl p-4 text-sm font-bold"
            placeholder="0.00"
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1">Jour du mois</label>
          <input 
            type="number" 
            min="1" 
            max="31"
            value={dayOfMonth}
            onChange={(e) => setDayOfMonth(e.target.value)}
            className="w-full bg-white/5 border border-gray-800 rounded-xl p-4 text-sm font-bold"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1">Description</label>
        <input 
          type="text" 
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full bg-white/5 border border-gray-800 rounded-xl p-4 text-sm font-bold"
          placeholder="Loyer, Netflix..."
        />
      </div>

      <div className="space-y-1.5">
        <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1">Rappel (jours avant)</label>
        <input 
          type="number" 
          min="0" 
          max="10"
          value={reminderDaysBefore}
          onChange={(e) => setReminderDaysBefore(e.target.value)}
          className="w-full bg-white/5 border border-gray-800 rounded-xl p-4 text-sm font-bold"
        />
      </div>

      <div className="flex gap-3 pt-4">
        <button type="button" onClick={onCancel} className="flex-1 py-4 text-gray-500 font-bold">Annuler</button>
        <button type="submit" className="flex-1 py-4 bg-emerald-500 text-black rounded-xl font-bold uppercase tracking-widest">Ajouter</button>
      </div>
    </form>
  );
};

const AddTransactionForm = ({ onAdd, onCancel, currency, categories }: any) => {
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState(CategoryType.EXPENSE);
  const [categoryId, setCategoryId] = useState(categories.filter((c: any) => c.type === CategoryType.EXPENSE)[0]?.id);

  useEffect(() => {
    setCategoryId(categories.filter((c: any) => c.type === type)[0]?.id);
  }, [type, categories]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount) return;
    onAdd({ amount, description, type, categoryId });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex gap-2 p-1 bg-white/5 rounded-2xl overflow-hidden">
        <button 
          type="button" 
          onClick={() => setType(CategoryType.EXPENSE)}
          className={`flex-1 py-3 text-sm font-bold rounded-xl transition-all ${type === CategoryType.EXPENSE ? 'bg-white/10 text-white shadow-sm' : 'text-gray-500'}`}
        >
          DÉPENSE
        </button>
        <button 
          type="button" 
          onClick={() => setType(CategoryType.INCOME)}
          className={`flex-1 py-3 text-sm font-bold rounded-xl transition-all ${type === CategoryType.INCOME ? 'bg-emerald-500 text-black shadow-lg shadow-emerald-500/20' : 'text-gray-500'}`}
        >
          REVENU
        </button>
      </div>

      <div className="relative">
        <span className="absolute left-6 top-1/2 -translate-y-1/2 text-3xl font-black text-gray-500">{currency}</span>
        <input 
          autoFocus
          type="number" 
          placeholder="0.00"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="w-full bg-white/5 border-2 border-white/5 focus:border-emerald-500/50 rounded-3xl py-10 px-16 text-5xl font-black text-center outline-none transition-all placeholder:text-gray-800"
        />
      </div>

      <div className="grid grid-cols-1 gap-4">
        <div className="space-y-2">
          <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1">Catégorie</label>
          <div className="grid grid-cols-3 gap-2 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
            {categories.filter((c: any) => c.type === type).map((c: any) => (
              <div 
                key={c.id}
                onClick={() => setCategoryId(c.id)}
                className={`flex flex-col items-center gap-2 p-3 rounded-2xl border-2 transition-all cursor-pointer ${categoryId === c.id ? 'bg-emerald-500/10 border-emerald-500' : 'bg-white/5 border-transparent opacity-60'}`}
              >
                <div style={{ color: c.color }}>
                  <IconRenderer name={c.icon} className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-bold truncate w-full text-center">{c.name}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="space-y-1.5">
          <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1">Note / Description</label>
          <input 
            type="text" 
            placeholder="Achat, Loyer, Bonus..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full bg-white/5 border-2 border-white/5 rounded-2xl p-4 text-sm font-bold outline-none focus:border-emerald-500/50"
          />
        </div>
      </div>

      <div className="flex gap-3 pt-4">
        <button 
          type="button" 
          onClick={onCancel}
          className="flex-1 py-5 text-sm font-bold text-gray-500 hover:text-white transition-colors"
        >
          Annuler
        </button>
        <button 
          type="submit"
          className="flex-1 py-5 bg-emerald-500 text-black text-sm font-black rounded-[24px] shadow-2xl shadow-emerald-500/40 hover:scale-[1.02] active:scale-95 transition-all"
        >
          ENREGISTRER
        </button>
      </div>
    </form>
  );
};
