import React, { useState, useEffect } from 'react';
import { Profile, Transaction } from './types';
import { INITIAL_PROFILES, INITIAL_TRANSACTIONS } from './mockData';
import OfflineAlert from './components/OfflineAlert';
import OnboardingView from './components/OnboardingView';
import LedgerInputView from './components/LedgerInputView';
import AdminApprovalView from './components/AdminApprovalView';
import PassportGeneratorView from './components/PassportGeneratorView';
import { Sprout, UserPlus, ClipboardList, ShieldAlert, Award, RefreshCw, AlertCircle, CheckCircle, Wifi } from 'lucide-react';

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

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 flex flex-col antialiased">
      {/* 1. Offline Alert Tracker bar */}
      <OfflineAlert
        isSimulatedOffline={isSimulatedOffline}
        setIsSimulatedOffline={setIsSimulatedOffline}
      />

      {/* 2. Top Navigation header */}
      <header className="bg-emerald-900 text-white shadow-md py-4 px-4 sm:px-6 border-b border-emerald-950">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Logo & Headline */}
          <div className="flex items-center gap-3">
            <div className="bg-emerald-800 p-2.5 rounded-xl border border-emerald-700 shadow-sm flex items-center justify-center">
              <Sprout className="w-5.5 h-5.5 text-emerald-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight font-sans">Ghana Farmer Financial Passport</h1>
                <span className="bg-emerald-700/60 border border-emerald-600 font-mono text-[9px] text-emerald-200 uppercase font-bold py-0.5 px-2 rounded-full">
                  Ghana Card Auth MVP
                </span>
              </div>
              <p className="text-emerald-100/70 text-xs mt-0.5">
                Connecting smallholder farmers to banking institutions through mobile-wallet auditable cashflows.
              </p>
            </div>
          </div>

          {/* Quick Stats & Controls */}
          <div className="flex items-center gap-3.5 self-stretch md:self-auto justify-between md:justify-end">
            <div className="text-right text-xs">
              <span className="block text-emerald-300 font-semibold uppercase tracking-wider text-[9px]">Logged Farmers</span>
              <span className="font-bold text-sm text-stone-200">{profiles.length} Active Records</span>
            </div>

            <div className="h-8 w-px bg-emerald-800 hidden sm:block" />

            <button
              id="reset-state-btn"
              onClick={handleResetSystemDB}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-800 hover:bg-emerald-950 text-emerald-200 hover:text-white rounded-lg text-xs font-semibold cursor-pointer border border-emerald-700 transition"
              title="Reset Application Database to initial state"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Reset Demo
            </button>
          </div>
        </div>
      </header>

      {/* 3. Main Body */}
      <main className="flex-1 py-6 px-4 sm:px-6 max-w-7xl mx-auto w-full space-y-6">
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
              className="absolute right-3.5 top-3.5 text-stone-400 hover:text-stone-700 font-bold text-xs"
            >
              ✕
            </button>
          </div>
        )}

        {/* 4. Tab selection strip */}
        <div className="border-b border-stone-200 pb-px">
          <nav className="flex flex-wrap gap-2 -mb-px" aria-label="Tabs" id="main-navigation-tabs">
            {/* View B: Ledger */}
            <button
              type="button"
              id="nav-ledger"
              onClick={() => setActiveTab('ledger')}
              className={`py-3 px-4 flex items-center gap-2 border-b-2 font-semibold text-xs sm:text-sm cursor-pointer transition-all ${
                activeTab === 'ledger'
                  ? 'border-emerald-800 text-emerald-950 bg-emerald-50/20'
                  : 'border-transparent text-stone-500 hover:text-stone-900'
              }`}
            >
              <ClipboardList className="w-4.5 h-4.5" />
              1. Sales Transactions Ledger
            </button>

            {/* View A: Registration Onboarding */}
            <button
              type="button"
              id="nav-onboarding"
              onClick={() => setActiveTab('onboarding')}
              className={`py-3 px-4 flex items-center gap-2 border-b-2 font-semibold text-xs sm:text-sm cursor-pointer transition-all ${
                activeTab === 'onboarding'
                  ? 'border-emerald-800 text-emerald-950 bg-emerald-50/20'
                  : 'border-transparent text-stone-500 hover:text-stone-900'
              }`}
            >
              <UserPlus className="w-4.5 h-4.5" />
              2. Onboard Farmer Profile
            </button>

            {/* View C: Admin Approval */}
            <button
              type="button"
              id="nav-admin"
              onClick={() => setActiveTab('admin')}
              className={`py-3 px-4 flex items-center gap-2 border-b-2 font-semibold text-xs sm:text-sm cursor-pointer transition-all relative ${
                activeTab === 'admin'
                  ? 'border-emerald-800 text-emerald-950 bg-emerald-50/20'
                  : 'border-transparent text-stone-500 hover:text-stone-900'
              }`}
            >
              <ShieldAlert className="w-4.5 h-4.5" />
              3. Auditor Verify Dashboard
              {transactions.filter((t) => t.status === 'Pending').length > 0 && (
                <span className="bg-amber-500 text-amber-950 text-[10px] font-black w-5 h-5 rounded-full flex items-center justify-center font-mono absolute -top-1 right-0 shadow-sm animate-pulse">
                  {transactions.filter((t) => t.status === 'Pending').length}
                </span>
              )}
            </button>

            {/* View D: Bank Passport Generator */}
            <button
              type="button"
              id="nav-passport"
              onClick={() => setActiveTab('passport')}
              className={`py-3 px-4 flex items-center gap-2 border-b-2 font-semibold text-xs sm:text-sm cursor-pointer transition-all ${
                activeTab === 'passport'
                  ? 'border-emerald-800 text-emerald-950 bg-emerald-50/20'
                  : 'border-transparent text-stone-500 hover:text-stone-900'
              }`}
            >
              <Award className="w-4.5 h-4.5" />
              4. Download Bank Passport
            </button>
          </nav>
        </div>

        {/* 5. View Renderer Switchboard */}
        <div className="py-2 transition-all duration-300">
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
      </main>

      {/* Footer */}
      <footer className="bg-stone-100 border-t border-stone-200 mt-12 py-6 px-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between text-stone-500 text-xs gap-4">
          <p>© 2026 Ghana Agriculture Cooperative Credit Scheme. Built with automated Ghana Card identity compliance checks.</p>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5 text-emerald-800 font-semibold">
              <Wifi className="w-3.5 h-3.5" /> Local Sync Node Clear
            </span>
            <span>|</span>
            <span>Version 1.0 (MVP Release)</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
