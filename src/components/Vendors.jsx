import React, { useState } from 'react';
import { Users, Phone, IndianRupee, PlusCircle, CheckCircle2, AlertCircle, XCircle } from 'lucide-react';

export default function Vendors({ vendors, onAddVendor, onClearDues, showToast }) {
  // Add Vendor Form States
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [dues, setDues] = useState('');

  // Form Validation Errors
  const [errors, setErrors] = useState({});

  const handleSubmit = (e) => {
    e.preventDefault();
    const newErrors = {};

    if (!name.trim()) {
      newErrors.name = 'Vendor name is required';
    }

    const cleanedPhone = phone.replace(/\D/g, '');
    if (cleanedPhone.length < 10) {
      newErrors.phone = 'Phone number must be at least 10 digits';
    }

    const duesVal = parseFloat(dues);
    if (dues && (isNaN(duesVal) || duesVal < 0)) {
      newErrors.dues = 'Initial dues must be a positive number';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    // Callback to push new vendor to state
    onAddVendor({
      name: name.trim(),
      phone: cleanedPhone,
      dues: duesVal ? Math.round(duesVal * 100) / 100 : 0,
      active: true
    });

    showToast(`Supplier "${name}" added successfully!`, 'success');

    // Reset Form
    setName('');
    setPhone('');
    setDues('');
    setErrors({});
  };

  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* Page Title */}
      <div>
        <h2 className="text-2xl md:text-3xl font-extrabold text-slate-800 dark:text-slate-100">
          Vendor & Supplier accounts
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5">
          Manage vegetable supply merchants, phone lines, and outstanding credit balances due.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Side: Add Vendor Form */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 shadow-sm h-fit">
          <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-4 flex items-center gap-2">
            <PlusCircle className="w-5 h-5 text-emerald-500" />
            Add New Supplier
          </h3>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Vendor Name */}
            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                Merchant / Supplier Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Verma Ji Arhatiya"
                className={`w-full px-4 py-2.5 rounded-xl border ${errors.name ? 'border-red-400 focus:ring-red-500/20' : 'border-slate-200 dark:border-slate-700'} bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-colors`}
                required
              />
              {errors.name && <p className="text-xs text-red-505 mt-1">{errors.name}</p>}
            </div>

            {/* Vendor Phone */}
            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                Phone Number
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. 9876543210"
                  className={`w-full pl-10 pr-4 py-2.5 rounded-xl border ${errors.phone ? 'border-red-400 focus:ring-red-500/20' : 'border-slate-200 dark:border-slate-700'} bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-colors`}
                  required
                />
                <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              </div>
              {errors.phone && <p className="text-xs text-red-550 mt-1">{errors.phone}</p>}
            </div>

            {/* Initial Outstanding Dues */}
            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                Initial Outstanding Dues (₹)
              </label>
              <div className="relative">
                <input
                  type="number"
                  value={dues}
                  onChange={(e) => setDues(e.target.value)}
                  placeholder="e.g. 1500 (Leave blank if 0)"
                  className={`w-full pl-10 pr-4 py-2.5 rounded-xl border ${errors.dues ? 'border-red-400 focus:ring-red-500/20' : 'border-slate-200 dark:border-slate-700'} bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-colors`}
                />
                <IndianRupee className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              </div>
              {errors.dues && <p className="text-xs text-red-550 mt-1">{errors.dues}</p>}
            </div>

            {/* Submit */}
            <button
              type="submit"
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-3 rounded-xl font-bold text-sm shadow-md shadow-emerald-500/20 transition-all flex justify-center items-center gap-2 cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              Register Supplier
            </button>
          </form>
        </div>

        {/* Right Side: Vendors Table list */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 shadow-sm lg:col-span-2">
          <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-5 flex items-center gap-2">
            <Users className="w-5 h-5 text-emerald-500" />
            Registered Supplier Directory
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800/80 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <th className="px-5 py-3">Vendor / Merchant</th>
                  <th className="px-5 py-3">Contact Line</th>
                  <th className="px-5 py-3 text-right">Outstanding Dues</th>
                  <th className="px-5 py-3 text-center">Status</th>
                  <th className="px-5 py-3 text-center">Payment Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-slate-700 dark:text-slate-350">
                {vendors.length > 0 ? (
                  vendors.map((vendor) => (
                    <tr key={vendor.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors">
                      {/* Name */}
                      <td className="px-5 py-4 whitespace-nowrap font-bold text-slate-850 dark:text-slate-150">
                        {vendor.name}
                      </td>

                      {/* Phone */}
                      <td className="px-5 py-4 whitespace-nowrap text-slate-500 font-medium">
                        {vendor.phone}
                      </td>

                      {/* Dues */}
                      <td className="px-5 py-4 whitespace-nowrap text-right font-mono font-bold text-slate-900 dark:text-slate-100">
                        ₹ {vendor.dues.toFixed(2)}
                      </td>

                      {/* Active Status */}
                      <td className="px-5 py-4 whitespace-nowrap text-center">
                        {vendor.active ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-450 border border-emerald-200 dark:border-emerald-900/30">
                            Active
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-655 dark:bg-slate-800 dark:text-slate-500">
                            Suspended
                          </span>
                        )}
                      </td>

                      {/* Clear Dues */}
                      <td className="px-5 py-4 whitespace-nowrap text-center">
                        {vendor.dues > 0 ? (
                          <button
                            onClick={() => {
                              if (confirm(`Pay/settle all outstanding dues of ₹${vendor.dues} for ${vendor.name}?`)) {
                                onClearDues(vendor.id);
                              }
                            }}
                            className="bg-emerald-50 hover:bg-emerald-100 active:bg-emerald-200 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400 dark:hover:bg-emerald-900/60 font-bold px-3 py-1.5 rounded-lg text-xs border border-emerald-100 dark:border-emerald-900/40 transition-colors cursor-pointer"
                          >
                            Pay Dues
                          </button>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-slate-400 text-xs font-semibold justify-center">
                            <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Settled
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="px-5 py-12 text-center text-slate-500 dark:text-slate-400">
                      No suppliers registered in directory.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>

    </div>
  );
}
