import React, { useState, useEffect, useContext, createContext, useCallback, useRef } from 'react';
import { 
  Home, Smartphone, Wifi, CreditCard, ShieldCheck, 
  History, User, LogOut, Eye, EyeOff, ChevronRight, 
  ArrowUpRight, ArrowDownLeft, CheckCircle2, AlertCircle, 
  X, Menu, Loader2, Zap, Tv, Receipt, Bell, QrCode, Printer, Download
} from 'lucide-react';

// ==========================================
// 1. BRAND ASSETS & THEME
// ==========================================
const BRAND = {
  logoUrl: "https://chatgpt.com/backend-api/estuary/content?id=file_00000000f3b071f4abe976d16b59ec63&ts=493817&p=fs&cid=1&sig=d0b813fe725800e3549b420d4b563d18742f8ae8ea854cec4a06cc8bca63a544&v=0",
  colors: {
    dark: '#0B2B26', // Deep green from logo
    primary: '#1BA34A', // Vibrant green
    light: '#E8F6ED'
  }
};

// Global Print Styles
const PrintStyles = () => (
  <style>{`
    @media print {
      body * { visibility: hidden; }
      .print-area, .print-area * { visibility: visible; }
      .print-area {
        position: absolute;
        left: 0;
        top: 0;
        width: 100vw;
        margin: 0;
        padding: 20px;
        background: white;
      }
      .no-print { display: none !important; }
      .modal-backdrop { background: transparent !important; }
    }
  `}</style>
);

// ==========================================
// 2. SERVICES (Mock API Layer)
// ==========================================
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const apiService = {
  auth: {
    login: async (email, password) => {
      await delay(1500);
      if (email === 'test@zynta.com' && password === 'password') {
        return { user: { id: 1, name: 'Muhammad', email: 'test@zynta.com', phone: '08012345678' }, token: 'mock-jwt-token' };
      }
      throw new Error('Invalid email or password. Use test@zynta.com / password');
    },
    register: async (data) => {
      await delay(1500);
      return { user: { id: 2, name: data.name, email: data.email }, token: 'mock-jwt-token' };
    }
  },
  wallet: {
    getBalance: async () => {
      await delay(800);
      return { balance: 5000.00, currency: '₦' };
    }
  },
  vtu: {
    buyData: async (data) => {
      await delay(2000);
      return { success: true, message: `Successfully purchased ${data.plan} for ${data.phone}` };
    },
    buyAirtime: async (data) => {
      await delay(2000);
      return { success: true, message: `Successfully recharged ₦${data.amount} to ${data.phone}` };
    },
    verifyNIN: async (nin) => {
      await delay(1500);
      if (nin.length !== 11) throw new Error('Invalid NIN length');
      return { success: true, details: { name: 'MUHAMMAD SANI', dob: '1992-08-14', gender: 'Male', nin: nin } };
    }
  },
  transactions: {
    getRecent: async () => {
      await delay(1000);
      return [
        { id: 'TRX120', type: 'Data', desc: 'MTN Data 2GB', amount: -1000, status: 'Success', date: '2026-05-02T10:30:00Z', phone: '08012345678' },
        { id: 'TRX119', type: 'Funding', desc: 'Bank Transfer', amount: 5000, status: 'Success', date: '2026-05-01T14:20:00Z', phone: '-' },
        { id: 'TRX118', type: 'Airtime', desc: 'Airtel Airtime', amount: -500, status: 'Failed', date: '2026-04-30T09:15:00Z', phone: '09087654321' },
        { id: 'TRX117', type: 'Bills', desc: 'Ikeja Electric', amount: -4000, status: 'Success', date: '2026-04-28T18:45:00Z', phone: 'Meter: 1234567' },
      ];
    }
  }
};

// ==========================================
// 3. CONTEXTS (State Management)
// ==========================================
const AuthContext = createContext(null);
const ToastContext = createContext(null);
const RouterContext = createContext(null);

const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'info') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 4000);
  }, []);

  return (
    <ToastContext.Provider value={{ addToast }}>
      {children}
      <div className="fixed top-4 right-4 z-[100] flex flex-col gap-2">
        {toasts.map(toast => (
          <div key={toast.id} className={`p-4 rounded-xl shadow-lg flex items-center gap-3 text-white transition-all transform animate-in slide-in-from-right-8 ${
            toast.type === 'success' ? 'bg-[#1BA34A]' :
            toast.type === 'error' ? 'bg-rose-600' : 'bg-[#0B2B26]'
          }`}>
            {toast.type === 'success' && <CheckCircle2 size={20} />}
            {toast.type === 'error' && <AlertCircle size={20} />}
            <span className="font-medium text-sm">{toast.message}</span>
            <button onClick={() => setToasts(prev => prev.filter(t => t.id !== toast.id))} className="ml-4 opacity-70 hover:opacity-100"><X size={16} /></button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

// ==========================================
// 4. UI COMPONENTS
// ==========================================
const Card = ({ children, className = '' }) => (
  <div className={`bg-white rounded-3xl shadow-[0_8px_30px_rgba(0,0,0,0.04)] border border-slate-100 ${className}`}>
    {children}
  </div>
);

const Button = ({ children, onClick, variant = 'primary', className = '', isLoading = false, type = 'button', ...props }) => {
  const base = "relative flex items-center justify-center font-bold rounded-xl transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed overflow-hidden active:scale-[0.98]";
  const variants = {
    primary: "bg-[#1BA34A] text-white hover:bg-[#158a3e] shadow-lg shadow-green-600/20",
    secondary: "bg-[#E8F6ED] text-[#1BA34A] hover:bg-[#d1ecd9]",
    dark: "bg-[#0B2B26] text-white hover:bg-[#081f1b]",
    outline: "border-2 border-[#1BA34A] text-[#1BA34A] hover:bg-[#E8F6ED]",
    danger: "bg-rose-50 text-rose-600 hover:bg-rose-100",
  };
  return (
    <button type={type} onClick={onClick} disabled={isLoading} className={`${base} ${variants[variant]} ${className} px-4 py-3.5`} {...props}>
      {isLoading ? <Loader2 className="animate-spin" size={20} /> : children}
    </button>
  );
};

const Input = ({ label, icon: Icon, error, className = '', ...props }) => (
  <div className={`flex flex-col gap-1.5 ${className}`}>
    {label && <label className="text-sm font-semibold text-slate-700">{label}</label>}
    <div className="relative">
      {Icon && <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"><Icon size={20} /></div>}
      <input 
        className={`w-full bg-slate-50 border ${error ? 'border-rose-500 focus:ring-rose-200' : 'border-slate-200 focus:border-[#1BA34A] focus:ring-green-100'} rounded-xl text-slate-800 placeholder-slate-400 transition-all outline-none py-3.5 ${Icon ? 'pl-12' : 'pl-4'} pr-4 focus:ring-4 font-medium`}
        {...props}
      />
    </div>
    {error && <span className="text-xs font-medium text-rose-500">{error}</span>}
  </div>
);

const Select = ({ label, options, icon: Icon, className='', ...props }) => (
  <div className={`flex flex-col gap-1.5 ${className}`}>
    {label && <label className="text-sm font-semibold text-slate-700">{label}</label>}
    <div className="relative">
      {Icon && <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"><Icon size={20} /></div>}
      <select className={`w-full bg-slate-50 border border-slate-200 focus:border-[#1BA34A] focus:ring-green-100 rounded-xl text-slate-800 transition-all outline-none py-3.5 appearance-none ${Icon ? 'pl-12' : 'pl-4'} pr-10 focus:ring-4 font-medium`} {...props}>
        <option value="" disabled>Select option</option>
        {options.map((opt, i) => <option key={i} value={opt.value}>{opt.label}</option>)}
      </select>
      <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"><ChevronRight size={18} className="rotate-90" /></div>
    </div>
  </div>
);

// Receipt Modal Component (Printable)
const ReceiptModal = ({ isOpen, onClose, transaction }) => {
  if (!isOpen || !transaction) return null;

  const handlePrint = () => window.print();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B2B26]/60 backdrop-blur-sm animate-in fade-in duration-200 modal-backdrop">
      <div className="bg-white rounded-[2rem] shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]">
        
        {/* Header - No Print */}
        <div className="flex justify-between items-center p-5 border-b border-slate-100 no-print">
          <h3 className="font-bold text-lg text-slate-800">Transaction Receipt</h3>
          <button onClick={onClose} className="p-2 bg-slate-50 hover:bg-slate-100 rounded-full text-slate-500 transition-colors"><X size={20} /></button>
        </div>
        
        {/* Printable Area */}
        <div className="p-8 overflow-y-auto print-area relative bg-white">
          <div className="flex flex-col items-center text-center space-y-4">
            <img 
              src={BRAND.logoUrl} 
              alt="Zynta Logo" 
              className="h-12 object-contain mb-2"
              onError={(e) => { e.target.onerror = null; e.target.src = 'https://ui-avatars.com/api/?name=Zynta&background=0B2B26&color=1BA34A&font-size=0.33&rounded=true&bold=true'; }}
            />
            <div className={`w-16 h-16 rounded-full flex items-center justify-center ${transaction.status === 'Success' ? 'bg-green-100 text-[#1BA34A]' : 'bg-rose-100 text-rose-600'}`}>
              {transaction.status === 'Success' ? <CheckCircle2 size={32} /> : <AlertCircle size={32} />}
            </div>
            
            <div>
              <p className="text-slate-500 font-medium text-sm">Transaction Amount</p>
              <h2 className="text-3xl font-extrabold text-[#0B2B26]">
                {new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN' }).format(Math.abs(transaction.amount))}
              </h2>
            </div>
            <span className={`px-4 py-1.5 rounded-full text-sm font-bold uppercase tracking-wider ${transaction.status === 'Success' ? 'bg-[#1BA34A] text-white' : 'bg-rose-500 text-white'}`}>
              {transaction.status}
            </span>
          </div>

          <div className="mt-8 pt-6 border-t border-dashed border-slate-200 space-y-4">
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Service Description</span>
              <span className="font-bold text-[#0B2B26] text-right">{transaction.desc}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Recipient / Meter</span>
              <span className="font-bold text-[#0B2B26] text-right">{transaction.phone || '-'}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Transaction Date</span>
              <span className="font-bold text-[#0B2B26] text-right">{new Date(transaction.date).toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Reference Number</span>
              <span className="font-bold text-[#0B2B26] text-right">{transaction.id}</span>
            </div>
          </div>

          <div className="mt-8 flex flex-col items-center">
            <QrCode size={80} className="text-[#0B2B26]" strokeWidth={1.5} />
            <p className="text-[10px] text-slate-400 mt-2 text-center">Scan to verify this transaction<br/>Generated securely by ZYNTA</p>
          </div>
        </div>

        {/* Footer - No Print */}
        <div className="p-5 border-t border-slate-100 bg-slate-50 no-print flex gap-3">
          <Button variant="outline" className="flex-1" onClick={handlePrint}>
            <Printer size={18} className="mr-2" /> Print
          </Button>
          <Button variant="secondary" className="flex-1">
            <Download size={18} className="mr-2" /> Share
          </Button>
        </div>
      </div>
    </div>
  );
};

// ==========================================
// 5. PAGE COMPONENTS
// ==========================================

// --- AUTH PAGES ---
const LoginView = () => {
  const { login } = useContext(AuthContext);
  const { addToast } = useContext(ToastContext);
  const { navigate } = useContext(RouterContext);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const email = e.target.email.value;
      const pass = e.target.password.value;
      const res = await apiService.auth.login(email, pass);
      login(res.user, res.token);
      addToast('Welcome back to ZYNTA!', 'success');
      navigate('dashboard');
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f8faf9] p-4 relative overflow-hidden">
      {/* Decorative Brand Shapes */}
      <div className="absolute top-0 left-0 w-full h-64 bg-[#0B2B26] rounded-b-[4rem] z-0"></div>
      
      <div className="w-full max-w-md relative z-10">
        <div className="text-center mb-8 flex flex-col items-center">
          <div className="bg-white p-3 rounded-2xl shadow-lg inline-block mb-4">
             <img 
                src={BRAND.logoUrl} 
                alt="Zynta Logo" 
                className="h-10 object-contain"
                onError={(e) => { e.target.onerror = null; e.target.src = 'https://ui-avatars.com/api/?name=Z&background=1BA34A&color=fff'; }}
              />
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Welcome Back</h1>
          <p className="text-emerald-100 mt-1">Sign in to your premium wallet</p>
        </div>
        
        <Card className="p-6 sm:p-8">
          <form onSubmit={handleLogin} className="flex flex-col gap-5">
            <Input label="Email Address" name="email" type="email" placeholder="test@zynta.com" defaultValue="test@zynta.com" required />
            
            <div className="relative">
              <Input label="Password" name="password" type={showPassword ? 'text' : 'password'} placeholder="••••••••" defaultValue="password" required />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-[38px] p-1 text-slate-400 hover:text-[#1BA34A] transition-colors">
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
            
            <div className="flex justify-end">
              <button type="button" className="text-sm font-bold text-[#1BA34A] hover:text-[#0B2B26] transition-colors">Forgot Password?</button>
            </div>
            
            <Button type="submit" isLoading={loading} className="mt-2 text-lg">Sign In</Button>
            
            <p className="text-center text-sm text-slate-600 mt-4 font-medium">
              Don't have an account? <button type="button" onClick={() => navigate('register')} className="font-bold text-[#1BA34A] hover:underline">Create one</button>
            </p>
          </form>
        </Card>
      </div>
    </div>
  );
};

const RegisterView = () => {
  const { navigate } = useContext(RouterContext);
  const { addToast } = useContext(ToastContext);
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await apiService.auth.register({ name: 'New User', email: 'new@zynta.com' });
      addToast('Account created successfully! Please login.', 'success');
      navigate('login');
    } catch (err) {
      addToast('Registration failed.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f8faf9] p-4 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-64 bg-[#0B2B26] rounded-b-[4rem] z-0"></div>
      
      <div className="w-full max-w-md relative z-10">
        <div className="text-center mb-8">
           <div className="bg-white p-3 rounded-2xl shadow-lg inline-block mb-4">
             <img src={BRAND.logoUrl} alt="Zynta" className="h-10 object-contain" onError={(e) => { e.target.style.display = 'none' }}/>
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Join ZYNTA</h1>
          <p className="text-emerald-100 mt-1">Plug in. Stay connected.</p>
        </div>
        
        <Card className="p-6 sm:p-8">
          <form onSubmit={handleRegister} className="flex flex-col gap-4">
            <Input label="Full Name" placeholder="Muhammad Sani" required />
            <Input label="Email Address" type="email" placeholder="muhammad@example.com" required />
            <Input label="Phone Number" type="tel" placeholder="08012345678" required />
            <Input label="Password" type="password" placeholder="••••••••" required />
            
            <Button type="submit" isLoading={loading} className="mt-4 text-lg">Create Account</Button>
            
            <p className="text-center text-sm text-slate-600 mt-2 font-medium">
              Already have an account? <button type="button" onClick={() => navigate('login')} className="font-bold text-[#1BA34A] hover:underline">Sign in</button>
            </p>
          </form>
        </Card>
      </div>
    </div>
  );
};

// --- DASHBOARD ---
const DashboardView = () => {
  const { user } = useContext(AuthContext);
  const { navigate } = useContext(RouterContext);
  const [showBalance, setShowBalance] = useState(true);
  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const balRes = await apiService.wallet.getBalance();
        const txRes = await apiService.transactions.getRecent();
        setBalance(balRes.balance);
        setTransactions(txRes.slice(0, 3));
      } catch (err) {
        console.error("Data load error");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const formatMoney = (amount) => new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN' }).format(amount);

  const quickActions = [
    { icon: Wifi, label: 'Buy Data', color: 'text-[#1BA34A]', bg: 'bg-[#E8F6ED]', route: 'data' },
    { icon: Smartphone, label: 'Airtime', color: 'text-blue-600', bg: 'bg-blue-50', route: 'airtime' },
    { icon: CreditCard, label: 'Fund Wallet', color: 'text-[#0B2B26]', bg: 'bg-emerald-50', route: 'dashboard' },
    { icon: Tv, label: 'Pay Bills', color: 'text-orange-500', bg: 'bg-orange-50', route: 'bills' },
  ];

  return (
    <div className="animate-in fade-in duration-300 pb-24 md:pb-6">
      {/* Dark Premium Header Section */}
      <div className="bg-[#0B2B26] -mx-4 md:-mx-8 -mt-4 md:-mt-8 px-4 md:px-8 pt-8 pb-24 rounded-b-[2.5rem] relative">
        <div className="flex justify-between items-center text-white mb-6">
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center font-bold text-lg backdrop-blur-sm">
                {user?.name.charAt(0)}
             </div>
             <div>
              <p className="text-xs text-emerald-100/80 font-medium">Welcome back,</p>
              <h1 className="text-xl font-bold tracking-wide">{user?.name} 👋</h1>
             </div>
          </div>
          <button className="relative p-2 bg-white/10 rounded-full text-white hover:bg-white/20 transition-colors backdrop-blur-sm">
            <Bell size={20} />
            <span className="absolute top-2 right-2 w-2 h-2 bg-rose-500 rounded-full border-2 border-[#0B2B26]"></span>
          </button>
        </div>
      </div>

      {/* Overlapping Wallet Card */}
      <div className="-mt-16 relative z-10 px-1">
        <Card className="p-6">
          <div className="flex justify-between items-center mb-1">
            <p className="text-slate-500 font-semibold text-sm flex items-center gap-2">
              Wallet Balance
              <button onClick={() => setShowBalance(!showBalance)} className="text-slate-400 hover:text-slate-600">
                {showBalance ? <Eye size={16} /> : <EyeOff size={16} />}
              </button>
            </p>
          </div>
          <h2 className="text-4xl font-extrabold text-[#0B2B26] tracking-tight mb-6">
            {loading ? <Loader2 className="animate-spin my-2" size={28} /> : (showBalance ? formatMoney(balance) : '****')}
          </h2>
          
          <div className="flex items-center gap-4">
            <Button className="flex-1 py-3 text-sm shadow-md">
              + Fund Wallet
            </Button>
            <button onClick={() => navigate('history')} className="flex-1 py-3 text-sm font-bold text-[#1BA34A] hover:text-[#0B2B26] transition-colors text-center">
              Transaction History
            </button>
          </div>
        </Card>
      </div>

      {/* Quick Actions Grid */}
      <div className="mt-8">
        <h3 className="font-bold text-slate-800 mb-4 text-lg px-1">Quick Actions</h3>
        <Card className="p-2 sm:p-4">
          <div className="grid grid-cols-4 gap-2">
            {quickActions.map((action, idx) => {
              const Icon = action.icon;
              return (
                <button key={idx} onClick={() => navigate(action.route)} className="flex flex-col items-center gap-3 group py-3 rounded-2xl hover:bg-slate-50 transition-colors">
                  <div className={`w-14 h-14 rounded-[1.25rem] flex items-center justify-center ${action.bg} ${action.color} transition-transform group-hover:scale-110 shadow-sm border border-slate-100/50`}>
                    <Icon size={24} strokeWidth={2.5} />
                  </div>
                  <span className="text-[11px] sm:text-xs font-bold text-slate-700">{action.label}</span>
                </button>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Recent Transactions List */}
      <div className="mt-8">
        <div className="flex justify-between items-center mb-4 px-1">
          <h3 className="font-bold text-slate-800 text-lg">Recent Transactions</h3>
          <button onClick={() => navigate('history')} className="text-sm font-bold text-[#1BA34A] hover:text-[#0B2B26] transition-colors">See all</button>
        </div>
        <Card className="overflow-hidden">
          {loading ? (
            <div className="p-8 flex justify-center"><Loader2 className="animate-spin text-[#1BA34A]" /></div>
          ) : (
            <div className="divide-y divide-slate-100">
              {transactions.map(tx => (
                <div key={tx.id} className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors cursor-pointer" onClick={() => navigate('history')}>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-[#fff5cc] text-[#e6b800] rounded-full flex items-center justify-center font-bold text-xs uppercase overflow-hidden border border-[#ffe066]">
                      {tx.desc.includes('MTN') ? 'MTN' : tx.type.slice(0,3)}
                    </div>
                    <div>
                      <p className="font-bold text-slate-800">{tx.desc}</p>
                      <p className="text-xs font-medium text-slate-500 mt-0.5">{tx.phone}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`font-bold text-sm ${tx.amount > 0 ? 'text-[#1BA34A]' : 'text-[#0B2B26]'}`}>
                      {tx.amount > 0 ? '+' : ''}{formatMoney(tx.amount)}
                    </p>
                    <p className={`text-[10px] font-extrabold uppercase mt-1 ${tx.status === 'Success' ? 'text-[#1BA34A]' : 'text-rose-500'}`}>{tx.status}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};

// --- BUY DATA ---
const BuyDataView = () => {
  const { addToast } = useContext(ToastContext);
  const { navigate } = useContext(RouterContext);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({ network: '', plan: '', phone: '' });

  const networks = [
    { id: 'mtn', name: 'MTN', color: 'bg-[#ffcc00] text-black border-[#e6b800]' },
    { id: 'airtel', name: 'Airtel', color: 'bg-[#ff0000] text-white border-[#cc0000]' },
    { id: 'glo', name: 'Glo', color: 'bg-[#009933] text-white border-[#00802b]' },
    { id: '9mobile', name: '9mobile', color: 'bg-[#006600] text-white border-[#004d00]' },
  ];

  const plans = [
    { value: '1GB_30D', label: '1GB - 30 Days (₦300)' },
    { value: '2GB_30D', label: '2GB - 30 Days (₦550)' },
    { value: '5GB_30D', label: '5GB - 30 Days (₦1,350)' },
  ];

  const handlePay = async () => {
    setLoading(true);
    try {
      const res = await apiService.vtu.buyData(formData);
      addToast(res.message, 'success');
      navigate('dashboard');
    } catch (err) {
      addToast('Transaction failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 pb-24 md:pb-6 animate-in slide-in-from-right-4 duration-300">
      <div className="flex items-center gap-3 mb-2">
        <button onClick={() => navigate('dashboard')} className="p-2 bg-white rounded-full text-slate-800 shadow-sm border border-slate-100 hover:bg-slate-50"><ChevronRight size={20} className="rotate-180" /></button>
        <h2 className="text-2xl font-extrabold text-[#0B2B26]">Buy Data</h2>
      </div>

      <Card className="p-6">
        <div className="space-y-6">
          <div>
            <label className="text-sm font-bold text-slate-700 mb-3 block">Select Network Provider</label>
            <div className="grid grid-cols-4 gap-3">
              {networks.map(net => (
                <button 
                  key={net.id} 
                  onClick={() => setFormData({...formData, network: net.id, plan: ''})}
                  className={`relative h-16 rounded-2xl border-2 transition-all flex items-center justify-center font-black shadow-sm overflow-hidden ${net.color} ${formData.network === net.id ? 'ring-4 ring-offset-2 ring-slate-300 scale-105 z-10' : 'opacity-80 hover:opacity-100'}`}
                >
                  <span className="z-10 text-sm tracking-wide">{net.name}</span>
                </button>
              ))}
            </div>
          </div>

          {formData.network && (
            <div className="animate-in fade-in slide-in-from-top-2 duration-300 space-y-5">
              <Select label="Select Data Plan" options={plans} value={formData.plan} onChange={(e) => setFormData({...formData, plan: e.target.value})} />
              <Input label="Recipient Phone Number" type="tel" placeholder="08012345678" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} maxLength={11} />
              <Button onClick={handlePay} disabled={!formData.plan || formData.phone.length < 10} isLoading={loading} className="w-full mt-4 py-4 text-lg">Pay Now</Button>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
};

// --- TRANSACTION HISTORY (With Receipt Feature) ---
const HistoryView = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTx, setSelectedTx] = useState(null);

  useEffect(() => {
    apiService.transactions.getRecent().then(res => {
      setTransactions(res);
      setLoading(false);
    });
  }, []);

  return (
    <div className="space-y-6 pb-24 md:pb-6">
      <h2 className="text-2xl font-extrabold text-[#0B2B26] mb-4">Transactions</h2>
      <Card className="overflow-hidden min-h-[60vh]">
        {loading ? (
          <div className="h-40 flex items-center justify-center"><Loader2 className="animate-spin text-[#1BA34A]" /></div>
        ) : (
          <div className="divide-y divide-slate-100">
            {transactions.map(tx => (
              <div key={tx.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50 transition-colors">
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center shadow-sm ${tx.amount > 0 ? 'bg-[#E8F6ED] text-[#1BA34A]' : 'bg-slate-100 text-[#0B2B26]'}`}>
                    {tx.amount > 0 ? <ArrowDownLeft size={20} /> : <Receipt size={20} />}
                  </div>
                  <div>
                    <p className="font-bold text-slate-800 text-base">{tx.desc}</p>
                    <p className="text-xs font-semibold text-slate-500 mt-1">{new Date(tx.date).toLocaleString()} • Ref: {tx.id}</p>
                  </div>
                </div>
                
                <div className="flex items-center justify-between sm:justify-end gap-6 border-t border-slate-100 sm:border-0 pt-3 sm:pt-0">
                  <div className="text-left sm:text-right">
                    <p className={`font-extrabold text-lg ${tx.amount > 0 ? 'text-[#1BA34A]' : 'text-[#0B2B26]'}`}>
                      {tx.amount > 0 ? '+' : ''}{new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN' }).format(tx.amount)}
                    </p>
                    <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-black uppercase mt-1 ${tx.status === 'Success' ? 'bg-[#E8F6ED] text-[#1BA34A]' : 'bg-rose-100 text-rose-700'}`}>
                      {tx.status}
                    </span>
                  </div>
                  <button onClick={() => setSelectedTx(tx)} className="p-2.5 bg-slate-100 hover:bg-[#1BA34A] hover:text-white text-slate-600 rounded-xl transition-colors shadow-sm group">
                     <Printer size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <ReceiptModal isOpen={!!selectedTx} onClose={() => setSelectedTx(null)} transaction={selectedTx} />
    </div>
  );
};

// --- NIN VERIFICATION & ID CARD ---
const NINView = () => {
  const [nin, setNin] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const { addToast } = useContext(ToastContext);

  const handleVerify = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);
    try {
      const res = await apiService.vtu.verifyNIN(nin);
      setResult(res.details);
      addToast('Identity Verified Successfully', 'success');
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 pb-24 md:pb-6 animate-in slide-in-from-right-4 duration-300">
      <div className="flex items-center gap-3 mb-2">
        <h2 className="text-2xl font-extrabold text-[#0B2B26]">NIN Verification</h2>
      </div>

      {!result ? (
        <Card className="p-6 sm:p-8">
           <div className="flex flex-col items-center text-center mb-8">
             <div className="w-16 h-16 bg-emerald-50 text-[#1BA34A] rounded-full flex items-center justify-center mb-4">
                <ShieldCheck size={32} />
             </div>
             <h3 className="text-lg font-bold text-slate-800">Verify your Identity</h3>
             <p className="text-slate-500 text-sm mt-1 max-w-xs">Enter your 11-digit National Identity Number to securely verify your account.</p>
           </div>
          <form onSubmit={handleVerify} className="space-y-5">
            <Input label="11-Digit NIN Number" type="text" placeholder="12345678901" value={nin} onChange={e => setNin(e.target.value.replace(/\D/g, ''))} maxLength={11} required />
            <Button type="submit" isLoading={loading} className="w-full py-4 text-lg" disabled={nin.length !== 11}>Verify Identity</Button>
          </form>
        </Card>
      ) : (
        <div className="space-y-6">
          <div className="flex justify-end gap-3 no-print">
             <Button variant="secondary" onClick={() => setResult(null)}>Verify Another</Button>
             <Button onClick={() => window.print()}><Printer size={18} className="mr-2"/> Print ID</Button>
          </div>
          
          {/* Printable Premium ID Card */}
          <div className="print-area flex justify-center">
            <div className="w-[340px] h-[215px] sm:w-[400px] sm:h-[250px] bg-gradient-to-br from-[#f0f9f4] to-white rounded-2xl shadow-2xl border border-emerald-100 overflow-hidden relative" style={{boxShadow: '0 20px 40px rgba(27,163,74,0.1)'}}>
              {/* Top Banner (Nigeria Flag representation) */}
              <div className="h-2 w-full flex">
                <div className="flex-1 bg-green-600"></div><div className="flex-1 bg-white"></div><div className="flex-1 bg-green-600"></div>
              </div>
              
              <div className="p-4 sm:p-5 h-full flex flex-col relative z-10">
                <div className="flex items-center justify-center gap-2 border-b border-green-200/50 pb-2 mb-3">
                   <div className="w-6 h-6 bg-slate-200 rounded-full flex items-center justify-center overflow-hidden"><img src="https://upload.wikimedia.org/wikipedia/commons/thumb/b/bc/Coat_of_arms_of_Nigeria.svg/100px-Coat_of_arms_of_Nigeria.svg.png" alt="Coat of Arms" className="w-4" onError={(e)=>e.target.style.display='none'}/></div>
                   <div className="text-center">
                     <h4 className="text-[9px] sm:text-[10px] font-black text-green-800 leading-tight uppercase tracking-widest">Federal Republic of Nigeria</h4>
                     <p className="text-[7px] sm:text-[8px] font-bold text-slate-500 uppercase">National Identity Card</p>
                   </div>
                </div>

                <div className="flex gap-4 sm:gap-5 flex-1">
                  <div className="w-20 sm:w-24 flex flex-col justify-between">
                     <div className="w-full aspect-[3/4] bg-slate-200 rounded-lg overflow-hidden border-2 border-white shadow-sm flex items-center justify-center text-slate-400">
                        <User size={32} />
                     </div>
                     <img src={BRAND.logoUrl} alt="Zynta Auth" className="h-4 object-contain opacity-50 mt-2" onError={(e)=>e.target.style.display='none'}/>
                  </div>
                  
                  <div className="flex-1 space-y-2.5 sm:space-y-3 pt-1">
                     <div>
                       <p className="text-[7px] sm:text-[8px] font-bold text-green-700 uppercase">National Identity Number (NIN)</p>
                       <p className="text-sm sm:text-base font-black text-slate-900 tracking-wider">{result.nin.replace(/(\d{4})(\d{4})(\d{3})/, '$1  $2  $3')}</p>
                     </div>
                     <div>
                       <p className="text-[7px] sm:text-[8px] font-bold text-green-700 uppercase">Surname / Given Names</p>
                       <p className="text-xs sm:text-sm font-extrabold text-slate-800">{result.name}</p>
                     </div>
                     <div className="flex gap-4">
                       <div>
                         <p className="text-[7px] sm:text-[8px] font-bold text-green-700 uppercase">Date of Birth</p>
                         <p className="text-[10px] sm:text-xs font-bold text-slate-800">{result.dob}</p>
                       </div>
                       <div>
                         <p className="text-[7px] sm:text-[8px] font-bold text-green-700 uppercase">Gender</p>
                         <p className="text-[10px] sm:text-xs font-bold text-slate-800">{result.gender.charAt(0)}</p>
                       </div>
                     </div>
                  </div>
                </div>
              </div>
              
              {/* Background Watermark */}
              <div className="absolute inset-0 flex items-center justify-center opacity-5 pointer-events-none">
                 <ShieldCheck size={150} />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// --- PLACEHOLDERS ---
const BuyAirtimeView = () => <div className="p-4 text-center text-slate-500 font-bold">Airtime Module Coming Soon</div>;
const BillsView = () => <div className="p-4 text-center text-slate-500 font-bold">Bills Module Coming Soon</div>;
const ProfileView = () => {
  const { logout, user } = useContext(AuthContext);
  return (
    <div className="p-4 space-y-4">
      <h2 className="text-2xl font-extrabold text-[#0B2B26]">Profile</h2>
      <Card className="p-6 text-center">
        <div className="w-20 h-20 bg-[#E8F6ED] text-[#1BA34A] rounded-full flex items-center justify-center text-2xl font-black mx-auto mb-4">{user?.name.charAt(0)}</div>
        <h3 className="text-xl font-bold">{user?.name}</h3>
        <p className="text-slate-500">{user?.email}</p>
        <Button variant="danger" className="w-full mt-6" onClick={logout}><LogOut size={18} className="mr-2"/> Log Out</Button>
      </Card>
    </div>
  )
};

// ==========================================
// 6. MAIN LAYOUT & ROUTING SHELL
// ==========================================
const Layout = ({ children }) => {
  const { navigate, currentRoute } = useContext(RouterContext);
  const navItems = [
    { id: 'dashboard', icon: Home, label: 'Home' },
    { id: 'data', icon: Wifi, label: 'Data' },
    { id: 'history', icon: History, label: 'History' },
    { id: 'profile', icon: User, label: 'Profile' },
  ];

  return (
    <div className="min-h-screen bg-[#f8faf9] flex font-sans">
      <PrintStyles />
      {/* Desktop Sidebar - No Print */}
      <aside className="hidden md:flex flex-col w-72 bg-white border-r border-slate-100 fixed h-full z-20 shadow-sm no-print">
        <div className="p-8 flex items-center gap-3 border-b border-slate-50">
          <img src={BRAND.logoUrl} alt="Zynta" className="h-8 object-contain" onError={(e) => { e.target.style.display = 'none'; }} />
          <span className="text-2xl font-black text-[#0B2B26] tracking-tight">ZYNTA</span>
        </div>
        <nav className="flex-1 p-6 space-y-3">
          {navItems.map(item => {
            const isActive = currentRoute === item.id;
            return (
              <button key={item.id} onClick={() => navigate(item.id)} className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl font-bold transition-all ${isActive ? 'bg-[#1BA34A] text-white shadow-lg shadow-green-600/20' : 'text-slate-500 hover:bg-slate-50 hover:text-[#0B2B26]'}`}>
                <item.icon size={22} strokeWidth={isActive ? 2.5 : 2} /> {item.label}
              </button>
            )
          })}
        </nav>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 md:ml-72 relative max-w-4xl mx-auto w-full">
        <div className="p-4 md:p-8">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Nav - No Print */}
      <nav className="md:hidden fixed bottom-0 left-0 w-full bg-white border-t border-slate-100 flex justify-around p-2 pb-safe z-40 shadow-[0_-10px_40px_rgba(0,0,0,0.05)] no-print">
        {navItems.map(item => {
          const isActive = currentRoute === item.id || (currentRoute !== 'dashboard' && currentRoute !== 'history' && currentRoute !== 'profile' && item.id === 'data' && ['data','airtime','bills','nin'].includes(currentRoute));
          return (
            <button key={item.id} onClick={() => navigate(item.id)} className={`flex flex-col items-center justify-center w-16 h-16 rounded-2xl transition-all ${isActive ? 'text-[#1BA34A]' : 'text-slate-400 hover:text-slate-600'}`}>
              <item.icon size={24} strokeWidth={isActive ? 2.5 : 2} className="mb-1" />
              <span className={`text-[10px] font-black ${isActive ? 'opacity-100' : 'opacity-0 h-0 overflow-hidden'} transition-all`}>{item.label}</span>
            </button>
          )
        })}
      </nav>
    </div>
  );
};

// ==========================================
// 7. ROOT APP COMPONENT
// ==========================================
export default function App() {
  const [user, setUser] = useState(null);
  const [currentRoute, setCurrentRoute] = useState('login');

  const login = (userData, token) => setUser(userData);
  const logout = () => { setUser(null); setCurrentRoute('login'); };
  const navigate = (route) => { setCurrentRoute(route); window.scrollTo({ top: 0, behavior: 'smooth' }); };

  useEffect(() => {
    if (!user && !['login', 'register'].includes(currentRoute)) setCurrentRoute('login');
  }, [user, currentRoute]);

  const renderRoute = () => {
    switch (currentRoute) {
      case 'login': return <LoginView />;
      case 'register': return <RegisterView />;
      case 'dashboard': return <Layout><DashboardView /></Layout>;
      case 'data': return <Layout><BuyDataView /></Layout>;
      case 'airtime': return <Layout><BuyAirtimeView /></Layout>;
      case 'bills': return <Layout><BillsView /></Layout>;
      case 'nin': return <Layout><NINView /></Layout>;
      case 'history': return <Layout><HistoryView /></Layout>;
      case 'profile': return <Layout><ProfileView /></Layout>;
      default: return <LoginView />;
    }
  };

  return (
    <ToastProvider>
      <AuthContext.Provider value={{ user, login, logout }}>
        <RouterContext.Provider value={{ currentRoute, navigate }}>
          {renderRoute()}
        </RouterContext.Provider>
      </AuthContext.Provider>
    </ToastProvider>
  );
}
