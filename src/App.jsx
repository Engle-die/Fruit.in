import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Receipt, 
  Truck, 
  TableProperties, 
  Users, 
  Settings as SettingsIcon, 
  Sun, 
  Moon, 
  Leaf, 
  CheckCircle, 
  X, 
  ShieldAlert,
  Table
} from 'lucide-react';
import Dashboard from './components/Dashboard';
import EntryForm from './components/EntryForm';
import StockEntry from './components/StockEntry';
import SalesTable from './components/SalesTable';
import Vendors from './components/Vendors';
import Settings from './components/Settings';
import QuickBillingTable from './components/QuickBillingTable';

// Mock initial data
const INITIAL_INVENTORY = [
  { id: '1', code: 101, name: 'Tomato (Tamatar)', stock: 24.5, unit: 'Kg', costPrice: 28, sellingPrice: 40 },
  { id: '2', code: 102, name: 'Potato (Aloo)', stock: 45.0, unit: 'Kg', costPrice: 20, sellingPrice: 30 },
  { id: '3', code: 103, name: 'Onion (Pyaz)', stock: 8.0, unit: 'Kg', costPrice: 35, sellingPrice: 50 },
  { id: '4', code: 104, name: 'Spinach (Palak)', stock: 15.0, unit: 'Bunch', costPrice: 15, sellingPrice: 25 },
  { id: '5', code: 105, name: 'Carrot (Gajar)', stock: 5.5, unit: 'Kg', costPrice: 42, sellingPrice: 60 },
  { id: '6', code: 106, name: 'Cabbage (Patta Gobhi)', stock: 20.0, unit: 'Kg', costPrice: 22, sellingPrice: 35 },
  { id: '7', code: 107, name: 'Cauliflower (Phool Gobhi)', stock: 12.0, unit: 'Piece', costPrice: 30, sellingPrice: 45 },
  { id: '8', code: 108, name: 'Green Peas (Matar)', stock: 6.0, unit: 'Kg', costPrice: 55, sellingPrice: 80 },
  { id: '9', code: 109, name: 'Coriander (Hara Dhania)', stock: 4.0, unit: 'Bunch', costPrice: 8, sellingPrice: 15 },
  { id: '10', code: 110, name: 'Ginger (Adrak)', stock: 11.5, unit: 'Kg', costPrice: 85, sellingPrice: 120 },
  { id: '11', code: 111, name: 'Garlic (Lahsun)', stock: 9.0, unit: 'Kg', costPrice: 110, sellingPrice: 150 }
];

const INITIAL_VENDORS = [
  { id: 'v1', name: 'Verma Ji Mandi Arhatiya', phone: '9876543210', dues: 4500, active: true },
  { id: 'v2', name: 'Sanjay Vegetable Farms', phone: '9812345678', dues: 1200, active: true },
  { id: 'v3', name: 'Hari Om Organic Supplies', phone: '9765432109', dues: 0, active: true },
  { id: 'v4', name: 'Bharat Seed & Greens', phone: '9555667788', dues: 800, active: false }
];

const DEFAULT_SETTINGS = {
  storeName: 'FreshVeg Retail Mandi',
  taxRate: 5, // % GST
  discountRate: 0, // % Discount
  userRole: 'Admin' // Admin or Staff
};

const INITIAL_SALES = [
  { id: 'mock-1', date: '2026-07-18', customerName: 'Amit Sharma', itemName: 'Tomato (Tamatar)', quantity: 2.5, price: 40, taxRate: 5, taxAmount: 5, total: 105, unit: 'Kg' },
  { id: 'mock-2', date: '2026-07-18', customerName: 'Priya Patel', itemName: 'Spinach (Palak)', quantity: 3.0, price: 25, taxRate: 5, taxAmount: 3.75, total: 78.75, unit: 'Bunch' },
  { id: 'mock-3', date: '2026-07-17', customerName: 'Walk-in Customer', itemName: 'Potato (Aloo)', quantity: 5.0, price: 30, taxRate: 5, taxAmount: 7.5, total: 157.5, unit: 'Kg' },
  { id: 'mock-4', date: '2026-07-17', customerName: 'Rajesh Kumar', itemName: 'Onion (Pyaz)', quantity: 1.5, price: 50, taxRate: 5, taxAmount: 3.75, total: 78.75, unit: 'Kg' },
  { id: 'mock-5', date: '2026-07-16', customerName: 'Walk-in Customer', itemName: 'Carrot (Gajar)', quantity: 0.75, price: 60, taxRate: 5, taxAmount: 2.25, total: 47.25, unit: 'Kg' }
];

export default function App() {
  // 1. Shared States
  const [entries, setEntries] = useState(() => {
    const saved = localStorage.getItem('fresh_veg_sales_records');
    return saved ? JSON.parse(saved) : INITIAL_SALES;
  });

  const [inventory, setInventory] = useState(() => {
    const saved = localStorage.getItem('fresh_veg_inventory_records');
    return saved ? JSON.parse(saved) : INITIAL_INVENTORY;
  });

  const [vendors, setVendors] = useState(() => {
    const saved = localStorage.getItem('fresh_veg_vendors_records');
    return saved ? JSON.parse(saved) : INITIAL_VENDORS;
  });

  const [settings, setSettings] = useState(() => {
    const saved = localStorage.getItem('fresh_veg_settings');
    return saved ? JSON.parse(saved) : DEFAULT_SETTINGS;
  });

  const [activeTab, setActiveTab] = useState('dashboard');
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem('theme') === 'dark';
  });
  const [toast, setToast] = useState(null);
  const [deferredPrompt, setDeferredPrompt] = useState(null);

  // 2. LocalStorage Caching Hooks
  useEffect(() => {
    localStorage.setItem('fresh_veg_sales_records', JSON.stringify(entries));
  }, [entries]);

  useEffect(() => {
    localStorage.setItem('fresh_veg_inventory_records', JSON.stringify(inventory));
  }, [inventory]);

  useEffect(() => {
    localStorage.setItem('fresh_veg_vendors_records', JSON.stringify(vendors));
  }, [vendors]);

  useEffect(() => {
    localStorage.setItem('fresh_veg_settings', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    const root = window.document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  // PWA Install Prompt Listener
  useEffect(() => {
    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallApp = () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    deferredPrompt.userChoice.then((choiceResult) => {
      if (choiceResult.outcome === 'accepted') {
        showToast('App installation started!', 'success');
      }
      setDeferredPrompt(null);
    });
  };

  // Global Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Only respond to Alt key combinations
      if (!e.altKey) return;
      const key = e.key.toLowerCase();
      // Theme toggle (Alt + B)
      if (key === 'b') {
        e.preventDefault();
        setDarkMode(prev => !prev);
      }
      // Dashboard (Alt + D)
      else if (key === 'd') {
        e.preventDefault();
        setActiveTab('dashboard');
      }
      // Quick Billing (Alt + E)
      else if (key === 'e') {
        e.preventDefault();
        setActiveTab('quick-entry');
      }
      // Entry Table (Alt + T)
      else if (key === 't') {
        e.preventDefault();
        setActiveTab('entry-table');
      }
      // Mandi Stock Intake (Alt + I)
      else if (key === 'i') {
        e.preventDefault();
        setActiveTab('stock-entry');
      }
      // Ledger Records (Alt + L)
      else if (key === 'l') {
        e.preventDefault();
        setActiveTab('table');
      }
      // Suppliers/Vendors (Alt + V)
      else if (key === 'v') {
        e.preventDefault();
        setActiveTab('vendors');
      }
      // System Settings (Alt + S)
      else if (key === 's') {
        e.preventDefault();
        setActiveTab('settings');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // 3. Notification system
  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  // 4. State Modification Transactions
  
  // BILLING Checkout: Decreases inventory stock, logs sale
  const handleAddEntry = (newSale) => {
    // 1. Subtract stock from inventory
    setInventory(prevInv => 
      prevInv.map(item => {
        if (item.name === newSale.itemName) {
          // Subtract stock
          const remainingStock = Math.round((item.stock - newSale.quantity) * 100) / 100;
          return {
            ...item,
            stock: remainingStock
          };
        }
        return item;
      })
    );

    // 2. Add sales record with unique ID
    const entryWithId = {
      ...newSale,
      id: `sale-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    };
    setEntries(prevSales => [entryWithId, ...prevSales]);
  };

  // REVERT SALE: Restores inventory stock, removes sale record
  const handleDeleteEntry = (saleId) => {
    const saleToDelete = entries.find(s => s.id === saleId);
    if (!saleToDelete) return;

    // 1. Restore inventory stock
    setInventory(prevInv => 
      prevInv.map(item => {
        if (item.name === saleToDelete.itemName) {
          return {
            ...item,
            stock: Math.round((item.stock + saleToDelete.quantity) * 100) / 100
          };
        }
        return item;
      })
    );

    // 2. Remove sale record
    setEntries(prevSales => prevSales.filter(s => s.id !== saleId));
    showToast(`Reverted sale of ₹${saleToDelete.total} and restored item stock.`, 'info');
  };

  // MANDI STOCK ARRIVAL: Increments inventory, updates prices, increases vendor dues
  const handleAddStock = ({ vegId, quantity, vendorId, costPrice, sellingPrice, totalCost }) => {
    // 1. Update inventory stock, cost price, and selling price
    setInventory(prevInv => 
      prevInv.map(item => {
        if (item.id === vegId) {
          return {
            ...item,
            stock: Math.round((item.stock + quantity) * 100) / 100,
            costPrice,
            sellingPrice
          };
        }
        return item;
      })
    );

    // 2. Add to outstanding vendor dues
    setVendors(prevVendors => 
      prevVendors.map(vendor => {
        if (vendor.id === vendorId) {
          return {
            ...vendor,
            dues: Math.round((vendor.dues + totalCost) * 100) / 100
          };
        }
        return vendor;
      })
    );
  };

  // Vendor dues settlement
  const handleClearVendorDues = (vendorId) => {
    const vendor = vendors.find(v => v.id === vendorId);
    if (!vendor) return;

    setVendors(prevVendors => 
      prevVendors.map(v => {
        if (v.id === vendorId) {
          return { ...v, dues: 0 };
        }
        return v;
      })
    );
    showToast(`Cleared outstanding dues of ₹${vendor.dues} for ${vendor.name}`, 'success');
  };

  // Register vendor
  const handleAddVendor = (newVendor) => {
    const vendorWithId = {
      ...newVendor,
      id: `v-${Date.now()}`
    };
    setVendors(prev => [...prev, vendorWithId]);
  };

  // Update Settings config
  const handleUpdateSettings = (newSettings) => {
    setSettings(newSettings);
  };

  // Render navigation tabs helper
  const sidebarItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'quick-entry', label: 'Quick Billing (POS)', icon: Receipt },
    { id: 'entry-table', label: 'Entry Table', icon: Table },
    { id: 'stock-entry', label: 'Mandi Stock Intake', icon: Truck },
    { id: 'table', label: 'Ledger Records', icon: TableProperties },
    { id: 'vendors', label: 'Suppliers/Vendors', icon: Users },
    { id: 'settings', label: 'System Settings', icon: SettingsIcon },
  ];

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 font-sans transition-colors duration-200">
      
      {/* Floating Notifications Toast */}
      {toast && (
        <div className="fixed top-5 right-5 z-50 animate-bounce-short">
          <div className={`flex items-center gap-3 px-5 py-3.5 border rounded-2xl shadow-xl text-sm font-semibold transition-all ${
            toast.type === 'success' 
              ? 'bg-emerald-600 border-emerald-500 text-white' 
              : 'bg-slate-800 border-slate-700 text-white dark:bg-slate-900'
          }`}>
            <CheckCircle className="w-5 h-5 flex-shrink-0" />
            <span>{toast.message}</span>
            <button onClick={() => setToast(null)} className="ml-2 hover:opacity-80 p-0.5 rounded cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* LEFT SIDEBAR NAVIGATION PANEL */}
      <aside className="w-16 md:w-64 bg-white dark:bg-slate-900 border-r border-slate-100 dark:border-slate-800 flex flex-col justify-between sticky top-0 h-screen transition-all duration-200">
        
        <div>
          {/* Logo Brand Header */}
          <div className="p-4 md:p-6 border-b border-slate-50 dark:border-slate-800/50 flex items-center gap-3">
            <div className="p-2 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 rounded-xl">
              <Leaf className="w-5 h-5 md:w-6 md:h-6 animate-pulse" />
            </div>
            <div className="hidden md:block">
              <h1 className="text-base font-black text-slate-850 dark:text-white leading-none">
                {settings.storeName.length > 18 ? settings.storeName.substr(0, 16) + '...' : settings.storeName}
              </h1>
              <span className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold tracking-wider uppercase block mt-1">
                Role: {settings.userRole}
              </span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="p-3 space-y-1.5">
            {sidebarItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              
              // Map dynamic keyboard shortcuts for tooltips
              const shortcutMap = {
                'dashboard': 'Alt + D',
                'quick-entry': 'Alt + E',
                'entry-table': 'Alt + T',
                'stock-entry': 'Alt + I',
                'table': 'Alt + L',
                'vendors': 'Alt + V',
                'settings': 'Alt + S'
              };
              const titleText = `${item.label} (${shortcutMap[item.id] || ''})`;
              
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3.5 px-3 py-3 rounded-xl font-bold text-sm transition-all duration-150 cursor-pointer ${
                    isActive 
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-405' 
                      : 'text-slate-500 hover:text-slate-800 dark:text-slate-450 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                  }`}
                  title={titleText}
                >
                  <Icon className="w-5 h-5 flex-shrink-0" />
                  <span className="hidden md:inline">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer */}
        <div className="p-4 md:p-6 border-t border-slate-50 dark:border-slate-800/50 flex items-center justify-between">
          <div className="hidden md:flex flex-col text-[10px] text-slate-400 dark:text-slate-500">
            <span>Powered by</span>
            <span className="font-bold text-slate-500 dark:text-slate-450">FreshVeg ERP</span>
          </div>

          {/* Theme switcher */}
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-655 dark:text-slate-400 transition-colors mx-auto md:mx-0 cursor-pointer"
            title="Toggle Light/Dark Theme (Alt + B)"
          >
            {darkMode ? <Sun className="w-4.5 h-4.5" /> : <Moon className="w-4.5 h-4.5" />}
          </button>
        </div>

      </aside>

      {/* RIGHT SIDE MAIN CONTAINER */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* Top Navbar Header bar */}
        <header className="bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 px-6 py-4 flex items-center justify-between sticky top-0 z-20 transition-colors">
          <div>
            <h2 className="text-sm font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider">
              {sidebarItems.find(item => item.id === activeTab)?.label} Page
            </h2>
          </div>
          
          <div className="flex items-center gap-3">
            {settings.userRole === 'Staff' && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-xl border border-slate-200/50 dark:border-slate-700/50">
                Staff Restricted Mode
              </span>
            )}
            
            <div className="text-xs font-bold text-slate-400 dark:text-slate-500">
              {new Date().toLocaleDateString('en-IN', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}
            </div>
          </div>
        </header>

        {/* Scrollable Content Body */}
        <main className="p-6 md:p-8 flex-1 overflow-y-auto">
          
          {activeTab === 'dashboard' && (
            <Dashboard 
              entries={entries} 
              inventory={inventory} 
              vendors={vendors} 
              onSwitchTab={setActiveTab} 
            />
          )}

          {activeTab === 'quick-entry' && (
            <div className="w-full animate-fade-in">
              <EntryForm 
                inventory={inventory} 
                settings={settings} 
                onAddEntry={handleAddEntry} 
                showToast={showToast} 
              />
            </div>
          )}

          {activeTab === 'entry-table' && (
            <div className="w-full">
              <QuickBillingTable 
                entries={entries} 
                onDeleteEntry={handleDeleteEntry} 
              />
            </div>
          )}

          {activeTab === 'stock-entry' && (
            <div className="w-full animate-fade-in">
              <StockEntry 
                inventory={inventory} 
                vendors={vendors} 
                onAddStock={handleAddStock} 
                showToast={showToast} 
              />
            </div>
          )}

          {activeTab === 'table' && (
            <SalesTable 
              entries={entries} 
              inventory={inventory} 
              onDeleteEntry={handleDeleteEntry} 
              onSwitchTab={setActiveTab} 
              userRole={settings.userRole}
            />
          )}

          {activeTab === 'vendors' && (
            <Vendors 
              vendors={vendors} 
              onAddVendor={handleAddVendor} 
              onClearDues={handleClearVendorDues} 
              showToast={showToast} 
            />
          )}

          {activeTab === 'settings' && (
            <Settings 
              settings={settings} 
              onUpdateSettings={handleUpdateSettings} 
              showToast={showToast} 
              deferredPrompt={deferredPrompt}
              onInstallApp={handleInstallApp}
            />
          )}

        </main>
        
      </div>

    </div>
  );
}
