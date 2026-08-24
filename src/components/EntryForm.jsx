import React, { useState, useEffect, useRef } from 'react';
import { Calendar, User, Search, Scale, IndianRupee, Calculator, Save, AlertCircle, CreditCard } from 'lucide-react';

export default function EntryForm({ inventory, settings, onAddEntry, showToast }) {
  const getTodayDate = () => {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  };

  // Form Fields State
  const [date, setDate] = useState(getTodayDate());
  const [customerName, setCustomerName] = useState('');
  const [selectedVeg, setSelectedVeg] = useState(null);
  const [vegSearch, setVegSearch] = useState('');
  const [quantity, setQuantity] = useState('');
  const [price, setPrice] = useState('');
  const [paymentMode, setPaymentMode] = useState('Cash');
  const [amountPaid, setAmountPaid] = useState('');
  
  // Totals calculations
  const [subtotal, setSubtotal] = useState(0);
  const [taxAmount, setTaxAmount] = useState(0);
  const [total, setTotal] = useState(0);

  // Search Dropdown States
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Validation Error States
  const [errors, setErrors] = useState({});

  // Auto-close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Update Price when Selected Vegetable Changes
  const handleSelectVeg = (veg) => {
    setSelectedVeg(veg);
    setVegSearch(veg.name);
    setPrice(veg.sellingPrice.toString());
    setIsDropdownOpen(false);
    
    // Clear item error if present
    if (errors.item) {
      setErrors(prev => ({ ...prev, item: null }));
    }
  };

  // Real-time Total Calculation (including Taxes from Settings)
  useEffect(() => {
    const qVal = parseFloat(quantity);
    const pVal = parseFloat(price);
    if (!isNaN(qVal) && !isNaN(pVal) && qVal >= 0 && pVal >= 0) {
      const sub = qVal * pVal;
      const gstPercent = settings?.taxRate || 0;
      const tax = (sub * gstPercent) / 100;
      const computedTotal = sub + tax;
      setSubtotal(sub);
      setTaxAmount(tax);
      setTotal(computedTotal);
      
      // Auto-set amountPaid if Cash/UPI mode is active
      if (paymentMode === 'Cash' || paymentMode === 'UPI') {
        setAmountPaid(computedTotal.toFixed(2));
      }
    } else {
      setSubtotal(0);
      setTaxAmount(0);
      setTotal(0);
      if (paymentMode === 'Cash' || paymentMode === 'UPI') {
        setAmountPaid('0.00');
      }
    }
  }, [quantity, price, settings, paymentMode]);

  const handlePaymentModeChange = (mode) => {
    setPaymentMode(mode);
    if (mode === 'Cash' || mode === 'UPI') {
      setAmountPaid(total.toFixed(2));
    } else {
      setAmountPaid('0.00');
    }
    if (errors.amountPaid) setErrors(prev => ({ ...prev, amountPaid: null }));
  };

  const handleAmountPaidChange = (val) => {
    setAmountPaid(val);
    if (errors.amountPaid) setErrors(prev => ({ ...prev, amountPaid: null }));
  };

  // Filter vegetables based on search string
  const filteredVegetables = inventory.filter(item => {
    const term = vegSearch.toLowerCase().trim();
    if (!term) return true;
    return item.name.toLowerCase().includes(term) || item.code.toString().includes(term);
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const newErrors = {};

    if (!selectedVeg) {
      newErrors.item = 'Please search and select a vegetable';
    }

    const qVal = parseFloat(quantity);
    if (isNaN(qVal) || qVal <= 0) {
      newErrors.quantity = 'Quantity must be greater than 0';
    } else if (selectedVeg && qVal > selectedVeg.stock) {
      newErrors.quantity = `Quantity exceeds available stock (${selectedVeg.stock} ${selectedVeg.unit})`;
    }

    const pVal = parseFloat(price);
    if (isNaN(pVal) || pVal < 0) {
      newErrors.price = 'Price must be 0 or greater';
    }

    const paidVal = parseFloat(amountPaid) || 0;
    if (isNaN(paidVal) || paidVal < 0) {
      newErrors.amountPaid = 'Amount paid must be 0 or greater';
    } else if (paidVal > total) {
      newErrors.amountPaid = `Amount paid cannot exceed total invoice (₹${total.toFixed(2)})`;
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    // Prepare sales entry
    const finalCustomerName = customerName.trim() || 'Walk-in Customer';
    const entry = {
      date,
      customerName: finalCustomerName,
      itemName: selectedVeg.name,
      quantity: qVal,
      price: pVal,
      subtotal: subtotal,
      taxRate: settings.taxRate,
      taxAmount: taxAmount,
      total: total,
      unit: selectedVeg.unit,
      paymentMode,
      amountPaid: paidVal,
      dueBalance: Math.max(0, total - paidVal)
    };

    // Push into Shared State
    onAddEntry(entry);

    // Trigger Success Toast
    const dueMsg = paymentMode === 'Credit' && (total - paidVal) > 0 ? ` (Due: ₹${(total - paidVal).toFixed(2)})` : '';
    showToast(`Billed ₹${total.toFixed(2)} (Paid: ₹${paidVal.toFixed(2)}${dueMsg}) to ${finalCustomerName}!`, 'success');

    // Reset Form Fields (except date)
    setCustomerName('');
    setSelectedVeg(null);
    setVegSearch('');
    setQuantity('');
    setPrice('');
    setPaymentMode('Cash');
    setAmountPaid('');
    setSubtotal(0);
    setTaxAmount(0);
    setTotal(0);
    setErrors({});
  };

  return (
    <div className="bg-white dark:bg-[#0f172a] rounded-2xl border border-slate-100 dark:border-slate-800/80 p-6 md:p-8 shadow-sm">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
          <Calculator className="w-5 h-5 text-emerald-500" />
          Quick Billing/Sales Entry
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Generate a quick bill. Deducts quantities from the available inventory and adds sales records.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Date Input */}
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2 flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-slate-400" />
              Billing Date
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-[#1d2c44] bg-slate-50 dark:bg-[#131f35] text-slate-800 dark:text-slate-105 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-colors"
              required
            />
          </div>

          {/* Customer Name */}
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2 flex items-center gap-1.5">
              <User className="w-4 h-4 text-slate-400" />
              Customer Name
            </label>
            <input
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Walk-in Customer"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-[#1d2c44] bg-slate-50 dark:bg-[#131f35] text-slate-800 dark:text-slate-105 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-colors placeholder-slate-400 dark:placeholder-slate-500"
            />
          </div>

          {/* Vegetable Search & Select (Custom Searchable Dropdown) */}
          <div className="relative" ref={dropdownRef}>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2 flex items-center gap-1.5">
              <Search className="w-4 h-4 text-slate-400" />
              Select Vegetable
            </label>
            <div className="relative">
              <input
                type="text"
                value={vegSearch}
                onChange={(e) => {
                  setVegSearch(e.target.value);
                  setIsDropdownOpen(true);
                  if (selectedVeg && e.target.value !== selectedVeg.name) {
                    setSelectedVeg(null);
                  }
                }}
                onFocus={() => setIsDropdownOpen(true)}
                placeholder="Type vegetable name..."
                className={`w-full px-4 py-2.5 pr-10 rounded-xl border ${errors.item ? 'border-red-400 focus:ring-red-500/20 focus:border-red-500' : 'border-slate-200 dark:border-[#1d2c44] focus:ring-emerald-500/20 focus:border-emerald-500'} bg-slate-50 dark:bg-[#131f35] text-slate-800 dark:text-slate-105 focus:outline-none focus:ring-2 transition-colors`}
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-semibold">
                {selectedVeg ? `(${selectedVeg.unit})` : '▼'}
              </span>
            </div>
            
            {errors.item && (
              <p className="mt-1 text-xs text-red-500 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" />
                {errors.item}
              </p>
            )}

            {/* Dropdown Options List */}
            {isDropdownOpen && (
              <div className="absolute z-10 w-full mt-1.5 max-h-60 overflow-y-auto bg-white dark:bg-[#131f35] border border-slate-200 dark:border-[#1d2c44] rounded-xl shadow-lg focus:outline-none scrollbar-thin">
                {filteredVegetables.length > 0 ? (
                  filteredVegetables.map((veg) => (
                    <button
                      key={veg.id}
                      type="button"
                      onClick={() => handleSelectVeg(veg)}
                      className="w-full px-4 py-2.5 text-left text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#1e2e4a] flex justify-between items-center transition-colors border-b border-slate-50 dark:border-[#1d2c44]/50 last:border-0"
                    >
                      <div className="flex flex-col">
                        <span className="font-semibold text-slate-800 dark:text-slate-100">{veg.name}</span>
                        <span className="text-xs text-slate-450 dark:text-slate-500">
                          Stock: {veg.stock} {veg.unit} {veg.stock < 10 && <span className="text-red-500 font-bold ml-1">(Low Stock)</span>}
                        </span>
                      </div>
                      <span className="text-xs text-slate-400 bg-slate-100 dark:bg-slate-900 px-2 py-1 rounded-full font-bold">
                        ₹{veg.sellingPrice} / {veg.unit}
                      </span>
                    </button>
                  ))
                ) : (
                  <div className="px-4 py-3 text-sm text-slate-500 dark:text-slate-400 text-center">
                    No vegetables found in inventory
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Quantity Input */}
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2 flex items-center gap-1.5">
              <Scale className="w-4 h-4 text-slate-400" />
              Quantity {selectedVeg && <span className="text-xs text-emerald-500 font-semibold">({selectedVeg.unit})</span>}
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={quantity}
              onChange={(e) => {
                setQuantity(e.target.value);
                if (errors.quantity) setErrors(prev => ({ ...prev, quantity: null }));
              }}
              placeholder={selectedVeg ? `Max available: ${selectedVeg.stock}` : "e.g., 1.5, 2"}
              className={`w-full px-4 py-2.5 rounded-xl border ${errors.quantity ? 'border-red-400 focus:ring-red-500/20 focus:border-red-500' : 'border-slate-200 dark:border-[#1d2c44] focus:ring-emerald-500/20 focus:border-emerald-500'} bg-slate-50 dark:bg-[#131f35] text-slate-800 dark:text-slate-105 focus:outline-none focus:ring-2 transition-colors`}
              required
            />
            {errors.quantity && (
              <p className="mt-1 text-xs text-red-500 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" />
                {errors.quantity}
              </p>
            )}
          </div>

          {/* Selling Price Input */}
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2 flex items-center gap-1.5">
              <IndianRupee className="w-4 h-4 text-slate-400" />
              Price (per {selectedVeg ? selectedVeg.unit : 'unit'})
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={price}
              onChange={(e) => {
                setPrice(e.target.value);
                if (errors.price) setErrors(prev => ({ ...prev, price: null }));
              }}
              placeholder="e.g., 40"
              className={`w-full px-4 py-2.5 rounded-xl border ${errors.price ? 'border-red-400 focus:ring-red-500/20 focus:border-red-500' : 'border-slate-200 dark:border-[#1d2c44] focus:ring-emerald-500/20 focus:border-emerald-500'} bg-slate-50 dark:bg-[#131f35] text-slate-800 dark:text-slate-105 focus:outline-none focus:ring-2 transition-colors`}
              required
            />
            {errors.price && (
              <p className="mt-1 text-xs text-red-500 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" />
                {errors.price}
              </p>
            )}
          </div>

          {/* Payment Mode Input */}
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2 flex items-center gap-1.5">
              <CreditCard className="w-4 h-4 text-slate-400" />
              Payment Mode
            </label>
            <select
              value={paymentMode}
              onChange={(e) => handlePaymentModeChange(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-[#1d2c44] bg-slate-50 dark:bg-[#131f35] text-slate-850 dark:text-slate-105 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-colors cursor-pointer"
            >
              <option value="Cash">Cash</option>
              <option value="UPI">UPI</option>
              <option value="Credit">Credit (Due Account)</option>
            </select>
          </div>

          {/* Amount Paid Input */}
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2 flex items-center gap-1.5">
              <IndianRupee className="w-4 h-4 text-slate-400" />
              Amount Paid
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={amountPaid}
              disabled={paymentMode !== 'Credit'}
              onChange={(e) => handleAmountPaidChange(e.target.value)}
              placeholder="e.g., 100"
              className={`w-full px-4 py-2.5 rounded-xl border ${errors.amountPaid ? 'border-red-400 focus:ring-red-500/20 focus:border-red-500' : 'border-slate-200 dark:border-[#1d2c44] focus:ring-emerald-500/20 focus:border-emerald-500'} ${paymentMode !== 'Credit' ? 'bg-slate-100 dark:bg-slate-900/60 text-slate-450 dark:text-slate-500 cursor-not-allowed' : 'bg-slate-50 dark:bg-[#131f35] text-slate-800 dark:text-slate-105'} focus:outline-none focus:ring-2 transition-colors`}
              required
            />
            {errors.amountPaid && (
              <p className="mt-1 text-xs text-red-500 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" />
                {errors.amountPaid}
              </p>
            )}
          </div>

          {/* Invoice Summary Details Box */}
          <div className="bg-slate-50 dark:bg-[#131f35] rounded-2xl p-4 border border-slate-100 dark:border-[#1d2c44] flex flex-col justify-center space-y-2">
            <div className="flex justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
              <span>Subtotal:</span>
              <span className="font-mono">₹ {subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
              <span>GST ({settings?.taxRate || 0}%):</span>
              <span className="font-mono">₹ {taxAmount.toFixed(2)}</span>
            </div>
            <div className="border-t border-slate-200/50 dark:border-slate-700/50 pt-2 flex justify-between text-xs font-bold text-slate-850 dark:text-slate-300">
              <span>Total Invoice Amount:</span>
              <span className="font-mono text-slate-900 dark:text-white">₹ {total.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-xs font-semibold text-slate-500 dark:text-slate-450">
              <span>Amount Paid:</span>
              <span className="font-mono text-emerald-600 dark:text-emerald-400">₹ {(parseFloat(amountPaid) || 0).toFixed(2)}</span>
            </div>
            {paymentMode === 'Credit' && (
              <div className="border-t border-dashed border-slate-200/60 dark:border-slate-700/60 pt-1.5 flex justify-between text-sm font-black text-red-600 dark:text-red-400">
                <span>Due Balance:</span>
                <span className="font-mono">₹ {Math.max(0, total - (parseFloat(amountPaid) || 0)).toFixed(2)}</span>
              </div>
            )}
          </div>

        </div>

        {/* Submit button */}
        <div className="pt-2">
          <button
            type="submit"
            className="w-full bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-bold py-3.5 px-6 rounded-xl shadow-md shadow-emerald-500/20 hover:shadow-lg hover:shadow-emerald-500/30 flex justify-center items-center gap-2 transform active:scale-[0.98] transition-all duration-150 cursor-pointer"
          >
            <Save className="w-5 h-5" />
            Generate Invoice & Save Sale
          </button>
        </div>
      </form>
    </div>
  );
}
