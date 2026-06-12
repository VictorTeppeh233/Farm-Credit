import React, { useState } from 'react';
import { Profile, Transaction } from '../types';
import { PlusCircle, Search, Calendar, Landmark, Coins, AlertCircle, ShoppingBag, FileText, CheckCircle } from 'lucide-react';

interface LedgerInputViewProps {
  profiles: Profile[];
  transactions: Transaction[];
  selectedFarmerId: string;
  setSelectedFarmerId: (id: string) => void;
  onAddTransaction: (tx: Omit<Transaction, 'id' | 'status'>, bypassOffline?: boolean) => void;
  isOffline: boolean;
  offlineQueue: Omit<Transaction, 'id' | 'status'>[];
}

export default function LedgerInputView({
  profiles,
  transactions,
  selectedFarmerId,
  setSelectedFarmerId,
  onAddTransaction,
  isOffline,
  offlineQueue,
}: LedgerInputViewProps) {
  // Local form state
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [bags, setBags] = useState('');
  const [totalValue, setTotalValue] = useState('');
  const [momoId, setMomoId] = useState('');
  
  const [formError, setFormError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Find currently selected profile
  const activeProfile = profiles.find((p) => p.id === selectedFarmerId) || profiles[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setSuccessMsg('');

    if (!selectedFarmerId) {
      setFormError('Please select or register a farmer profile first.');
      return;
    }
    if (!bags || parseInt(bags) <= 0) {
      setFormError('Please enter a valid positive number of bags.');
      return;
    }
    if (!totalValue || parseFloat(totalValue) <= 0) {
      setFormError('Please enter a valid positive payout value (GHS).');
      return;
    }
    if (!momoId.trim()) {
      setFormError('MTN/Vodafone MoMo Transaction ID is required for bank verification audits.');
      return;
    }

    onAddTransaction({
      farmer_id: selectedFarmerId,
      date,
      quantity_bags: parseInt(bags),
      total_value_ghs: parseFloat(totalValue),
      momo_transaction_id: momoId.trim().toUpperCase(),
    });

    // Reset inputs
    setBags('');
    setTotalValue('');
    setMomoId('');
    setSuccessMsg(
      isOffline
        ? 'Transaction queued locally! It will automatically submit once connection returns.'
        : 'Transaction logged as PENDING. Awaiting spot-check audit approval.'
    );

    // Auto clear success message after 5 seconds
    setTimeout(() => setSuccessMsg(''), 5000);
  };

  // Filter transactions for currently selected farmer
  const visibleTransactions = transactions.filter(
    (t) => !selectedFarmerId || t.farmer_id === selectedFarmerId
  ).sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 font-sans">
      {/* Logger Form Column */}
      <div className="lg:col-span-1 space-y-6">
        <div className="bg-white rounded-2xl shadow-sm border border-stone-100 p-6">
          <div className="pb-4 mb-4 border-b border-stone-100">
            <h3 className="text-lg font-bold text-stone-900 flex items-center gap-2">
              <PlusCircle className="w-5 h-5 text-emerald-800" />
              Log Harvest Sale
            </h3>
            <p className="text-stone-500 text-xs mt-1">
              Add a verified sale transaction to build up the farm's credit standing.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Farmer Selector */}
            <div>
              <label htmlFor="farmer_select" className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1.5">
                On Behalf of Farmer <span className="text-red-500">*</span>
              </label>
              <select
                id="farmer_select"
                value={selectedFarmerId}
                onChange={(e) => {
                  setSelectedFarmerId(e.target.value);
                  setFormError('');
                }}
                className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 focus:ring-emerald-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:bg-white transition-all"
              >
                <option value="">-- Choose Profile --</option>
                {profiles.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.full_name} ({p.region} - {p.crop_type})
                  </option>
                ))}
              </select>
            </div>

            {/* Date Picker */}
            <div>
              <label htmlFor="tx_date" className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1.5">
                Date of Sale <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="date"
                  id="tx_date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-200 focus:bg-white"
                />
              </div>
            </div>

            {/* Handled Bags & Total GHS */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="tx_bags" className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1.5">
                  Bags Sold <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  id="tx_bags"
                  min="1"
                  placeholder="e.g. 15"
                  value={bags}
                  onChange={(e) => setBags(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-200 focus:bg-white"
                />
              </div>

              <div>
                <label htmlFor="tx_val" className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1.5">
                  Total GHS <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  id="tx_val"
                  min="1"
                  step="0.01"
                  placeholder="e.g. 3500"
                  value={totalValue}
                  onChange={(e) => setTotalValue(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-200 focus:bg-white"
                />
              </div>
            </div>

            {/* MTN / Telecel MoMo ID */}
            <div>
              <label htmlFor="tx_momo" className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1.5">
                MoMo Transaction ID <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="tx_momo"
                placeholder="e.g. MTN9381023 or VOD48102"
                value={momoId}
                onChange={(e) => setMomoId(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-200 focus:bg-white uppercase tracking-wide"
              />
              <p className="text-[10px] text-stone-400 mt-1">
                Required for Bank verification. Provide the exact receipt code from MTN or Telecel.
              </p>
            </div>

            {formError && (
              <div className="p-3 bg-red-50 rounded-xl border border-red-100 flex items-start gap-2 text-xs text-red-700 font-semibold leading-relaxed">
                <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                <span>{formError}</span>
              </div>
            )}

            {successMsg && (
              <div className={`p-3 rounded-xl border flex items-start gap-2 text-xs leading-relaxed font-semibold ${
                isOffline 
                  ? 'bg-amber-50 border-amber-200 text-amber-900' 
                  : 'bg-emerald-50 border-emerald-200 text-emerald-900'
              }`}>
                {isOffline ? (
                  <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5 animate-bounce" />
                ) : (
                  <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                )}
                <span>{successMsg}</span>
              </div>
            )}

            <button
              id="submit-tx-btn"
              type="submit"
              className={`w-full py-3 px-4 rounded-xl text-xs font-semibold text-white tracking-wide transition shadow-sm cursor-pointer ${
                isOffline ? 'bg-amber-600 hover:bg-amber-700' : 'bg-emerald-800 hover:bg-emerald-900'
              }`}
            >
              {isOffline ? 'Queue Sale Offline' : 'Log Transaction'}
            </button>
          </form>
        </div>

        {/* Local Offline Queue Inspector info box */}
        {offlineQueue.length > 0 && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5" id="offline-queue-box">
            <h4 className="text-xs font-bold text-amber-900 uppercase tracking-wider flex items-center gap-1.5 mb-2">
              <AlertCircle className="w-4 h-4 text-amber-700 animate-pulse" />
              Offline Buffer Queue ({offlineQueue.length})
            </h4>
            <p className="text-[11px] text-amber-800 leading-relaxed">
              These payments are saved locally on this phone. They will instantly post as Pending standard transactions once the "Go Offline" simulation is toggled off.
            </p>
            <div className="mt-3 space-y-1.5 divide-y divide-amber-100 text-[11px]">
              {offlineQueue.map((tx, idx) => {
                const f = profiles.find((p) => p.id === tx.farmer_id);
                return (
                  <div key={idx} className="pt-2 flex justify-between text-amber-900">
                    <div>
                      <span className="font-semibold">{f?.full_name || 'Farmer'}</span> —{' '}
                      {tx.quantity_bags} bags
                    </div>
                    <span className="font-mono text-amber-700">GHS {tx.total_value_ghs.toLocaleString()}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Ledger DataTable Column */}
      <div className="lg:col-span-2">
        <div className="bg-white rounded-2xl shadow-sm border border-stone-100 p-6 h-full">
          {/* List Profile Toggle Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 mb-5 border-b border-stone-100">
            <div>
              <h3 className="text-lg font-bold text-stone-900 flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-emerald-800" />
                Ledger Sales Audit
              </h3>
              <p className="text-xs text-stone-500">
                Viewing accounts: <span className="font-semibold text-stone-800">{activeProfile ? activeProfile.full_name : 'All Profiles'}</span>
              </p>
            </div>

            {/* Filter Toggle */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-stone-500 font-medium">Filter Farmer:</span>
              <select
                id="farmer_filter_select"
                value={selectedFarmerId}
                onChange={(e) => setSelectedFarmerId(e.target.value)}
                className="px-3 py-1.5 bg-stone-50 border border-stone-200 rounded-lg text-xs font-semibold focus:outline-none"
              >
                <option value="">All Ghana Farmers</option>
                {profiles.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.full_name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Table */}
          {visibleTransactions.length === 0 ? (
            <div className="text-center py-12 bg-stone-50 rounded-xl border border-dashed border-stone-200">
              <FileText className="w-10 h-10 text-stone-300 mx-auto mb-3" />
              <h4 className="text-sm font-semibold text-stone-700">No transactions recorded yet</h4>
              <p className="text-xs text-stone-400 mt-1 max-w-xs mx-auto">
                Select a farmer and use the harvest logger form on the left to begin submitting sales.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-stone-100 text-[10px] font-bold text-stone-400 uppercase tracking-wider">
                    <th className="py-3 px-4">Farmer</th>
                    <th className="py-3 px-2">Date</th>
                    <th className="py-3 px-2 text-right">Bags</th>
                    <th className="py-3 px-4 text-right">Payout Value</th>
                    <th className="py-3 px-4">MoMo Tx ID</th>
                    <th className="py-3 px-4 text-center">Audit Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-50 text-xs text-stone-700">
                  {visibleTransactions.map((tx) => {
                    const f = profiles.find((p) => p.id === tx.farmer_id);
                    return (
                      <tr key={tx.id} className="hover:bg-stone-50/50 transition">
                        <td className="py-3.5 px-4 font-semibold text-stone-900">
                          {f ? f.full_name : 'Unknown Farmer'}
                          <span className="block text-[10px] text-stone-400 font-normal">{f?.crop_type} • {f?.region}</span>
                        </td>
                        <td className="py-3.5 px-2 font-mono text-stone-500 whitespace-nowrap">
                          {tx.date}
                        </td>
                        <td className="py-3.5 px-2 text-right font-semibold">
                          {tx.quantity_bags}
                        </td>
                        <td className="py-3.5 px-4 text-right font-bold text-stone-900 font-mono">
                          GH₵ {tx.total_value_ghs.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-[11px] uppercase text-stone-600">
                          {tx.momo_transaction_id}
                        </td>
                        <td className="py-3.5 px-4 text-center whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                              tx.status === 'Verified'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                                : 'bg-amber-50 text-amber-700 border border-amber-100'
                            }`}
                          >
                            <span className={`w-1.5 h-1.5 rounded-full ${tx.status === 'Verified' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                            {tx.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              <div className="mt-5 text-stone-400 text-[11px] flex justify-between items-center bg-stone-50/50 rounded-lg p-3">
                <span>Showing {visibleTransactions.length} transaction entries</span>
                <span className="flex items-center gap-1 text-stone-500 font-medium">
                  <Landmark className="w-3.5 h-3.5" /> Checked against Ghana MoMo API Gateway
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
