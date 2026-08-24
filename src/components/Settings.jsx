import React, { useState } from 'react';
import { Settings as SettingsIcon, Store, Percent, ShieldCheck, Save, Download, Keyboard, X } from 'lucide-react';

const SHORTCUTS = [
  { keys: ['Alt', 'D'], desc: 'Open Dashboard' },
  { keys: ['Alt', 'E'], desc: 'Open Quick Billing (POS)' },
  { keys: ['Alt', 'T'], desc: 'Open Entry Table Logs' },
  { keys: ['Alt', 'I'], desc: 'Open Mandi Stock Intake' },
  { keys: ['Alt', 'L'], desc: 'Open Ledger Records' },
  { keys: ['Alt', 'V'], desc: 'Open Suppliers / Vendors' },
  { keys: ['Alt', 'S'], desc: 'Open System Settings' },
  { keys: ['Alt', 'B'], desc: 'Toggle Dark / Light Theme' },
];

export default function Settings({ settings, onUpdateSettings, showToast, deferredPrompt, onInstallApp }) {
  // Local form states
  const [storeName, setStoreName] = useState(settings.storeName || '');
  const [taxRate, setTaxRate] = useState(settings.taxRate || 0);
  const [discountRate, setDiscountRate] = useState(settings.discountRate || 0);
  const [userRole, setUserRole] = useState(settings.userRole || 'Admin');
  const [showShortcuts, setShowShortcuts] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();

    const taxVal = parseFloat(taxRate);
    if (isNaN(taxVal) || taxVal < 0 || taxVal > 100) {
      showToast('GST Tax rate must be between 0% and 100%', 'error');
      return;
    }

    const discountVal = parseFloat(discountRate);
    if (isNaN(discountVal) || discountVal < 0 || discountVal > 100) {
      showToast('Default discount must be between 0% and 100%', 'error');
      return;
    }

    // Call update callback
    onUpdateSettings({
      storeName: storeName.trim() || 'FreshVeg Retail Mandi',
      taxRate: taxVal,
      discountRate: discountVal,
      userRole
    });

    showToast('Store settings updated successfully!', 'success');
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-fade-in">
      
      {/* Header */}
      <div>
        <h2 className="text-2xl md:text-3xl font-extrabold text-slate-800 dark:text-slate-100">
          Store & System Settings
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5">
          Configure invoicing guidelines, taxes, name headers, and staff access credentials.
        </p>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 md:p-8 shadow-sm">
        <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-6 flex items-center gap-2">
          <SettingsIcon className="w-5 h-5 text-emerald-500" />
          General System Settings
        </h3>

        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* Store Name Input */}
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-350 mb-2 flex items-center gap-1.5">
              <Store className="w-4 h-4 text-slate-400" />
              Mandi / Store Name Header
            </label>
            <input
              type="text"
              value={storeName}
              onChange={(e) => setStoreName(e.target.value)}
              placeholder="e.g. FreshVeg Retail Mandi"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-colors"
              required
            />
          </div>

          {/* Tax & Discount Inputs */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* GST Rate */}
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-350 mb-2 flex items-center gap-1.5">
                <Percent className="w-4 h-4 text-slate-400" />
                Active Sales Tax (GST %)
              </label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="100"
                value={taxRate}
                onChange={(e) => setTaxRate(e.target.value)}
                placeholder="e.g. 5"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-colors"
                required
              />
            </div>

            {/* Default Discount Rate */}
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-350 mb-2 flex items-center gap-1.5">
                <Percent className="w-4 h-4 text-slate-400" />
                Default Retail Discount (%)
              </label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="100"
                value={discountRate}
                onChange={(e) => setDiscountRate(e.target.value)}
                placeholder="e.g. 0"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-colors"
                required
              />
            </div>

          </div>

          {/* User Privilege Role Switcher */}
          <div className="bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 p-5 rounded-2xl">
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-3.5 flex items-center gap-1.5">
              <ShieldCheck className="w-4.5 h-4.5 text-emerald-500" />
              User Access Role Privileges
            </label>
            
            <div className="flex gap-2 p-1 bg-slate-200/50 dark:bg-slate-900/60 rounded-xl w-fit">
              {/* Staff Mode Button */}
              <button
                type="button"
                onClick={() => setUserRole('Staff')}
                className={`px-5 py-2 rounded-lg text-xs font-black transition-all cursor-pointer ${
                  userRole === 'Staff'
                    ? 'bg-white dark:bg-slate-800 text-slate-800 dark:text-emerald-400 shadow-sm'
                    : 'text-slate-500 dark:text-slate-450 hover:text-slate-700'
                }`}
              >
                Staff Mode (Restricted)
              </button>
              
              {/* Admin Mode Button */}
              <button
                type="button"
                onClick={() => setUserRole('Admin')}
                className={`px-5 py-2 rounded-lg text-xs font-black transition-all cursor-pointer ${
                  userRole === 'Admin'
                    ? 'bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-450 shadow-sm'
                    : 'text-slate-500 dark:text-slate-450 hover:text-slate-700'
                }`}
              >
                Admin Mode (Full Access)
              </button>
            </div>

            <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-3.5 font-medium leading-relaxed">
              * Staff Mode hides purchase margins and cost prices, and restricts dues settling or deletions of records, providing security when POS staff operate the machine.
            </p>
          </div>

          {/* Submit */}
          <div className="pt-2">
            <button
              type="submit"
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 px-6 rounded-xl shadow-md shadow-emerald-500/20 transition-all flex justify-center items-center gap-2 cursor-pointer"
            >
              <Save className="w-5 h-5" />
              Save Config & Apply Theme
            </button>
          </div>

        </form>
      </div>

      {/* PWA App Installation Prompt Section */}
      {deferredPrompt && (
        <div className="bg-emerald-50/5 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/40 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="space-y-1">
            <h4 className="text-base font-bold text-emerald-700 dark:text-emerald-450 flex items-center gap-1.5">
              <Download className="w-4.5 h-4.5" />
              Install standalone Application
            </h4>
            <p className="text-xs text-slate-550 dark:text-slate-400">
              Run this dashboard in a dedicated desktop window with quick shortcut launcher, auto-starts, and local offline support.
            </p>
          </div>
          <button
            onClick={onInstallApp}
            className="bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-bold px-5 py-3 rounded-xl shadow-md shadow-emerald-500/10 text-xs flex items-center gap-1.5 cursor-pointer transform active:scale-95 transition-all whitespace-nowrap"
          >
            Install App
          </button>
        </div>
      )}
        
      {/* Shortcut Key Button — compact row */}
      <div className="flex items-center justify-between bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl px-5 py-4 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-emerald-500/10 text-emerald-500 rounded-xl">
            <Keyboard className="w-4.5 h-4.5" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-800 dark:text-slate-100">Shortcut Keys</p>
            <p className="text-[11px] text-slate-400 dark:text-slate-500 font-medium">View all keyboard shortcuts</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setShowShortcuts(true)}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 text-xs font-bold hover:bg-emerald-100 dark:hover:bg-emerald-900/50 transition-colors cursor-pointer"
        >
          <Keyboard className="w-3.5 h-3.5" />
          Show Shortcuts
        </button>
      </div>

      {/* Shortcuts Modal */}
      {showShortcuts && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(0,0,0,0.45)' }}
          onClick={() => setShowShortcuts(false)}
        >
          <div
            className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-2xl w-full max-w-md p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-emerald-500/10 text-emerald-500 rounded-xl">
                  <Keyboard className="w-4.5 h-4.5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">ERP Keyboard Shortcuts</h3>
                  <p className="text-[11px] text-slate-400 dark:text-slate-500">Navigate the system without a mouse</p>
                </div>
              </div>
              <button
                onClick={() => setShowShortcuts(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Shortcuts List */}
            <div className="space-y-2">
              {SHORTCUTS.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700/50"
                >
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">{item.desc}</span>
                  <div className="flex items-center gap-1">
                    {item.keys.map((k, kidx) => (
                      <React.Fragment key={kidx}>
                        <kbd className="px-2 py-0.5 rounded-md bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 shadow-sm text-[10px] font-black font-mono text-slate-700 dark:text-slate-200">
                          {k}
                        </kbd>
                        {kidx < item.keys.length - 1 && (
                          <span className="text-[10px] text-slate-400 font-bold mx-0.5">+</span>
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
