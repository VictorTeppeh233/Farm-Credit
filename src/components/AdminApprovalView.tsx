import React, { useState } from 'react';
import { Profile, Transaction } from '../types';
import { ShieldCheck, UserCheck, CheckCircle2, History, Trash2, Smartphone, Landmark, Search, FileText } from 'lucide-react';

interface AdminApprovalViewProps {
  profiles: Profile[];
  transactions: Transaction[];
  onToggleVerifyTransaction: (txId: string) => void;
  onDeleteTransaction: (txId: string) => void;
}

export default function AdminApprovalView({
  profiles,
  transactions,
  onToggleVerifyTransaction,
  onDeleteTransaction,
}: AdminApprovalViewProps) {
  const [filter, setFilter] = useState<'All' | 'Pending' | 'Verified'>('Pending');
  const [searchTerm, setSearchTerm] = useState('');

  // Group stats
  const pendingCount = transactions.filter((t) => t.status === 'Pending').length;
  const verifiedCount = transactions.filter((t) => t.status === 'Verified').length;

  const filteredTransactions = transactions.filter((tx) => {
    const farmer = profiles.find((f) => f.id === tx.farmer_id);
    const matchesSearch =
      (farmer && farmer.full_name.toLowerCase().includes(searchTerm.toLowerCase())) ||
      tx.momo_transaction_id.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (filter === 'All') return matchesSearch;
    return tx.status === filter && matchesSearch;
  });

  return (
    <div className="space-y-6 font-sans" id="admin-approval-root">
      {/* Admin Audit Metrics Header Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-emerald-950 text-white rounded-2xl p-5 border border-emerald-900/50">
          <span className="text-[10px] uppercase font-bold text-emerald-400 tracking-wider">Audit Agency Standing</span>
          <h4 className="text-2xl font-bold tracking-tight mt-1">GHS {(transactions.reduce((acc, t) => t.status === 'Verified' ? acc + t.total_value_ghs : acc, 0)).toLocaleString()}</h4>
          <p className="text-emerald-200/80 text-xs mt-1">Total Clean Verified Capital Flow</p>
        </div>

        <div className="bg-amber-50 rounded-2xl p-5 border border-amber-200">
          <span className="text-[10px] uppercase font-bold text-amber-800 tracking-wider">Awaiting Audit</span>
          <h4 className="text-2xl font-bold tracking-tight text-amber-900 mt-1">{pendingCount}</h4>
          <p className="text-stone-500 text-xs mt-1">Unprocessed Mobile Money receipt checks</p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-stone-200">
          <span className="text-[10px] uppercase font-bold text-emerald-800 tracking-wider">Cleared Reputations</span>
          <h4 className="text-2xl font-bold tracking-tight text-stone-900 mt-1">{verifiedCount}</h4>
          <p className="text-stone-500 text-xs mt-1">Farmers with pre-approved banking profiles</p>
        </div>
      </div>

      {/* Main Table Interface */}
      <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
        {/* Controls Bar */}
        <div className="p-5 border-b border-stone-100 flex flex-col md:flex-row items-center justify-between gap-4 bg-stone-50/50">
          <div>
            <h3 className="text-lg font-bold text-stone-900 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-800" />
              Ghana Card & Mobile Money Audit Console
            </h3>
            <p className="text-xs text-stone-500">
              Run manual reconciliation to convert logged self-declarations into bank-audited credentials.
            </p>
          </div>

          {/* Action Tabs & Search */}
          <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
            {/* Search Input */}
            <div className="relative flex-grow md:flex-grow-0">
              <input
                id="admin-search-input"
                type="text"
                placeholder="Search name or MoMo ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8 pr-3 py-1.5 bg-white border border-stone-300 rounded-lg text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-emerald-700 w-full md:w-56"
              />
              <Search className="w-3.5 h-3.5 text-stone-400 absolute left-2.5 top-2.5" />
            </div>

            {/* Status Select Filter */}
            <div className="flex bg-stone-200 rounded-lg p-0.5" id="admin-status-tabs">
              {(['Pending', 'Verified', 'All'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  id={`tab-btn-${tab.toLowerCase()}`}
                  onClick={() => setFilter(tab)}
                  className={`px-3 py-1 rounded-md text-xs font-semibold cursor-pointer transition-all ${
                    filter === tab
                      ? 'bg-white text-stone-900 shadow-sm'
                      : 'text-stone-500 hover:text-stone-800'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Audit List */}
        {filteredTransactions.length === 0 ? (
          <div className="p-12 text-center">
            <UserCheck className="w-10 h-10 text-stone-300 mx-auto mb-3" />
            <h4 className="text-sm font-semibold text-stone-700">No records matching search filter</h4>
            <p className="text-xs text-stone-400 mt-1 max-w-sm mx-auto">
              There are no {filter.toLowerCase()} transactions awaiting auditing checks at this moment. Excellent work!
            </p>
          </div>
        ) : (
          <div className="divide-y divide-stone-100">
            {filteredTransactions.map((tx) => {
              const f = profiles.find((p) => p.id === tx.farmer_id);
              return (
                <div key={tx.id} className="p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 hover:bg-stone-50 transition">
                  {/* Farmer bio metadata & Ghana Card check */}
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-stone-900">{f ? f.full_name : 'Unknown Farmer'}</span>
                      <span className="text-[10px] font-bold text-stone-400 tracking-wider uppercase font-mono px-1.5 py-0.5 bg-stone-100 rounded-md">
                        {f?.crop_type || 'Crop'}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 text-xs text-stone-500">
                      <div className="flex items-center gap-1">
                        <span className="text-stone-400 font-medium">Ghana Card:</span>
                        <code className="bg-emerald-50 text-emerald-800 font-mono text-[10px] px-1 py-0.2 rounded">
                          {f?.ghana_card_number || 'N/A'}
                        </code>
                      </div>
                      <div className="flex items-center gap-1">
                        <Smartphone className="w-3 h-3 text-stone-400" />
                        <span className="text-stone-400 font-medium">MoMo Wallet:</span>
                        <span className="font-mono text-stone-600">{f?.phone_number || 'N/A'}</span>
                      </div>
                    </div>
                  </div>

                  {/* Transaction metadata */}
                  <div className="flex flex-wrap items-center gap-6">
                    <div className="text-right">
                      <span className="block text-[10px] uppercase font-bold text-stone-400 tracking-wider">Sale Record</span>
                      <span className="font-bold text-sm text-stone-900">GH₵ {tx.total_value_ghs.toLocaleString()}</span>
                      <span className="block text-[10px] text-stone-500">{tx.quantity_bags} Bags sold ({tx.date})</span>
                    </div>

                    {/* Receipt matching check */}
                    <div className="border-l border-stone-200 pl-4">
                      <span className="block text-[10px] uppercase font-bold text-stone-400 tracking-wider">MoMo Receipt Hash</span>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <Landmark className="w-3.5 h-3.5 text-stone-400" />
                        <span className="font-mono text-xs font-semibold text-stone-700">{tx.momo_transaction_id}</span>
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div className="flex items-center gap-3">
                      {/* Toggle status switch */}
                      <button
                        id={`verify-toggle-${tx.id}`}
                        onClick={() => onToggleVerifyTransaction(tx.id)}
                        className={`px-4 py-2 font-semibold text-xs tracking-wide rounded-xl cursor-pointer transition border ${
                          tx.status === 'Verified'
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100'
                            : 'bg-emerald-800 text-white border-emerald-900 hover:bg-emerald-950 shadow-sm'
                        }`}
                      >
                        {tx.status === 'Verified' ? (
                          <span className="flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            Revoke Verification
                          </span>
                        ) : (
                          'Approve & Verify'
                        )}
                      </button>

                      {/* Delete button */}
                      <button
                        id={`delete-tx-${tx.id}`}
                        onClick={() => {
                          if (confirm('Are you absolutely sure you want to delete this sales transaction record? This cannot be undone.')) {
                            onDeleteTransaction(tx.id);
                          }
                        }}
                        className="p-2 border border-stone-200 hover:border-red-200 text-stone-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition cursor-pointer"
                        title="Delete record"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Verification instructions */}
      <div className="p-5 bg-gradient-to-r from-emerald-50 to-emerald-50/20 rounded-2xl border border-emerald-100 flex items-start gap-4">
        <Smartphone className="w-8 h-8 text-emerald-800 shrink-0 mt-0.5" />
        <div className="text-xs space-y-1">
          <h4 className="font-bold text-emerald-950">How is verification audited?</h4>
          <p className="text-emerald-900/80 leading-relaxed">
            Local village aggregators or field coordinators enter transaction data directly into the Ledger. As an Admin Spot-checker, you verify if the registered payment receipt hash matches the real billing logs provided by telecom networks like MTN Group or Telecel. Verification converts plain reports into certified bankable credit scoring data.
          </p>
        </div>
      </div>
    </div>
  );
}
