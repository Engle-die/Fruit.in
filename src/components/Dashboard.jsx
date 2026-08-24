import React, { useMemo } from 'react';
import { IndianRupee, FileText, AlertTriangle, Users, ArrowUpRight, ChevronRight, PlusCircle } from 'lucide-react';

export default function Dashboard({ entries, inventory, vendors, onSwitchTab }) {
  // Get today's date in YYYY-MM-DD
  const getTodayDate = () => {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  };

  const todayStr = getTodayDate();

  // 1. Calculations
  const stats = useMemo(() => {
    // Filter sales for today
    const todaySales = entries.filter(e => e.date === todayStr);
    const totalSalesToday = todaySales.reduce((sum, item) => sum + item.total, 0);
    const totalOrdersToday = todaySales.length;

    // Filter low stock items (quantity < 10)
    const lowStockItems = inventory.filter(item => item.stock < 10);
    const lowStockCount = lowStockItems.length;

    // Total outstanding vendor dues
    const totalVendorDues = vendors.reduce((sum, item) => sum + (item.active ? item.dues : 0), 0);

    return {
      salesToday: totalSalesToday.toFixed(2),
      ordersToday: totalOrdersToday,
      lowStockCount,
      lowStockItems,
      vendorDues: totalVendorDues.toFixed(2)
    };
  }, [entries, inventory, vendors, todayStr]);

  // 2. Vegetable sales breakdown for graphical chart
  const vegSalesBreakdown = useMemo(() => {
    // Map of veg name to total sold amount
    const mapping = {};
    
    // Initialize with 0 for all items in inventory
    inventory.forEach(item => {
      mapping[item.name] = 0;
    });

    // Populate actual sales
    entries.forEach(entry => {
      if (mapping[entry.itemName] !== undefined) {
        mapping[entry.itemName] += entry.total;
      } else {
        mapping[entry.itemName] = entry.total;
      }
    });

    // Convert to sorted array
    const dataList = Object.keys(mapping).map(name => ({
      name,
      amount: mapping[name]
    })).filter(item => item.amount > 0);

    // Sort by sales amount descending
    dataList.sort((a, b) => b.amount - a.amount);

    // Take top 5
    const topSales = dataList.slice(0, 5);
    const maxAmount = topSales.length > 0 ? Math.max(...topSales.map(d => d.amount)) : 1;

    return topSales.map(item => ({
      ...item,
      percentage: (item.amount / maxAmount) * 100
    }));
  }, [entries, inventory]);

  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* Welcome Header */}
      <div>
        <h2 className="text-2xl md:text-3xl font-extrabold text-slate-800 dark:text-slate-100">
          Mandi Operations Center
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5">
          Real-time summary of today's retail sales, critical inventory status, and vendor account dues.
        </p>
      </div>

      {/* Stats Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Card 1: Today's Revenue */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div className="p-3 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 rounded-2xl">
              <IndianRupee className="w-6 h-6" />
            </div>
            <span className="text-[10px] font-black text-emerald-650 bg-emerald-100 dark:bg-emerald-950 px-2 py-0.5 rounded-full uppercase tracking-wider">
              Today
            </span>
          </div>
          <div className="mt-4">
            <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Today's Revenue</p>
            <h3 className="text-2xl font-black text-slate-800 dark:text-slate-50 mt-1">₹ {stats.salesToday}</h3>
          </div>
        </div>

        {/* Card 2: Today's Orders */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div className="p-3 bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 rounded-2xl">
              <FileText className="w-6 h-6" />
            </div>
            <span className="text-[10px] font-black text-blue-600 bg-blue-100 dark:bg-blue-950 px-2 py-0.5 rounded-full uppercase tracking-wider">
              Ledger
            </span>
          </div>
          <div className="mt-4">
            <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Total Sales Count</p>
            <h3 className="text-2xl font-black text-slate-800 dark:text-slate-50 mt-1">{stats.ordersToday} Bills</h3>
          </div>
        </div>

        {/* Card 3: Low Stock Alerts */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div className="p-3 bg-amber-50 dark:bg-amber-950/65 text-amber-600 dark:text-amber-400 rounded-2xl">
              <AlertTriangle className="w-6 h-6" />
            </div>
            {stats.lowStockCount > 0 && (
              <span className="text-[10px] font-black text-red-600 bg-red-100 dark:bg-red-950/50 px-2.5 py-0.5 rounded-full uppercase tracking-wider animate-pulse">
                Action Required
              </span>
            )}
          </div>
          <div className="mt-4">
            <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Low Stock items</p>
            <h3 className="text-2xl font-black text-slate-800 dark:text-slate-50 mt-1">{stats.lowStockCount} Items</h3>
          </div>
        </div>

        {/* Card 4: Vendor Outstanding Dues */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div className="p-3 bg-violet-50 dark:bg-violet-950/60 text-violet-600 dark:text-violet-400 rounded-2xl">
              <Users className="w-6 h-6" />
            </div>
            <span className="text-[10px] font-black text-violet-650 bg-violet-100 dark:bg-violet-950 px-2 py-0.5 rounded-full uppercase tracking-wider">
              Payables
            </span>
          </div>
          <div className="mt-4">
            <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Vendor Dues Balance</p>
            <h3 className="text-2xl font-black text-slate-800 dark:text-slate-50 mt-1">₹ {stats.vendorDues}</h3>
          </div>
        </div>

      </div>

      {/* Grid: Low Stock & Sales Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Side: Low Stock Alerts list */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 shadow-sm lg:col-span-7 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-500" />
                Critical Inventory alerts
              </h3>
              <span className="text-xs font-bold text-slate-400 dark:text-slate-500 bg-slate-50 dark:bg-slate-800 px-3 py-1 rounded-lg">
                Threshold: &lt;10 units
              </span>
            </div>

            {stats.lowStockItems.length > 0 ? (
              <div className="space-y-4 max-h-72 overflow-y-auto pr-2 scrollbar-thin">
                {stats.lowStockItems.map((item) => (
                  <div 
                    key={item.id}
                    className="flex items-center justify-between p-3.5 bg-red-50/40 dark:bg-red-950/10 border border-red-100/50 dark:border-red-900/10 rounded-xl hover:border-red-200 dark:hover:border-red-900/35 transition-colors"
                  >
                    <div>
                      <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">{item.name}</h4>
                      <p className="text-xs text-red-500 dark:text-red-400 font-semibold mt-0.5">
                        Only {item.stock} {item.unit} remaining
                      </p>
                    </div>
                    <button
                      onClick={() => onSwitchTab('stock-entry')}
                      className="flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-450 hover:text-emerald-700 bg-emerald-50 dark:bg-emerald-950 px-3 py-1.5 rounded-lg border border-emerald-100 dark:border-emerald-900/30 transition-colors cursor-pointer"
                    >
                      <PlusCircle className="w-3.5 h-3.5" />
                      Add Stock
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-12 text-center text-slate-400 dark:text-slate-500">
                <p className="font-semibold text-base text-emerald-600 dark:text-emerald-400">✓ All stock counts healthy</p>
                <p className="text-xs text-slate-400 mt-1">No items currently fall below the warning threshold.</p>
              </div>
            )}
          </div>
          
          <div className="border-t border-slate-100 dark:border-slate-800/60 pt-4 mt-6">
            <button
              onClick={() => onSwitchTab('table')}
              className="text-xs font-bold text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-250 flex items-center gap-0.5 hover:underline cursor-pointer"
            >
              View Full Stock Ledger
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Right Side: Sales Bar Chart */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 shadow-sm lg:col-span-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <ArrowUpRight className="w-5 h-5 text-emerald-500" />
                Top Sales by Vegetable
              </h3>
            </div>

            {vegSalesBreakdown.length > 0 ? (
              <div className="space-y-5">
                {vegSalesBreakdown.map((item, index) => (
                  <div key={index} className="space-y-1.5">
                    <div className="flex justify-between text-xs font-bold text-slate-700 dark:text-slate-350">
                      <span>{item.name}</span>
                      <span className="font-mono text-slate-800 dark:text-slate-100">₹{item.amount.toFixed(0)}</span>
                    </div>
                    {/* Visual Bar */}
                    <div className="w-full bg-slate-100 dark:bg-slate-800 h-3 rounded-full overflow-hidden">
                      <div 
                        className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                        style={{ width: `${item.percentage}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-16 text-center text-slate-450 dark:text-slate-500">
                <p className="font-semibold text-sm">No sales logged yet</p>
                <p className="text-xs text-slate-400 mt-1">Submit billing entries under Quick Entry to populate charts.</p>
              </div>
            )}
          </div>
          
          <div className="border-t border-slate-100 dark:border-slate-800/60 pt-4 mt-6">
            <button
              onClick={() => onSwitchTab('quick-entry')}
              className="text-xs font-bold text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-250 flex items-center gap-0.5 hover:underline cursor-pointer"
            >
              Generate New Invoice Bill
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

      </div>

    </div>
  );
}
