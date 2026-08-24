import React, { useState, useEffect } from 'react';
import { Truck, Scale, User, PlusCircle, AlertCircle, IndianRupee } from 'lucide-react';

export default function StockEntry({ inventory, vendors, onAddStock, showToast }) {
  // Form State
  const [selectedVegId, setSelectedVegId] = useState('');
  const [selectedVeg, setSelectedVeg] = useState(null);
  const [quantity, setQuantity] = useState('');
  const [selectedVendorId, setSelectedVendorId] = useState('');
  const [costPrice, setCostPrice] = useState('');
  const [sellingPrice, setSellingPrice] = useState('');
  const [totalCost, setTotalCost] = useState(0);

  // Errors state
  const [errors, setErrors] = useState({});

  // Monitor selected vegetable to pre-fill cost & selling prices
  useEffect(() => {
    if (selectedVegId) {
      const veg = inventory.find(item => item.id === selectedVegId);
      if (veg) {
        setSelectedVeg(veg);
        setCostPrice(veg.costPrice ? veg.costPrice.toString() : '');
        setSellingPrice(veg.sellingPrice ? veg.sellingPrice.toString() : '');
      }
    } else {
      setSelectedVeg(null);
      setCostPrice('');
      setSellingPrice('');
    }
  }, [selectedVegId, inventory]);

  // Calculate total batch cost in real-time
  useEffect(() => {
    const qVal = parseFloat(quantity);
    const cVal = parseFloat(costPrice);
    if (!isNaN(qVal) && !isNaN(cVal) && qVal >= 0 && cVal >= 0) {
      setTotalCost(Math.round(qVal * cVal * 100) / 100);
    } else {
      setTotalCost(0);
    }
  }, [quantity, costPrice]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const newErrors = {};

    if (!selectedVegId) {
      newErrors.item = 'Please select a vegetable';
    }
    if (!selectedVendorId) {
      newErrors.vendor = 'Please select a vendor';
    }

    const qVal = parseFloat(quantity);
    if (isNaN(qVal) || qVal <= 0) {
      newErrors.quantity = 'Quantity must be greater than 0';
    }

    const cVal = parseFloat(costPrice);
    if (isNaN(cVal) || cVal < 0) {
      newErrors.costPrice = 'Cost price must be 0 or greater';
    }

    const sVal = parseFloat(sellingPrice);
    if (isNaN(sVal) || sVal < 0) {
      newErrors.sellingPrice = 'Selling price must be 0 or greater';
    }

    if (newErrors.item || newErrors.vendor || newErrors.quantity || newErrors.costPrice || (newErrors.sellingPrice && sVal < 0)) {
      setErrors(newErrors);
      return;
    }

    // Call shared state handler
    onAddStock({
      vegId: selectedVegId,
      quantity: qVal,
      vendorId: selectedVendorId,
      costPrice: cVal,
      sellingPrice: sVal,
      totalCost
    });

    const vendorName = vendors.find(v => v.id === selectedVendorId)?.name || 'Vendor';
    showToast(`Stock added! Received ${qVal} ${selectedVeg.unit} of ${selectedVeg.name} from ${vendorName}`, 'success');

    // Reset Form
    setSelectedVegId('');
    setQuantity('');
    setSelectedVendorId('');
    setCostPrice('');
    setSelectedVeg(null);
    setSellingPrice('');
    setTotalCost(0);
    setErrors({});
  };

  return (
    <div className="bg-white dark:bg-[#0f172a] rounded-2xl border border-slate-100 dark:border-slate-800/80 p-6 md:p-8 shadow-sm">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2.5">
          <Truck className="w-5.5 h-5.5 text-emerald-500" />
          Mandi Incoming Stock Intake
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold mt-1">
          Record fresh inventory items arriving from suppliers. Updates available stock and vendor balance dues.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Select Vegetable Item */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-350 mb-2">
              Select Vegetable
            </label>
            <select
              value={selectedVegId}
              onChange={(e) => {
                setSelectedVegId(e.target.value);
                if (errors.item) setErrors(prev => ({ ...prev, item: null }));
              }}
              className={`w-full px-4 py-3 rounded-xl border ${errors.item ? 'border-red-400 focus:ring-red-500/20' : 'border-slate-200 dark:border-[#1d2c44]'} bg-slate-50 dark:bg-[#131f35] text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-colors text-xs font-semibold`}
              required
            >
              <option value="">-- Choose Vegetable --</option>
              {inventory.map(item => (
                <option key={item.id} value={item.id}>
                  {item.name} (Current Stock: {item.stock} {item.unit})
                </option>
              ))}
            </select>
            {errors.item && (
              <p className="mt-1 text-[11px] text-red-500 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" />
                {errors.item}
              </p>
            )}
          </div>

          {/* Select Vendor/Supplier */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-350 mb-2 flex items-center gap-1.5">
              <User className="w-4 h-4 text-slate-400" />
              Vendor/Supplier
            </label>
            <select
              value={selectedVendorId}
              onChange={(e) => {
                setSelectedVendorId(e.target.value);
                if (errors.vendor) setErrors(prev => ({ ...prev, vendor: null }));
              }}
              className={`w-full px-4 py-3 rounded-xl border ${errors.vendor ? 'border-red-400 focus:ring-red-500/20' : 'border-slate-200 dark:border-[#1d2c44]'} bg-slate-50 dark:bg-[#131f35] text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-colors text-xs font-semibold`}
              required
            >
              <option value="">-- Choose Vendor --</option>
              {vendors.filter(v => v.active).map(v => (
                <option key={v.id} value={v.id}>
                  {v.name} (Dues: ₹{v.dues})
                </option>
              ))}
            </select>
            {errors.vendor && (
              <p className="mt-1 text-[11px] text-red-500 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" />
                {errors.vendor}
              </p>
            )}
          </div>

          {/* Incoming Weight/Quantity */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-350 mb-2 flex items-center gap-1.5">
              <Scale className="w-4 h-4 text-slate-400" />
              Quantity Arrived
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
              placeholder="e.g., 50, 100"
              className={`w-full px-4 py-3 rounded-xl border ${errors.quantity ? 'border-red-400 focus:ring-red-500/20' : 'border-slate-200 dark:border-[#1d2c44]'} bg-slate-50 dark:bg-[#131f35] text-slate-800 dark:text-slate-105 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-colors text-xs font-semibold`}
              required
            />
            {errors.quantity && (
              <p className="mt-1 text-[11px] text-red-500 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" />
                {errors.quantity}
              </p>
            )}
          </div>

          {/* Cost Price per Unit */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-350 mb-2 flex items-center gap-1.5">
              <span className="text-slate-400 text-xs font-semibold">₹</span>
              Cost Price (Buy Rate / unit)
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={costPrice}
              onChange={(e) => {
                setCostPrice(e.target.value);
                if (errors.costPrice) setErrors(prev => ({ ...prev, costPrice: null }));
              }}
              placeholder="e.g., 25"
              className={`w-full px-4 py-3 rounded-xl border ${errors.costPrice ? 'border-red-400 focus:ring-red-500/20' : 'border-slate-200 dark:border-[#1d2c44]'} bg-slate-50 dark:bg-[#131f35] text-slate-800 dark:text-slate-105 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-colors text-xs font-semibold`}
              required
            />
            {errors.costPrice && (
              <p className="mt-1 text-[11px] text-red-500 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" />
                {errors.costPrice}
              </p>
            )}
          </div>

          {/* Retail Selling Price per Unit */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-350 mb-2 flex items-center gap-1.5">
              <span className="text-slate-400 text-xs font-semibold">₹</span>
              Selling Price (Sell Rate / unit)
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={sellingPrice}
              onChange={(e) => {
                setSellingPrice(e.target.value);
                if (errors.sellingPrice) setErrors(prev => ({ ...prev, sellingPrice: null }));
              }}
              placeholder="e.g., 40"
              className={`w-full px-4 py-3 rounded-xl border ${errors.sellingPrice ? 'border-red-400 focus:ring-red-500/20' : 'border-slate-200 dark:border-[#1d2c44]'} bg-slate-50 dark:bg-[#131f35] text-slate-800 dark:text-slate-105 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-colors text-xs font-semibold`}
              required
            />
            {errors.sellingPrice && (
              <p className="mt-1 text-[11px] text-red-500 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" />
                {errors.sellingPrice}
              </p>
            )}
          </div>

          {/* Batch Total Cost Valuation */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-350 mb-2">
              Batch Cost Valuation
            </label>
            <div className="relative">
              <div className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-[#1d2c44] bg-slate-100 dark:bg-[#131f35] text-slate-800 dark:text-slate-200 text-xs font-black select-none flex items-center justify-between">
                <span>₹ {totalCost.toFixed(2)}</span>
                <span className="text-[10px] font-black text-emerald-500 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-1 rounded border border-emerald-100/50 dark:border-emerald-900/30">
                  Pending Payable
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Submit button */}
        <div className="pt-2">
          <button
            type="submit"
            className="w-full bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-bold py-3.5 px-6 rounded-xl shadow-md shadow-emerald-500/20 hover:shadow-lg hover:shadow-emerald-500/30 flex justify-center items-center gap-2 transform active:scale-[0.98] transition-all duration-150 cursor-pointer text-xs"
          >
            <PlusCircle className="w-4 h-4" />
            Receive Stock & Log Invoice
          </button>
        </div>
      </form>
    </div>
  );
}
