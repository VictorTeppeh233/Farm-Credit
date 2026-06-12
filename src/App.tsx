import React, { useState, useEffect } from 'react';
import { Profile, Transaction } from './types';
import { INITIAL_PROFILES, INITIAL_TRANSACTIONS } from './mockData';
import OfflineAlert from './components/OfflineAlert';
import OnboardingView from './components/OnboardingView';
import LedgerInputView from './components/LedgerInputView';
import AdminApprovalView from './components/AdminApprovalView';
import PassportGeneratorView from './components/PassportGeneratorView';
import { Sprout, UserPlus, ClipboardList, ShieldAlert, Award, RefreshCw, AlertCircle, CheckCircle, Wifi, Menu, X } from 'lucide-react';

export default function App() {
  // 1. Core State
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [selectedFarmerId, setSelectedFarmerId] = useState<string>('');
  
  // Tab Management
  const [activeTab, setActiveTab] = useState<'onboarding' | 'ledger' | 'admin' | 'passport'>('ledger');

  // Offline Simulation
  const [isSimulatedOffline, setIsSimulatedOffline] = useState(false);
  const [offlineQueue, setOfflineQueue] = useState<Omit<Transaction, 'id' | 'status'>[]>([]);
  
  // Alerts / Toasts
  const [toastMessage, setToastMessage] = useState<{ type: 'success' | 'info'; text: string } | null>(null);

  // Mobile Menu Navigation
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // 2. Initialize from localStorage or fallback to Mock Data
  useEffect(() => {
    const savedProfiles = localStorage.getItem('agri_fintech_profiles');
    const savedTransactions = localStorage.getItem('agri_fintech_transactions');
    const savedQueue = localStorage.getItem('agri_fintech_offline_queue');

    let loadedProfiles = INITIAL_PROFILES;
    if (savedProfiles) {
      try {
        loadedProfiles = JSON.parse(savedProfiles);
      } catch (e) {
        console.error("Error reading profiles from cache, reverting to mock", e);
      }
    } else {
      localStorage.setItem('agri_fintech_profiles', JSON.stringify(INITIAL_PROFILES));
    }

    let loadedTxs = INITIAL_TRANSACTIONS;
    if (savedTransactions) {
      try {
        loadedTxs = JSON.parse(savedTransactions);
      } catch (e) {
        console.error("Error reading transactions from cache, reverting to mock", e);
      }
    } else {
      localStorage.setItem('agri_fintech_transactions', JSON.stringify(INITIAL_TRANSACTIONS));
    }

    let loadedQueue: Omit<Transaction, 'id' | 'status'>[] = [];
    if (savedQueue) {
      try {
        loadedQueue = JSON.parse(savedQueue);
      } catch (e) {
        console.error("Error reading offline queue", e);
      }
    }

    setProfiles(loadedProfiles);
    setTransactions(loadedTxs);
    setOfflineQueue(loadedQueue);

    // Default to the first farmer in list
    if (loadedProfiles.length > 0) {
      setSelectedFarmerId(loadedProfiles[0].id);
    }
  }, []);

  // 3. Flush Offline Queue when user reconnects
  useEffect(() => {
    if (!isSimulatedOffline && offlineQueue.length > 0) {
      // Reconnect! Flush all items to Pending in the central transactions block
      const newTransactions = [...transactions];
      
      offlineQueue.forEach((qTx) => {
        const id = `tx-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;
        newTransactions.push({
          ...qTx,
          id,
          status: 'Pending',
        });
      });

      setTransactions(newTransactions);
      localStorage.setItem('agri_fintech_transactions', JSON.stringify(newTransactions));
      
      // Clear offline queue
      setOfflineQueue([]);
      localStorage.removeItem('agri_fintech_offline_queue');

      // Trigger success alert toast
      setToastMessage({
        type: 'success',
        text: `Connected! ${offlineQueue.length} locally queued transactions have been uploaded and saved.`,
      });

      // Clear toast
      setTimeout(() => setToastMessage(null), 7000);
    }
  }, [isSimulatedOffline, offlineQueue, transactions]);

  // 4. Persistence wrappers
  const saveProfilesState = (newProfiles: Profile[]) => {
    setProfiles(newProfiles);
    localStorage.setItem('agri_fintech_profiles', JSON.stringify(newProfiles));
  };

  const saveTransactionsState = (newTxs: Transaction[]) => {
    setTransactions(newTxs);
    localStorage.setItem('agri_fintech_transactions', JSON.stringify(newTxs));
  };

  const saveQueueState = (newQueue: Omit<Transaction, 'id' | 'status'>[]) => {
    setOfflineQueue(newQueue);
    localStorage.setItem('agri_fintech_offline_queue', JSON.stringify(newQueue));
  };

  // 5. Database Actions
  // Onboard Farmer
  const handleRegisterFarmer = (newProfile: Profile) => {
    const updatedProfiles = [...profiles, newProfile];
    saveProfilesState(updatedProfiles);
    setSelectedFarmerId(newProfile.id); // set active selection to newly registered farmer
    triggerToast('success', `Created financial portal profile for ${newProfile.full_name}.`);
  };

  // Log transaction
  const handleAddTransaction = (newTx: Omit<Transaction, 'id' | 'status'>) => {
    if (isSimulatedOffline) {
      // offline mode! Queue it up
      const updatedQueue = [...offlineQueue, newTx];
      saveQueueState(updatedQueue);
      triggerToast('info', 'Device offline. Transaction queued in buffer memory.');
    } else {
      // online mode! Direct pending insert
      const id = `tx-user-${Date.now()}`;
      const updatedTxs = [
        ...transactions,
        {
          ...newTx,
          id,
          status: 'Pending' as const,
        },
      ];
      saveTransactionsState(updatedTxs);
      triggerToast('success', 'Transaction successfully logged. Awaiting Spot-Check Audit Verification.');
    }
  };

  // Toggle/Approve status in Spot Checker
  const handleToggleVerifyTransaction = (txId: string) => {
    const updatedTxs = transactions.map((tx) => {
      if (tx.id === txId) {
        const nextStatus = tx.status === 'Verified' ? 'Pending' : 'Verified';
        return {
          ...tx,
          status: nextStatus as 'Pending' | 'Verified',
        };
      }
      return tx;
    });

    saveTransactionsState(updatedTxs);
    const targetTx = transactions.find((t) => t.id === txId);
    if (targetTx) {
      const isApprovedNow = targetTx.status === 'Pending';
      triggerToast(
        'success',
        isApprovedNow
          ? `Cleared validation for reference ${targetTx.momo_transaction_id}. Score increased.`
          : `Reverted verification for transaction ${targetTx.momo_transaction_id}.`
      );
    }
  };

  // Delete transaction
  const handleDeleteTransaction = (txId: string) => {
    const updatedTxs = transactions.filter((tx) => tx.id !== txId);
    saveTransactionsState(updatedTxs);
    triggerToast('success', 'Sales entry permanently removed from database.');
  };

  // Reset to static mock setup
  const handleResetSystemDB = () => {
    if (confirm('Verify: Reset state to default sample Ghanaian farmers? Current registrations and queued items will clear.')) {
      localStorage.setItem('agri_fintech_profiles', JSON.stringify(INITIAL_PROFILES));
      localStorage.setItem('agri_fintech_transactions', JSON.stringify(INITIAL_TRANSACTIONS));
      localStorage.removeItem('agri_fintech_offline_queue');

      setProfiles(INITIAL_PROFILES);
      setTransactions(INITIAL_TRANSACTIONS);
      setOfflineQueue([]);
      
      if (INITIAL_PROFILES.length > 0) {
        setSelectedFarmerId(INITIAL_PROFILES[0].id);
      }

      triggerToast('success', 'System State fully reset to default Ghanaian Farmers demo catalog.');
    }
  };

  const triggerToast = (type: 'success' | 'info', text: string) => {
    setToastMessage({ type, text });
    setTimeout(() => setToastMessage(null), 5000);
  };

  // 5. Active Profile and stats calculation for upper dashboard metrics
  const activeFarmer = profiles.find((p) => p.id === selectedFarmerId) || profiles[0];
  const activeFarmerTransactions = activeFarmer ? transactions.filter((t) => t.farmer_id === activeFarmer.id) : [];
  const verifiedTransactions = activeFarmerTransactions.filter((t) => t.status === 'Verified');

  const activeFarmerTotalRevenue = verifiedTransactions.reduce((sum, t) => sum + t.total_value_ghs, 0);
  const activeFarmerTotalBags = verifiedTransactions.reduce((sum, t) => sum + t.quantity_bags, 0);
  const activeFarmerDataIntegrity = activeFarmerTransactions.length > 0
    ? Math.round((verifiedTransactions.length / activeFarmerTransactions.length) * 100)
    : 0;

  const activeFarmerInitials = activeFarmer
    ? activeFarmer.full_name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .substring(0, 2)
        .toUpperCase()
    : 'FI';

  return (
    <div className="min-h-screen bg-[#F9FAF9] text-stone-900 flex flex-col md:flex-row font-sans antialiased">
      {/* SECTION A: DESKTOP SLEEK SIDEBAR - LEFT */}
      <aside className="hidden md:flex flex-col w-64 bg-emerald-950 text-white shrink-0 border-r border-emerald-900 select-none relative z-10">
        {/* Sidebar Header */}
        <div className="p-6 flex items-center gap-3 border-b border-emerald-900/50">
          <div className="w-8 h-8 bg-emerald-400 rounded-lg flex items-center justify-center font-bold text-emerald-950 shrink-0 shadow-sm shadow-emerald-400/20">
            <Sprout className="w-4.5 h-4.5" />
          </div>
          <div>
            <span className="font-bold text-base tracking-tight text-emerald-50 block leading-tight">AgriGrow</span>
            <span className="font-mono text-[9px] text-emerald-400 font-bold uppercase tracking-widest block">Ghana FinTech</span>
          </div>
        </div>

        {/* Desktop Sidebar Navigation List */}
        <nav className="flex-1 px-3 py-6 space-y-1.5" id="main-navigation-sidebar">
          {/* Item 1 */}
          <button
            onClick={() => setActiveTab('ledger')}
            className={`w-full flex items-center px-4 py-3 rounded-xl text-left text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
              activeTab === 'ledger'
                ? 'bg-emerald-800 text-emerald-50 shadow-inner'
                : 'hover:bg-emerald-900/40 text-emerald-300 hover:text-emerald-100'
            }`}
          >
            <span className="mr-3 opacity-60 font-mono text-xs font-normal">01.</span>
            Sales Ledger
          </button>

          {/* Item 2 */}
          <button
            onClick={() => setActiveTab('onboarding')}
            className={`w-full flex items-center px-4 py-3 rounded-xl text-left text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
              activeTab === 'onboarding'
                ? 'bg-emerald-800 text-emerald-50 shadow-inner'
                : 'hover:bg-emerald-900/40 text-emerald-300 hover:text-emerald-100'
            }`}
          >
            <span className="mr-3 opacity-60 font-mono text-xs font-normal">02.</span>
            Enroll Farmer
          </button>

          {/* Item 3 */}
          <button
            onClick={() => setActiveTab('admin')}
            className={`w-full flex items-center px-4 py-3 rounded-xl text-left text-xs sm:text-sm font-semibold transition-all cursor-pointer relative ${
              activeTab === 'admin'
                ? 'bg-emerald-800 text-emerald-50 shadow-inner'
                : 'hover:bg-emerald-900/40 text-emerald-300 hover:text-emerald-100'
            }`}
          >
            <span className="mr-3 opacity-60 font-mono text-xs font-normal">03.</span>
            Auditor Verify
            {transactions.filter((t) => t.status === 'Pending').length > 0 && (
              <span className="ml-auto bg-amber-500 text-amber-950 text-[10px] font-black w-5 h-5 rounded-full flex items-center justify-center font-mono shrink-0 shadow-sm shadow-amber-500/20 animate-pulse">
                {transactions.filter((t) => t.status === 'Pending').length}
              </span>
            )}
          </button>

          {/* Item 4 */}
          <button
            onClick={() => setActiveTab('passport')}
            className={`w-full flex items-center px-4 py-3 rounded-xl text-left text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
              activeTab === 'passport'
                ? 'bg-emerald-800 text-emerald-50 shadow-inner'
                : 'hover:bg-emerald-900/40 text-emerald-300 hover:text-emerald-100'
            }`}
          >
            <span className="mr-3 opacity-60 font-mono text-xs font-normal">04.</span>
            Credit Passport
          </button>
        </nav>

        {/* Sidebar Footer Showing Profile Info */}
        {activeFarmer && (
          <div className="p-4 m-3 bg-emerald-900/30 border border-emerald-800/40 rounded-2xl">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-emerald-700 border border-emerald-400/40 flex items-center justify-center font-bold text-emerald-50 text-xs shrink-0 select-none">
                {activeFarmerInitials}
              </div>
              <div className="text-xs overflow-hidden leading-tight">
                <p className="font-semibold text-emerald-50 truncate">{activeFarmer.full_name}</p>
                <p className="opacity-75 text-emerald-400 text-[10px] truncate">{activeFarmer.region} Region</p>
              </div>
            </div>
          </div>
        )}
      </aside>

      {/* SECTION B: MOBILE UPPER BANNER */}
      <div className="md:hidden bg-emerald-950 text-white p-4 flex flex-col border-b border-emerald-900 relative z-20">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 bg-emerald-400 rounded-lg flex items-center justify-center font-bold text-emerald-950 shrink-0">
              <Sprout className="w-4 h-4" />
            </div>
            <div>
              <span className="font-bold text-sm tracking-tight text-white block">AgriGrow</span>
              <span className="text-[8px] text-emerald-400 font-bold uppercase tracking-wider block">Ghana Card Auth</span>
            </div>
          </div>

          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-1 px-2.5 bg-emerald-900 hover:bg-emerald-850 border border-emerald-800 rounded-lg text-xs font-bold text-emerald-200 transition-all flex items-center gap-1.5 cursor-pointer"
          >
            {isMobileMenuOpen ? <X className="w-3.5 h-3.5" /> : <Menu className="w-3.5 h-3.5" />}
            Menu
          </button>
        </div>

        {/* Mobile Navigation Dropdown Link Panel */}
        {isMobileMenuOpen && (
          <div className="mt-4 space-y-1.5 border-t border-emerald-900/60 pt-3 animate-fade-in">
            <button
              onClick={() => {
                setActiveTab('ledger');
                setIsMobileMenuOpen(false);
              }}
              className={`w-full flex items-center px-4 py-2.5 rounded-lg text-left text-xs font-semibold ${
                activeTab === 'ledger' ? 'bg-emerald-800 text-white' : 'text-emerald-300 bg-transparent'
              }`}
            >
              <span className="mr-2 opacity-50 font-mono">01.</span> Sales Ledger
            </button>
            <button
              onClick={() => {
                setActiveTab('onboarding');
                setIsMobileMenuOpen(false);
              }}
              className={`w-full flex items-center px-4 py-2.5 rounded-lg text-left text-xs font-semibold ${
                activeTab === 'onboarding' ? 'bg-emerald-800 text-white' : 'text-emerald-300 bg-transparent'
              }`}
            >
              <span className="mr-2 opacity-50 font-mono">02.</span> Enroll Farmer
            </button>
            <button
              onClick={() => {
                setActiveTab('admin');
                setIsMobileMenuOpen(false);
              }}
              className={`w-full flex items-center px-4 py-2.5 rounded-lg text-left text-xs font-semibold ${
                activeTab === 'admin' ? 'bg-emerald-800 text-white' : 'text-emerald-300 bg-transparent'
              }`}
            >
              <span className="mr-2 opacity-50 font-mono">03.</span> Auditor Verify
              {transactions.filter((t) => t.status === 'Pending').length > 0 && (
                <span className="ml-auto bg-amber-500 text-amber-950 text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center font-mono">
                  {transactions.filter((t) => t.status === 'Pending').length}
                </span>
              )}
            </button>
            <button
              onClick={() => {
                setActiveTab('passport');
                setIsMobileMenuOpen(false);
              }}
              className={`w-full flex items-center px-4 py-2.5 rounded-lg text-left text-xs font-semibold ${
                activeTab === 'passport' ? 'bg-emerald-800 text-white' : 'text-emerald-300 bg-transparent'
              }`}
            >
              <span className="mr-2 opacity-50 font-mono">04.</span> Bank Passport
            </button>
          </div>
        )}
      </div>

      {/* SECTION C: MAIN AREA CONTAINER */}
      <main className="flex-1 flex flex-col min-w-0 md:h-screen md:overflow-y-auto">
        {/* 1. Offline Alert Tracker bar */}
        <OfflineAlert
          isSimulatedOffline={isSimulatedOffline}
          setIsSimulatedOffline={setIsSimulatedOffline}
        />

        {/* 2. Top Header Bar */}
        <header className="h-20 bg-white border-b border-emerald-100 px-6 sm:px-8 flex items-center justify-between shrink-0">
          <div>
            <h1 className="text-lg sm:text-2xl font-bold text-emerald-950">
              {activeTab === 'ledger' && 'Sales Transaction Ledger'}
              {activeTab === 'onboarding' && 'Enrollment Portal'}
              {activeTab === 'admin' && 'Auditor Spotcheck'}
              {activeTab === 'passport' && 'Bank Credit Passport'}
            </h1>
            <p className="text-[10px] text-stone-500 uppercase tracking-widest font-bold mt-0.5">
              System Status:{' '}
              <span className="text-emerald-600 font-semibold">● Synchronized (Offline Queue Ready)</span>
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              id="reset-state-btn"
              onClick={handleResetSystemDB}
              className="flex items-center gap-1.5 px-4 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-full text-xs font-semibold transition-all cursor-pointer active:scale-95"
              title="Reset Application Database to initial state"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Reset Demo
            </button>
          </div>
        </header>

        {/* 3. Main Interior Space with Custom scroll padding */}
        <div className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
          {/* Toast Warning Popup banner wrapper */}
          {toastMessage && (
            <div
              id="global-toast"
              className={`p-4 rounded-xl shadow-lg border flex items-center gap-3 animate-fade-in relative transition-all ${
                toastMessage.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                  : 'bg-amber-50 border-amber-200 text-amber-950'
              }`}
            >
              {toastMessage.type === 'success' ? (
                <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
              ) : (
                <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
              )}
              <p className="text-xs sm:text-sm font-semibold">{toastMessage.text}</p>
              <button
                onClick={() => setToastMessage(null)}
                className="absolute right-3.5 top-3.5 text-stone-400 hover:text-stone-700 font-bold text-xs cursor-pointer"
              >
                ✕
              </button>
            </div>
          )}

          {/* 4. SLEEK HIGH-END USER METRICS BENTO FOR ACTIVE PROFILE */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {/* Total Revenue */}
            <div className="bg-white border border-emerald-100/60 p-5 rounded-2xl shadow-xs hover:shadow-xs transition">
              <p className="text-[10px] font-bold text-emerald-800/60 uppercase tracking-widest">Total Revenue (GHS)</p>
              <h3 className="text-2xl sm:text-3xl font-black text-emerald-950 mt-1">
                GH₵{' '}
                {activeFarmerTotalRevenue.toLocaleString('en-US', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </h3>
              <span className="text-[10px] text-stone-400 mt-1.5 block">Verified credit reserves</span>
            </div>

            {/* Verified Yield */}
            <div className="bg-white border border-emerald-100/60 p-5 rounded-2xl shadow-xs hover:shadow-xs transition">
              <p className="text-[10px] font-bold text-emerald-800/60 uppercase tracking-widest">Verified Yield</p>
              <h3 className="text-2xl sm:text-3xl font-black text-emerald-950 mt-1">
                {activeFarmerTotalBags}{' '}
                <span className="text-xs sm:text-sm font-semibold text-stone-400 italic">Bags</span>
              </h3>
              <span className="text-[10px] text-stone-400 mt-1.5 block">
                Primary crop: {activeFarmer?.crop_type || 'Cocoa'}
              </span>
            </div>

            {/* Data Integrity */}
            <div className="bg-white border border-emerald-100/60 p-5 rounded-2xl shadow-xs hover:shadow-xs transition">
              <p className="text-[10px] font-bold text-emerald-800/60 uppercase tracking-widest">Data Integrity Score</p>
              <h3
                className={`text-2xl sm:text-3xl font-black mt-1 ${
                  activeFarmerDataIntegrity >= 80 ? 'text-emerald-600' : 'text-amber-600'
                }`}
              >
                {activeFarmerDataIntegrity}%
              </h3>
              <span className="text-[10px] text-stone-400 mt-1.5 block">
                Awaiting: {activeFarmerTransactions.filter((t) => t.status === 'Pending').length} pending
              </span>
            </div>

            {/* Identity Badge */}
            <div className="bg-emerald-50/40 border border-emerald-100 p-5 rounded-2xl flex flex-col justify-between">
              <div>
                <p className="text-[10px] font-bold text-emerald-800 uppercase tracking-widest">Ghana Card ID</p>
                <span className="text-xs font-mono font-bold text-emerald-900 block mt-1.5 truncate">
                  {activeFarmer?.ghana_card_number || 'PENDING ONBOARD'}
                </span>
              </div>
              <span className="inline-flex items-center gap-1 text-[9px] font-bold text-emerald-800 mt-2.5 uppercase tracking-wide">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                Biometrics Bound
              </span>
            </div>
          </div>

          {/* 5. ACTIVE TAB VIEW CONTAINER */}
          <div className="bg-white rounded-3xl border border-emerald-100/60 shadow-xs p-1.5 sm:p-2 animate-fade-in">
            <div className="p-4 sm:p-6 text-stone-900">
              {activeTab === 'onboarding' && (
                <OnboardingView
                  onRegisterFarmer={handleRegisterFarmer}
                  isOffline={isSimulatedOffline}
                />
              )}

              {activeTab === 'ledger' && (
                <LedgerInputView
                  profiles={profiles}
                  transactions={transactions}
                  selectedFarmerId={selectedFarmerId}
                  setSelectedFarmerId={setSelectedFarmerId}
                  onAddTransaction={handleAddTransaction}
                  isOffline={isSimulatedOffline}
                  offlineQueue={offlineQueue}
                />
              )}

              {activeTab === 'admin' && (
                <AdminApprovalView
                  profiles={profiles}
                  transactions={transactions}
                  onToggleVerifyTransaction={handleToggleVerifyTransaction}
                  onDeleteTransaction={handleDeleteTransaction}
                />
              )}

              {activeTab === 'passport' && (
                <PassportGeneratorView
                  profiles={profiles}
                  transactions={transactions}
                  selectedFarmerId={selectedFarmerId}
                  setSelectedFarmerId={setSelectedFarmerId}
                />
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="bg-stone-50 border-t border-stone-200 mt-auto py-6 px-4 shrink-0">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between text-stone-500 text-xs gap-4">
            <p className="text-center md:text-left">
              © 2026 Ghana Agriculture Cooperative Credit Scheme. Built with automated Ghana Card identity compliance checks.
            </p>
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5 text-emerald-800 font-semibold">
                <Wifi className="w-3.5 h-3.5" /> Local Sync Node Clear
              </span>
              <span>|</span>
              <span>Version 1.0 (MVP Release)</span>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}
