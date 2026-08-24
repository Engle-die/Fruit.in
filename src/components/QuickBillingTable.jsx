import React, { useState, useMemo } from 'react';
import { Calendar, Trash2, X, Search, ShoppingBag, FileText } from 'lucide-react';

export default function QuickBillingTable({ entries, onDeleteEntry }) {
  const getTodayDate = () => {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  };

  // State filters
  const [dateFilter, setDateFilter] = useState(getTodayDate());
  const [customerSearch, setCustomerSearch] = useState('');

  // Combined instant filtering
  const filteredEntries = useMemo(() => {
    return entries.filter(entry => {
      const matchesDate = !dateFilter || entry.date === dateFilter;
      const matchesCustomer = !customerSearch || 
        entry.customerName.toLowerCase().includes(customerSearch.toLowerCase());
      return matchesDate && matchesCustomer;
    });
  }, [entries, dateFilter, customerSearch]);

  // Sum total
  const totalBilled = useMemo(() => {
    return filteredEntries.reduce((sum, item) => sum + item.total, 0);
  }, [filteredEntries]);

  const totalPaid = useMemo(() => {
    return filteredEntries.reduce((sum, item) => sum + (item.amountPaid !== undefined ? item.amountPaid : item.total), 0);
  }, [filteredEntries]);

  const totalDue = useMemo(() => {
    return filteredEntries.reduce((sum, item) => sum + (item.dueBalance || 0), 0);
  }, [filteredEntries]);

  return (
    <div className="w-full bg-white dark:bg-[#0f172a] border border-slate-100 dark:border-slate-800/80 rounded-2xl p-6 md:p-8 shadow-sm space-y-6">
      
      {/* Table Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-1">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-emerald-500/10 text-emerald-500 rounded-xl">
            <FileText className="w-5.5 h-5.5" />
          </div>
          <div>
            <h3 className="text-base font-black text-slate-800 dark:text-slate-100">
              Quick Billing Log
            </h3>
            <p className="text-xs text-slate-405 dark:text-slate-400 font-semibold mt-0.5">
              Review invoices generated at the counter. Double-click transactions to edit details.
            </p>
          </div>
        </div>

        {/* Dynamic Filters Layout */}
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
          
          {/* Customer Search */}
          <div className="relative w-full sm:w-60">
            <input
              type="text"
              value={customerSearch}
              onChange={(e) => setCustomerSearch(e.target.value)}
              placeholder="Search customer name..."
              className="w-full pl-9 pr-8 py-2.5 rounded-xl border border-slate-200 dark:border-[#1d2c44] bg-slate-50 dark:bg-[#131f35] text-xs font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 placeholder-slate-400 dark:placeholder-slate-500 transition-all"
            />
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            {customerSearch && (
              <button 
                onClick={() => setCustomerSearch('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 rounded-md hover:bg-slate-200 dark:hover:bg-slate-800"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Date Picker Filter */}
          <div className="relative w-full sm:w-44">
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="w-full pl-9 pr-8 py-2.5 rounded-xl border border-slate-200 dark:border-[#1d2c44] bg-slate-50 dark:bg-[#131f35] text-xs font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
            />
            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            {dateFilter && (
              <button 
                onClick={() => setDateFilter('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-660 p-0.5 rounded-md hover:bg-slate-200 dark:hover:bg-slate-800"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

        </div>
      </div>

      {/* Main Records Table */}
      <div className="overflow-x-auto border border-slate-100 dark:border-slate-800/60 rounded-xl">
        <table className="w-full text-left text-sm border-collapse">
          <thead>
            <tr className="border-b border-slate-100 dark:border-slate-850/80 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              <th className="px-5 py-4">Billing Date</th>
              <th className="px-5 py-4">Customer Name</th>
              <th className="px-5 py-4">Vegetable Item</th>
              <th className="px-5 py-4">Quantity</th>
              <th className="px-5 py-4 text-right">Price / Unit</th>
              <th className="px-5 py-4 text-right">Total Invoice</th>
              <th className="px-5 py-4 text-left">Payment Status</th>
              <th className="px-5 py-4 text-center">Revert</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100/60 dark:divide-slate-850/60 text-slate-705 dark:text-slate-350">
            {filteredEntries.length > 0 ? (
              filteredEntries.map((entry) => (
                <tr key={entry.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/10 transition-colors">
                  <td className="px-5 py-4 whitespace-nowrap font-medium text-slate-400 dark:text-slate-500 text-xs">
                    {entry.date}
                  </td>
                  <td className="px-5 py-4 whitespace-nowrap font-bold text-slate-800 dark:text-slate-200 text-xs">
                    {entry.customerName}
                  </td>
                  <td className="px-5 py-4 whitespace-nowrap">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-semibold bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 border border-emerald-100/50 dark:border-emerald-900/20">
                      {entry.itemName}
                    </span>
                  </td>
                  <td className="px-5 py-4 whitespace-nowrap text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {entry.quantity} <span className="text-[10px] text-slate-400">({entry.unit})</span>
                  </td>
                  <td className="px-5 py-4 whitespace-nowrap text-right font-mono text-slate-400 dark:text-slate-500 text-xs">
                    ₹{entry.price.toFixed(2)}
                  </td>
                  <td className="px-5 py-4 whitespace-nowrap text-right font-bold text-slate-900 dark:text-slate-200 font-mono text-xs">
                    ₹{entry.total.toFixed(2)}
                  </td>
                  <td className="px-5 py-4 whitespace-nowrap text-left text-xs font-semibold">
                    {entry.paymentMode === 'Credit' ? (
                      <span className="inline-flex flex-col">
                        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400 border border-amber-100/50 dark:border-amber-900/20 w-fit">
                          Credit Mode
                        </span>
                        <span className="text-[10px] text-slate-400 mt-1 font-medium">
                          Paid: ₹{(entry.amountPaid || 0).toFixed(2)} | <span className="text-red-500 font-bold">Due: ₹{(entry.dueBalance || 0).toFixed(2)}</span>
                        </span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 border border-emerald-100/50 dark:border-emerald-900/20">
                        {entry.paymentMode || 'Cash'} (Paid)
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-4 whitespace-nowrap text-center">
                    <button
                      onClick={() => {
                        if (confirm(`Delete and revert sale entry of ₹${entry.total} for ${entry.customerName}?`)) {
                          onDeleteEntry(entry.id);
                        }
                      }}
                      className="text-slate-400 hover:text-red-500 dark:hover:text-red-400 p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors inline-flex items-center justify-center cursor-pointer"
                      title="Revert Sale Invoice"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="7" className="px-5 py-16 text-center text-slate-400 dark:text-slate-500">
                  <div className="flex flex-col items-center justify-center gap-2 py-4">
                    <ShoppingBag className="w-10 h-10 text-slate-300 dark:text-slate-700" />
                    <p className="font-semibold text-xs">No billing entries match filters</p>
                    <p className="text-[11px] text-slate-400">Modify your date picker or search keywords.</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Summary Footer bar */}
      {filteredEntries.length > 0 && (
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 text-xs font-semibold text-slate-400 dark:text-slate-500 w-full">
          <div>
            Showing {filteredEntries.length} transactions records
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="text-[11px] font-bold text-slate-600 dark:text-slate-350 bg-slate-50 dark:bg-slate-800/40 px-3 py-1.5 rounded-xl border border-slate-150 dark:border-slate-800 flex items-center gap-1.5">
              Billed: <span className="font-mono text-xs font-black text-slate-800 dark:text-slate-200">₹ {totalBilled.toFixed(2)}</span>
            </div>
            <div className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/5 dark:bg-emerald-950/20 px-3 py-1.5 rounded-xl border border-emerald-100/50 dark:border-emerald-900/30 flex items-center gap-1.5">
              Collected: <span className="font-mono text-xs font-black">₹ {totalPaid.toFixed(2)}</span>
            </div>
            {totalDue > 0 && (
              <div className="text-[11px] font-bold text-red-650 dark:text-red-400 bg-red-500/5 dark:bg-red-950/20 px-3 py-1.5 rounded-xl border border-red-100/50 dark:border-red-900/30 flex items-center gap-1.5">
                Dues: <span className="font-mono text-xs font-black">₹ {totalDue.toFixed(2)}</span>
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
