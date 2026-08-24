import React, { useState, useMemo } from 'react';
import { Search, Calendar, Filter, Trash2, X, ArrowUpDown, IndianRupee, ShoppingBag, FileText, Users, Percent, ShieldAlert } from 'lucide-react';

export default function SalesTable({ entries, inventory, onDeleteEntry, onSwitchTab, userRole }) {
  // Mode Selection: 'sales' | 'inventory'
  const [ledgerMode, setLedgerMode] = useState('inventory');

  // Sales Filter States
  const [salesDateFilter, setSalesDateFilter] = useState('');
  const [salesCustomerFilter, setSalesCustomerFilter] = useState('');
  
  // Inventory Filter States
  const [inventorySearch, setInventorySearch] = useState('');
  const [inventoryStatusFilter, setInventoryStatusFilter] = useState('all'); // 'all' | 'low' | 'healthy'

  // Sorting State
  const [sortConfig, setSortConfig] = useState({ key: 'name', direction: 'asc' });

  // 1. FILTER LOGIC
  
  // Filtered Sales Ledger
  const filteredSales = useMemo(() => {
    return entries.filter(entry => {
      const matchesDate = !salesDateFilter || entry.date === salesDateFilter;
      const matchesCustomer = !salesCustomerFilter || 
        entry.customerName.toLowerCase().includes(salesCustomerFilter.toLowerCase());
      return matchesDate && matchesCustomer;
    });
  }, [entries, salesDateFilter, salesCustomerFilter]);

  // Filtered Inventory Ledger
  const filteredInventory = useMemo(() => {
    return inventory.filter(item => {
      const matchesSearch = !inventorySearch || 
        item.name.toLowerCase().includes(inventorySearch.toLowerCase());
      
      const isLow = item.stock < 10;
      const matchesStatus = inventoryStatusFilter === 'all' || 
        (inventoryStatusFilter === 'low' && isLow) || 
        (inventoryStatusFilter === 'healthy' && !isLow);

      return matchesSearch && matchesStatus;
    });
  }, [inventory, inventorySearch, inventoryStatusFilter]);

  // 2. SORT LOGIC
  
  const requestSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const sortedSales = useMemo(() => {
    const sortableItems = [...filteredSales];
    if (sortConfig.key) {
      sortableItems.sort((a, b) => {
        let valA = a[sortConfig.key] ?? '';
        let valB = b[sortConfig.key] ?? '';

        if (sortConfig.key === 'date') {
          valA = new Date(valA).getTime();
          valB = new Date(valB).getTime();
        }

        if (typeof valA === 'string') {
          valA = valA.toLowerCase();
          valB = valB.toLowerCase();
        }

        if (valA < valB) return sortConfig.direction === 'asc' ? -1 : 1;
        if (valA > valB) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }
    return sortableItems;
  }, [filteredSales, sortConfig]);

  const sortedInventory = useMemo(() => {
    const sortableItems = [...filteredInventory];
    if (sortConfig.key) {
      sortableItems.sort((a, b) => {
        let valA = a[sortConfig.key] ?? '';
        let valB = b[sortConfig.key] ?? '';

        if (typeof valA === 'string') {
          valA = valA.toLowerCase();
          valB = valB.toLowerCase();
        }

        if (valA < valB) return sortConfig.direction === 'asc' ? -1 : 1;
        if (valA > valB) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }
    return sortableItems;
  }, [filteredInventory, sortConfig]);

  // 3. STATS CALCULATIONS
  
  const salesStats = useMemo(() => {
    const totalRev = filteredSales.reduce((sum, item) => sum + item.total, 0);
    const qty = filteredSales.reduce((sum, item) => sum + item.quantity, 0);
    const totalPaid = filteredSales.reduce((sum, item) => sum + (item.amountPaid !== undefined ? item.amountPaid : item.total), 0);
    const totalDue = filteredSales.reduce((sum, item) => sum + (item.dueBalance || 0), 0);
    return {
      revenue: totalRev.toFixed(2),
      transactions: filteredSales.length,
      qty: qty.toFixed(1),
      collected: totalPaid.toFixed(2),
      dues: totalDue.toFixed(2)
    };
  }, [filteredSales]);

  const inventoryStats = useMemo(() => {
    const totalItems = filteredInventory.length;
    const lowStockCount = filteredInventory.filter(item => item.stock < 10).length;
    const valuation = filteredInventory.reduce((sum, item) => sum + (item.stock * item.costPrice), 0);
    return {
      totalItems,
      lowStockCount,
      valuation: valuation.toFixed(2)
    };
  }, [filteredInventory]);

  // Sort arrow indicator styling
  const getSortIconClass = (key) => {
    if (sortConfig.key === key) {
      return sortConfig.direction === 'asc' ? 'text-emerald-600 dark:text-emerald-450 font-bold' : 'text-emerald-600 dark:text-emerald-450 font-bold rotate-180';
    }
    return 'text-slate-350 dark:text-slate-650 group-hover:text-slate-450';
  };

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* Ledger Mode Selector Tabs */}
      <div className="flex justify-between items-center bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-2 rounded-2xl shadow-sm">
        <div className="flex gap-1.5">
          <button
            onClick={() => {
              setLedgerMode('inventory');
              setSortConfig({ key: 'name', direction: 'asc' });
            }}
            className={`px-5 py-2.5 rounded-xl font-bold text-sm transition-all cursor-pointer ${
              ledgerMode === 'inventory'
                ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400'
                : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            Inventory Stock Ledger
          </button>
          <button
            onClick={() => {
              setLedgerMode('sales');
              setSortConfig({ key: 'date', direction: 'desc' });
            }}
            className={`px-5 py-2.5 rounded-xl font-bold text-sm transition-all cursor-pointer ${
              ledgerMode === 'sales'
                ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400'
                : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            Sales Transactions Ledger
          </button>
        </div>

        <div className="text-xs font-semibold text-slate-400 px-4">
          {ledgerMode === 'inventory' ? 'Current Stockpile' : 'Invoices & Receipts'}
        </div>
      </div>

      {/* STATS WIDGETS DYNAMICALLY SWAPPED */}
      {ledgerMode === 'inventory' ? (
        // Inventory Summary
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 flex items-center gap-4 shadow-sm">
            <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 rounded-xl">
              <ShoppingBag className="w-5.5 h-5.5" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-455 dark:text-slate-500 uppercase tracking-wider">Total Items Stocked</p>
              <h3 className="text-lg font-bold text-slate-800 dark:text-slate-150 mt-0.5">{inventoryStats.totalItems} Varieties</h3>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 flex items-center gap-4 shadow-sm">
            <div className="p-3 bg-red-50 dark:bg-red-950/30 text-red-655 dark:text-red-400 rounded-xl">
              <ShieldAlert className="w-5.5 h-5.5" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-455 dark:text-slate-500 uppercase tracking-wider">Low Stock Warnings</p>
              <h3 className="text-lg font-bold text-slate-800 dark:text-slate-150 mt-0.5">{inventoryStats.lowStockCount} Flags</h3>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 flex items-center gap-4 shadow-sm">
            <div className="p-3 bg-blue-50 dark:bg-blue-950/30 text-blue-650 dark:text-blue-450 rounded-xl">
              <IndianRupee className="w-5.5 h-5.5" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-455 dark:text-slate-500 uppercase tracking-wider">Stock Valuation (Cost)</p>
              <h3 className="text-lg font-bold text-slate-800 dark:text-slate-150 mt-0.5">
                {userRole === 'Staff' ? '🔒 Protected (Staff Mode)' : `₹ ${inventoryStats.valuation}`}
              </h3>
            </div>
          </div>
        </div>
      ) : (
        // Sales Summary
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 flex items-center gap-4 shadow-sm">
            <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 rounded-xl">
              <IndianRupee className="w-5.5 h-5.5" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-455 dark:text-slate-500 uppercase tracking-wider">Ledger Sales Revenue</p>
              <h3 className="text-lg font-bold text-slate-800 dark:text-slate-150 mt-0.5">₹ {salesStats.revenue}</h3>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 flex items-center gap-4 shadow-sm">
            <div className="p-3 bg-blue-50 dark:bg-blue-950/30 text-blue-650 dark:text-blue-450 rounded-xl">
              <FileText className="w-5.5 h-5.5" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-455 dark:text-slate-500 uppercase tracking-wider">Billing count</p>
              <h3 className="text-lg font-bold text-slate-800 dark:text-slate-150 mt-0.5">{salesStats.transactions} Records</h3>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 flex items-center gap-4 shadow-sm">
            <div className="p-3 bg-amber-50 dark:bg-amber-950/30 text-amber-605 dark:text-amber-400 rounded-xl">
              <ShoppingBag className="w-5.5 h-5.5" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-455 dark:text-slate-500 uppercase tracking-wider">Total Quantity Sold</p>
              <h3 className="text-lg font-bold text-slate-800 dark:text-slate-150 mt-0.5">{salesStats.qty} units</h3>
            </div>
          </div>
        </div>
      )}

      {/* FILTER BAR SWAPPED */}
      {ledgerMode === 'inventory' ? (
        // Inventory Filters
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <Filter className="w-4 h-4 text-emerald-500" />
            <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300">Inventory Filter Controls</h4>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Search Vegetable */}
            <div className="relative">
              <input
                type="text"
                value={inventorySearch}
                onChange={(e) => setInventorySearch(e.target.value)}
                placeholder="Search vegetable item name..."
                className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-850 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all placeholder-slate-400"
              />
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              {inventorySearch && (
                <button onClick={() => setInventorySearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-450 hover:text-slate-655 p-0.5 rounded-md hover:bg-slate-200 dark:hover:bg-slate-700">
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Filter by Stock Level */}
            <div>
              <select
                value={inventoryStatusFilter}
                onChange={(e) => setInventoryStatusFilter(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-850 dark:text-slate-205 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-colors"
              >
                <option value="all">Show All Stock levels</option>
                <option value="low">Warning Level: Low Stock Only (&lt; 10)</option>
                <option value="healthy">Healthy Level: Normal Stock Only (&gt;= 10)</option>
              </select>
            </div>
          </div>
        </div>
      ) : (
        // Sales Filters
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <Filter className="w-4 h-4 text-emerald-500" />
            <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300">Sales ledger filter Controls</h4>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Customer Search */}
            <div className="relative">
              <input
                type="text"
                value={salesCustomerFilter}
                onChange={(e) => setSalesCustomerFilter(e.target.value)}
                placeholder="Search by customer name..."
                className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all placeholder-slate-400"
              />
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              {salesCustomerFilter && (
                <button onClick={() => setSalesCustomerFilter('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-450 hover:text-slate-655 p-0.5 rounded-md hover:bg-slate-200 dark:hover:bg-slate-700">
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Date filter */}
            <div className="relative">
              <input
                type="date"
                value={salesDateFilter}
                onChange={(e) => setSalesDateFilter(e.target.value)}
                className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-850 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
              />
              <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              {salesDateFilter && (
                <button onClick={() => setSalesDateFilter('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-450 hover:text-slate-655 p-0.5 rounded-md hover:bg-slate-200 dark:hover:bg-slate-700">
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* DUAL TABLE RENDERING */}
      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          
          {ledgerMode === 'inventory' ? (
            // INVENTORY LEDGER TABLE
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800/80 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <th className="px-6 py-4 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 group transition-colors select-none" onClick={() => requestSort('name')}>
                    <div className="flex items-center gap-1.5">
                      Vegetable Name
                      <ArrowUpDown className={`w-3.5 h-3.5 transition-all ${getSortIconClass('name')}`} />
                    </div>
                  </th>
                  <th className="px-6 py-4 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 group transition-colors select-none text-right" onClick={() => requestSort('stock')}>
                    <div className="flex items-center gap-1.5 justify-end">
                      Stock Level
                      <ArrowUpDown className={`w-3.5 h-3.5 transition-all ${getSortIconClass('stock')}`} />
                    </div>
                  </th>
                  {userRole !== 'Staff' && (
                    <th className="px-6 py-4 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 group transition-colors select-none text-right" onClick={() => requestSort('costPrice')}>
                      <div className="flex items-center gap-1.5 justify-end">
                        Cost Price
                        <ArrowUpDown className={`w-3.5 h-3.5 transition-all ${getSortIconClass('costPrice')}`} />
                      </div>
                    </th>
                  )}
                  <th className="px-6 py-4 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 group transition-colors select-none text-right" onClick={() => requestSort('sellingPrice')}>
                    <div className="flex items-center gap-1.5 justify-end">
                      Selling Price
                      <ArrowUpDown className={`w-3.5 h-3.5 transition-all ${getSortIconClass('sellingPrice')}`} />
                    </div>
                  </th>
                  {userRole !== 'Staff' && <th className="px-6 py-4 text-right">Margin Markup</th>}
                  <th className="px-6 py-4 text-center font-bold">Status Badge</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-slate-700 dark:text-slate-350">
                {sortedInventory.length > 0 ? (
                  sortedInventory.map((item) => {
                    const isLow = item.stock < 10;
                    const margin = item.sellingPrice - item.costPrice;
                    const marginPercent = item.costPrice > 0 ? (margin / item.costPrice * 100) : 0;
                    
                    return (
                      <tr key={item.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors">
                        {/* Vegetable name */}
                        <td className="px-6 py-4 whitespace-nowrap font-bold text-slate-850 dark:text-slate-150">
                          {item.name} <span className="text-[10px] text-slate-450 dark:text-slate-550 font-mono font-normal bg-slate-100 dark:bg-slate-950 px-1.5 py-0.5 rounded ml-1">#{item.code}</span>
                        </td>
                        
                        {/* Stock available */}
                        <td className="px-6 py-4 whitespace-nowrap text-right font-semibold">
                          <span className={isLow ? 'text-red-500 font-bold' : 'text-slate-800 dark:text-slate-200'}>
                            {item.stock}
                          </span>{' '}
                          <span className="text-xs text-slate-400 dark:text-slate-500">({item.unit})</span>
                        </td>
                        
                        {/* Cost rate */}
                        {userRole !== 'Staff' && (
                          <td className="px-6 py-4 whitespace-nowrap text-right font-mono text-slate-550">
                            ₹{item.costPrice.toFixed(2)}
                          </td>
                        )}

                        {/* Retail rate */}
                        <td className="px-6 py-4 whitespace-nowrap text-right font-mono font-bold text-slate-850 dark:text-slate-100">
                          ₹{item.sellingPrice.toFixed(2)}
                        </td>

                        {/* Profit Margin */}
                        {userRole !== 'Staff' && (
                          <td className="px-6 py-4 whitespace-nowrap text-right font-mono">
                            <span className="text-emerald-600 dark:text-emerald-450 font-bold">
                              +₹{margin.toFixed(2)}
                            </span>
                            <span className="text-[10px] text-slate-400 dark:text-slate-500 ml-1.5 bg-slate-100 dark:bg-slate-950 px-1.5 py-0.5 rounded font-semibold">
                              {marginPercent.toFixed(0)}%
                            </span>
                          </td>
                        )}

                        {/* Status Label */}
                        <td className="px-6 py-4 whitespace-nowrap text-center">
                          {isLow ? (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-red-50 dark:bg-red-950/60 text-red-650 dark:text-red-400 border border-red-200 dark:border-red-900/30">
                              Low Stock Alert
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/20">
                              Healthy count
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={userRole === 'Staff' ? '4' : '6'} className="px-6 py-12 text-center text-slate-500 dark:text-slate-400">
                      <div className="flex flex-col items-center justify-center gap-2">
                        <ShoppingBag className="w-8 h-8 text-slate-350 dark:text-slate-750" />
                        <p className="font-semibold text-base">No inventory vegetables match filters</p>
                        <p className="text-xs text-slate-400">Add new vegetables or adjust your search.</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          ) : (
            // SALES TRANSACTIONS LEDGER TABLE (Previously Built)
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800/80 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <th className="px-6 py-4 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 group transition-colors select-none" onClick={() => requestSort('date')}>
                    <div className="flex items-center gap-1.5">
                      Date
                      <ArrowUpDown className={`w-3.5 h-3.5 transition-all ${getSortIconClass('date')}`} />
                    </div>
                  </th>
                  <th className="px-6 py-4 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 group transition-colors select-none" onClick={() => requestSort('customerName')}>
                    <div className="flex items-center gap-1.5">
                      Customer Name
                      <ArrowUpDown className={`w-3.5 h-3.5 transition-all ${getSortIconClass('customerName')}`} />
                    </div>
                  </th>
                  <th className="px-6 py-4 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 group transition-colors select-none" onClick={() => requestSort('itemName')}>
                    <div className="flex items-center gap-1.5">
                      Vegetable Item
                      <ArrowUpDown className={`w-3.5 h-3.5 transition-all ${getSortIconClass('itemName')}`} />
                    </div>
                  </th>
                  <th className="px-6 py-4 text-right">Quantity</th>
                  <th className="px-6 py-4 text-right">Price/Unit</th>
                  <th className="px-6 py-4 text-right">GST Tax</th>
                  <th className="px-6 py-4 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 group transition-colors select-none text-right" onClick={() => requestSort('total')}>
                    <div className="flex items-center gap-1.5 justify-end">
                      Invoice Total
                      <ArrowUpDown className={`w-3.5 h-3.5 transition-all ${getSortIconClass('total')}`} />
                    </div>
                  </th>
                  <th className="px-6 py-4 text-left">Payment Status</th>
                  {userRole !== 'Staff' && <th className="px-6 py-4 text-center">Action</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-slate-700 dark:text-slate-350">
                {sortedSales.length > 0 ? (
                  sortedSales.map((entry) => (
                    <tr key={entry.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap font-medium text-slate-550 dark:text-slate-400">
                        {entry.date}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap font-semibold text-slate-800 dark:text-slate-100">
                        {entry.customerName}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-100/50 dark:border-emerald-900/30">
                          {entry.itemName}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right font-medium">
                        {entry.quantity} <span className="text-xs text-slate-400 dark:text-slate-500">({entry.unit})</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right font-mono text-slate-550">
                        ₹{entry.price.toFixed(2)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right font-mono text-slate-400 text-xs">
                        ₹{(entry.taxAmount || 0).toFixed(2)} <span className="text-[10px]">({entry.taxRate || 0}%)</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right font-bold text-slate-900 dark:text-slate-100 font-mono">
                        ₹{entry.total.toFixed(2)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-left text-xs font-semibold">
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
                      {userRole !== 'Staff' && (
                        <td className="px-6 py-4 whitespace-nowrap text-center">
                          <button
                            onClick={() => {
                              if (confirm(`Delete sale entry of ₹${entry.total} for ${entry.customerName}?`)) {
                                onDeleteEntry(entry.id);
                              }
                            }}
                            className="text-slate-400 hover:text-red-500 dark:hover:text-red-400 p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors inline-flex items-center justify-center cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      )}
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={userRole === 'Staff' ? '7' : '8'} className="px-6 py-12 text-center text-slate-550 dark:text-slate-400">
                      <div className="flex flex-col items-center justify-center gap-2">
                        <ShoppingBag className="w-8 h-8 text-slate-350 dark:text-slate-750" />
                        <p className="font-semibold text-base">No billing entries match filters</p>
                        <p className="text-xs text-slate-400">Create new sale entries in the Billing/Sales tab.</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
        
        {/* FOOTER TOTALS DETAILS */}
        <div className="bg-slate-50 dark:bg-slate-800/30 px-6 py-4 border-t border-slate-100 dark:border-slate-800/60 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs font-semibold text-slate-500 dark:text-slate-400">
          {ledgerMode === 'inventory' ? (
            <>
              <div>
                Showing {sortedInventory.length} of {inventory.length} vegetables
              </div>
              <div className="text-sm font-bold text-emerald-600 dark:text-emerald-450 bg-emerald-50 dark:bg-emerald-950/20 px-3 py-1.5 rounded-xl border border-emerald-100 dark:border-emerald-900/30">
                {userRole === 'Staff' ? 'Stock Valuation: 🔒 Hidden' : `Filtered Stock Value: ₹ ${filteredInventory.reduce((sum, item) => sum + (item.stock * item.costPrice), 0).toFixed(2)}`}
              </div>
            </>
          ) : (
            <>
              <div>
                Showing {sortedSales.length} of {entries.length} records
              </div>
              <div className="flex flex-wrap items-center gap-4">
                <div>
                  Filtered Qty: <span className="text-slate-850 dark:text-slate-200 font-bold">{salesStats.qty}</span>
                </div>
                <div className="text-sm font-bold text-slate-600 dark:text-slate-355 bg-slate-50 dark:bg-slate-800/40 px-3 py-1.5 rounded-xl border border-slate-150 dark:border-slate-800 flex items-center gap-1.5">
                  Billed: <span className="font-mono text-slate-800 dark:text-slate-200">₹ {salesStats.revenue}</span>
                </div>
                <div className="text-sm font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/5 dark:bg-emerald-950/20 px-3 py-1.5 rounded-xl border border-emerald-100/50 dark:border-emerald-900/30 flex items-center gap-1.5">
                  Collected: <span className="font-mono">₹ {salesStats.collected}</span>
                </div>
                {parseFloat(salesStats.dues) > 0 && (
                  <div className="text-sm font-bold text-red-655 dark:text-red-400 bg-red-500/5 dark:bg-red-950/20 px-3 py-1.5 rounded-xl border border-red-100/50 dark:border-red-900/30 flex items-center gap-1.5">
                    Dues: <span className="font-mono">₹ {salesStats.dues}</span>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>

    </div>
  );
}
