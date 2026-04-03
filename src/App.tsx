import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI } from "@google/genai";
import { auth, db } from './firebase';
import { 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut, 
  onAuthStateChanged,
  User as FirebaseUser
} from 'firebase/auth';
import { 
  doc, 
  getDoc, 
  setDoc, 
  collection, 
  query, 
  where, 
  onSnapshot, 
  orderBy, 
  limit,
  addDoc,
  updateDoc,
  increment,
  getDocFromServer
} from 'firebase/firestore';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Shield, 
  Wallet, 
  TrendingUp, 
  User as UserIcon, 
  LogOut, 
  Send, 
  Menu, 
  X, 
  AlertCircle,
  CheckCircle2,
  Lock,
  Globe,
  Zap,
  ArrowRightLeft,
  Bot,
  Plus,
  History,
  ShoppingBag,
  Activity,
  ChevronRight,
  CreditCard,
  Search,
  Calendar,
  VolumeX,
  Mic,
  Navigation,
  Star,
  Car,
  Landmark,
  FileText,
  Briefcase
} from 'lucide-react';
import { mfunziIntelligence, generateVideo } from './lib/gemini';
import { UserProfile, Transaction, Message, View, Product, LogEntry, Vendor, CartItem, Promotion, FinancialProduct, VerificationRequest } from './types';
import ReactMarkdown from 'react-markdown';

// --- Components ---

const Sidebar = ({ user, activeView, setView, deafMode, setDeafMode }: { 
  user: UserProfile | null, 
  activeView: View, 
  setView: (v: View) => void,
  deafMode: boolean,
  setDeafMode: (v: boolean) => void
}) => {
  const navItems = [
    { id: 'chat', label: 'AI Assistant', icon: Bot },
    { id: 'wallet', label: 'Wallet', icon: Wallet },
    { id: 'logistics', label: 'Logistics', icon: Navigation },
    { id: 'bookings', label: 'Bookings', icon: Calendar },
    { id: 'siterep', label: 'Siterep', icon: Globe },
    { id: 'marketplace', label: 'Marketplace', icon: ShoppingBag },
    { id: 'financial', label: 'Financial Services', icon: Landmark },
    { id: 'logs', label: 'Activity Log', icon: Activity },
  ];

  const isAdmin = user?.tier === 4 || user?.email === 'mugisabyakutaaga@gmail.com';
  if (isAdmin) {
    navItems.push({ id: 'admin', label: 'Admin Panel', icon: Shield });
  }

  return (
    <div className="hidden lg:flex flex-col w-72 h-screen fixed left-0 top-0 bg-[#0a0a0a] border-r border-white/5 p-8 z-40">
      <div className="mb-12">
        <h2 className="text-2xl font-bold text-white flex items-center gap-3 tracking-tighter">
          <div className="w-8 h-8 bg-amber-500 rounded-lg flex items-center justify-center shadow-lg shadow-amber-500/20">
            <Shield className="w-5 h-5 text-black" />
          </div>
          MFUNZI
        </h2>
        <div className="text-[10px] text-amber-500/50 uppercase tracking-[0.3em] mt-2 font-mono">Smart Services Ecosystem</div>
      </div>

      <div className="flex-1 space-y-8">
        <div className="space-y-2">
          <div className="text-[10px] text-gray-500 uppercase tracking-widest mb-4 px-2">Intelligence Nodes</div>
          <nav className="space-y-1">
            {navItems.map((item) => (
              <button 
                key={item.id}
                onClick={() => setView(item.id as View)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group ${
                  activeView === item.id 
                    ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20 shadow-inner' 
                    : 'text-gray-500 hover:text-gray-200 hover:bg-white/5'
                }`}
              >
                <item.icon className={`w-5 h-5 transition-transform duration-300 ${activeView === item.id ? 'scale-110' : 'group-hover:scale-110'}`} />
                <span className="text-sm font-medium">{item.label}</span>
              </button>
            ))}
          </nav>
        </div>

        <div className="p-5 glass-card relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-16 h-16 bg-amber-500/5 rounded-full -mr-8 -mt-8 blur-2xl group-hover:bg-amber-500/10 transition-all" />
          <div className="text-[10px] text-gray-500 uppercase tracking-widest mb-2 font-mono">Tier</div>
          <div className="text-lg font-bold text-white flex items-center gap-2">
            Tier {user?.tier || 1}
          </div>
          <div className="text-[10px] text-amber-500/70 font-medium mt-1">
            {user?.tier === 1 ? 'Standard' : user?.tier === 2 ? 'Verified' : user?.tier === 3 ? 'Elite' : 'Vendor'}
          </div>
        </div>

        <div className="p-5 glass-card relative overflow-hidden group">
          <div className="flex items-center justify-between mb-4">
            <div className="text-[10px] text-gray-500 uppercase tracking-widest font-mono">Accessibility</div>
            <div className={`w-2 h-2 rounded-full ${deafMode ? 'bg-amber-500 animate-pulse' : 'bg-gray-800'}`} />
          </div>
          <button 
            onClick={() => setDeafMode(!deafMode)}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all border ${
              deafMode 
                ? 'bg-amber-500/10 border-amber-500/30 text-amber-400' 
                : 'bg-white/5 border-white/10 text-gray-400 hover:text-gray-200'
            }`}
          >
            <div className="flex items-center gap-3">
              <VolumeX className="w-4 h-4" />
              <span className="text-xs font-bold uppercase tracking-tighter">Deaf Mode</span>
            </div>
            <div className={`w-8 h-4 rounded-full relative transition-colors ${deafMode ? 'bg-amber-500' : 'bg-gray-700'}`}>
              <div className={`absolute top-1 w-2 h-2 bg-white rounded-full transition-all ${deafMode ? 'left-5' : 'left-1'}`} />
            </div>
          </button>
          <div className="text-[8px] text-gray-600 uppercase tracking-widest mt-3 leading-relaxed">
            {deafMode ? 'Visual Synthesis & Real-time Transcription Active' : 'Standard Audio-Visual Interface'}
          </div>
        </div>
      </div>

      <div className="pt-8 border-t border-white/5">
        <button 
          onClick={() => signOut(auth)}
          className="w-full flex items-center gap-3 px-4 py-3 text-gray-500 hover:text-red-400 hover:bg-red-400/5 rounded-xl transition-all group"
        >
          <LogOut className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          <span className="text-sm font-medium">Disconnect</span>
        </button>
      </div>
    </div>
  );
};

const UpgradeModal = ({ user, onClose }: { user: UserProfile | null, onClose: () => void }) => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({ whatsapp: '', selfie: '', idDoc: '', businessDocs: '' });

  const targetTier = (user?.tier || 1) + 1;
  const progress = (user?.tier || 1) * 25;

  const handleSubmit = async () => {
    if (!user) return;
    setLoading(true);
    try {
      await addDoc(collection(db, 'verifications'), {
        uid: user.uid,
        targetTier,
        data: formData,
        status: 'pending',
        timestamp: new Date().toISOString()
      });
      alert("Verification request submitted to Mfunzi Engine.");
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }} animate={{ opacity: 1 }}
      className="fixed inset-0 bg-black/80 backdrop-blur-md z-[60] flex items-center justify-center p-6"
    >
      <div className="bg-[#0a0a0a] border border-white/10 rounded-3xl p-8 max-w-md w-full relative overflow-hidden">
        <div className="absolute top-0 left-0 h-1 bg-amber-500 transition-all duration-1000" style={{ width: `${progress}%` }} />
        
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-2xl font-bold flex items-center gap-2">
            <Shield className="w-6 h-6 text-amber-500" />
            Tier {targetTier} Upgrade
          </h3>
          <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-full"><X className="w-5 h-5" /></button>
        </div>

        <div className="space-y-6">
          <div className="flex justify-between text-[10px] uppercase tracking-widest text-gray-500 mb-2">
            <span>Current: Tier {user?.tier}</span>
            <span>Target: Tier {targetTier}</span>
          </div>

          {targetTier === 2 && (
            <>
              <div className="p-4 bg-amber-500/5 border border-amber-500/10 rounded-xl text-xs text-amber-400 leading-relaxed">
                <strong>Instructions:</strong> Upload a clear selfie where your face is fully visible. Ensure your WhatsApp number is active for authentication codes.
              </div>
              <input 
                type="text" placeholder="WhatsApp Number (+256...)" 
                className="w-full bg-white/5 border border-white/10 rounded-xl p-4 outline-none focus:border-amber-500"
                onChange={(e) => setFormData({...formData, whatsapp: e.target.value})}
              />
              <button className="w-full h-32 border-2 border-dashed border-white/10 rounded-xl flex flex-col items-center justify-center text-gray-600 hover:border-amber-500/50 hover:text-amber-500 transition-all">
                <Plus className="w-8 h-8 mb-2" />
                <span className="text-xs font-bold uppercase tracking-widest">Upload Selfie</span>
              </button>
            </>
          )}
          {targetTier === 3 && (
            <>
              <div className="p-4 bg-blue-500/5 border border-blue-500/10 rounded-xl text-xs text-blue-400 leading-relaxed">
                <strong>Instructions:</strong> Submit a high-resolution scan of your National ID (Front & Back) or Passport Bio-data page. Mfunzi will perform link analysis with NIRA databases.
              </div>
              <button className="w-full h-32 border-2 border-dashed border-white/10 rounded-xl flex flex-col items-center justify-center text-gray-600 hover:border-blue-500/50 hover:text-blue-400 transition-all">
                <Plus className="w-8 h-8 mb-2" />
                <span className="text-xs font-bold uppercase tracking-widest">Upload ID/Passport</span>
              </button>
            </>
          )}
          {targetTier === 4 && (
            <>
              <div className="p-4 bg-purple-500/5 border border-purple-500/10 rounded-xl text-xs text-purple-400 leading-relaxed">
                <strong>Instructions:</strong> Provide your Certificate of Incorporation, Trading License, and Tax Compliance Certificate. Verification is handled via NITA-U forensic nodes.
              </div>
              <button className="w-full h-32 border-2 border-dashed border-white/10 rounded-xl flex flex-col items-center justify-center text-gray-600 hover:border-purple-500/50 hover:text-purple-400 transition-all">
                <Plus className="w-8 h-8 mb-2" />
                <span className="text-xs font-bold uppercase tracking-widest">Upload Business Docs</span>
              </button>
            </>
          )}

          <button 
            onClick={handleSubmit}
            disabled={loading}
            className="w-full bg-amber-600 hover:bg-amber-500 text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-amber-500/20"
          >
            {loading ? 'Processing Verification...' : 'Submit to Mfunzi Engine'}
          </button>
        </div>
      </div>
    </motion.div>
  );
};

const WalletView = ({ user }: { user: UserProfile | null }) => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [showUpgrade, setShowUpgrade] = useState(false);
  const [exchangeMode, setExchangeMode] = useState(false);
  const [walletAction, setWalletAction] = useState<'transfer' | 'exchange' | 'deposit' | 'withdraw'>('transfer');
  const [fiatAmount, setFiatAmount] = useState('');
  const [selectedFiat, setSelectedFiat] = useState('UGX');
  const [momoNumber, setMomoNumber] = useState('');
  const [momoNetwork, setMomoNetwork] = useState<'MTN' | 'Airtel'>('MTN');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('All');

  const rates: any = { UGX: 3800, KES: 130, AED: 3.67, USD: 1 };
  const tierLimit = user?.tier === 1 ? 20000 : user?.tier === 2 ? 100000 : user?.tier === 3 ? 1000000 : 10000000;

  useEffect(() => {
    if (!user) return;
    const q = query(
      collection(db, 'transactions'),
      where('fromUid', '==', user.uid),
      orderBy('timestamp', 'desc'),
      limit(50)
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setTransactions(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Transaction)));
    });
    return () => unsubscribe();
  }, [user]);

  const handleSend = async () => {
    if (!user || !recipient || !amount || loading) return;
    const amt = parseFloat(amount);
    if (amt > tierLimit) {
      alert(`Transaction exceeds Tier ${user.tier} limit of ${tierLimit} Tokens.`);
      return;
    }
    setLoading(true);
    try {
      if (user.tokenBalance < amt) throw new Error("Insufficient tokens");

      await addDoc(collection(db, 'transactions'), {
        fromUid: user.uid,
        toUid: recipient,
        amount: amt,
        type: 'transfer',
        status: 'completed',
        timestamp: new Date().toISOString()
      });

      await updateDoc(doc(db, 'users', user.uid), {
        tokenBalance: increment(-amt)
      });

      setRecipient('');
      setAmount('');
      alert("Tokens sent successfully.");
    } catch (err: any) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleExchange = async () => {
    if (!user || !fiatAmount || loading) return;
    setLoading(true);
    try {
      const tokens = parseFloat(fiatAmount) / rates[selectedFiat];
      await addDoc(collection(db, 'transactions'), {
        fromUid: user.uid,
        toUid: 'MFUNZI_RESERVE',
        amount: tokens,
        currency: selectedFiat,
        type: 'exchange',
        status: 'completed',
        timestamp: new Date().toISOString(),
        metadata: { fiatAmount, rate: rates[selectedFiat], platform: 'Mfunzi Internal' }
      });
      await updateDoc(doc(db, 'users', user.uid), {
        tokenBalance: increment(tokens)
      });
      setFiatAmount('');
      alert(`Exchanged ${fiatAmount} ${selectedFiat} for ${tokens.toFixed(2)} Tokens.`);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeposit = async () => {
    if (!user || !fiatAmount || !momoNumber || loading) return;
    setLoading(true);
    try {
      const tokens = parseFloat(fiatAmount) / rates['UGX']; // Assuming MoMo is UGX for now
      await addDoc(collection(db, 'transactions'), {
        fromUid: 'SYSTEM_MOMO_GATEWAY',
        toUid: user.uid,
        amount: tokens,
        type: 'deposit',
        status: 'completed',
        timestamp: new Date().toISOString(),
        metadata: {
          momoNumber,
          network: momoNetwork,
          fiatAmount,
          platform: 'MoMo'
        }
      });
      await updateDoc(doc(db, 'users', user.uid), {
        tokenBalance: increment(tokens)
      });
      setFiatAmount('');
      setMomoNumber('');
      alert(`Successfully loaded ${tokens.toFixed(2)} Tokens via ${momoNetwork} MoMo.`);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleWithdraw = async () => {
    if (!user || !fiatAmount || !momoNumber || loading) return;
    const tokens = parseFloat(fiatAmount) / rates['UGX'];
    if (user.tokenBalance < tokens) {
      alert("Insufficient tokens for withdrawal.");
      return;
    }
    setLoading(true);
    try {
      await addDoc(collection(db, 'transactions'), {
        fromUid: user.uid,
        toUid: 'SYSTEM_MOMO_GATEWAY',
        amount: tokens,
        type: 'withdrawal',
        status: 'completed',
        timestamp: new Date().toISOString(),
        metadata: {
          momoNumber,
          network: momoNetwork,
          fiatAmount,
          platform: 'MoMo'
        }
      });
      await updateDoc(doc(db, 'users', user.uid), {
        tokenBalance: increment(-tokens)
      });
      setFiatAmount('');
      setMomoNumber('');
      alert(`Successfully withdrawn ${tokens.toFixed(2)} Tokens to ${momoNetwork} MoMo.`);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filteredTransactions = transactions.filter(tx => {
    const matchesSearch = tx.toUid.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          tx.type.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'All' || tx.type === filterType.toLowerCase();
    return matchesSearch && matchesType;
  });

  const isHighValue = parseFloat(amount) > (user?.tokenBalance || 0) * 0.5;
  const isHighExchange = parseFloat(fiatAmount) / rates[selectedFiat] > (user?.tokenBalance || 0) * 0.5;

  return (
    <div className="max-w-5xl mx-auto space-y-12">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <h2 className="text-4xl font-bold text-white tracking-tighter mb-2">WALLET</h2>
          <p className="text-amber-500/60 uppercase tracking-[0.3em] text-[10px] font-mono">Smart Financial Services</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => setShowUpgrade(true)}
            className="px-6 py-3 glass-card text-xs font-bold uppercase tracking-widest hover:text-amber-400 transition-all"
          >
            Request Upgrade
          </button>
        </div>
      </div>

      {/* Live Rates Ticker */}
      <div className="glass-panel p-4 overflow-hidden relative">
        <div className="absolute inset-y-0 left-0 w-20 bg-gradient-to-r from-[#0a0a0a] to-transparent z-10" />
        <div className="absolute inset-y-0 right-0 w-20 bg-gradient-to-l from-[#0a0a0a] to-transparent z-10" />
        <div className="flex gap-12 animate-marquee whitespace-nowrap">
          {Object.entries(rates).map(([curr, rate]: any) => (
            <div key={curr} className="flex items-center gap-3">
              <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">{curr}/TOKEN</span>
              <span className="text-sm font-mono font-bold text-white">{rate.toLocaleString()}</span>
              <div className="w-2 h-2 rounded-full bg-amber-500 animate-pulse shadow-[0_0_8px_rgba(245,158,11,0.5)]" />
            </div>
          ))}
          {/* Duplicate for seamless loop */}
          {Object.entries(rates).map(([curr, rate]: any) => (
            <div key={`${curr}-loop`} className="flex items-center gap-3">
              <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">{curr}/TOKEN</span>
              <span className="text-sm font-mono font-bold text-white">{rate.toLocaleString()}</span>
              <div className="w-2 h-2 rounded-full bg-amber-500 animate-pulse shadow-[0_0_8px_rgba(245,158,11,0.5)]" />
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Balance Card */}
        <div className="lg:col-span-2 glass-panel p-10 relative overflow-hidden app-grid">
          <div className="absolute top-0 right-0 p-8">
            <div className="w-16 h-16 bg-amber-500/10 rounded-full flex items-center justify-center border border-amber-500/20">
              <Wallet className="w-8 h-8 text-amber-500" />
            </div>
          </div>
          
          <div className="relative z-10">
            <div className="text-[10px] text-gray-500 uppercase tracking-[0.3em] mb-4 font-mono">Available Liquidity</div>
            <div className="flex items-baseline gap-4 mb-8">
              <span className="text-7xl font-bold text-white tracking-tighter text-glow">{user?.tokenBalance?.toLocaleString() || 0}</span>
              <span className="text-xl font-mono text-amber-500/50 font-bold">MFUNZI TOKENS</span>
            </div>
            
            <div className="grid grid-cols-2 gap-8 pt-8 border-t border-white/5">
              <div>
                <div className="text-[10px] text-gray-500 uppercase tracking-widest mb-1">Tier {user?.tier} Limit</div>
                <div className="text-lg font-mono font-bold text-white">{tierLimit.toLocaleString()} <span className="text-xs opacity-30">TOKENS</span></div>
              </div>
              <div>
                <div className="text-[10px] text-gray-500 uppercase tracking-widest mb-1">Status</div>
                <div className="text-lg font-bold text-amber-400 flex items-center gap-2">
                  <Activity className="w-4 h-4" />
                  ACTIVE
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Action Panel */}
        <div className="glass-panel p-8">
          <div className="flex flex-wrap gap-2 mb-8 p-1 bg-white/5 rounded-xl border border-white/10">
            {[
              { id: 'transfer', label: 'Transfer' },
              { id: 'exchange', label: 'Exchange' },
              { id: 'deposit', label: 'Deposit' },
              { id: 'withdraw', label: 'Withdraw' }
            ].map(action => (
              <button 
                key={action.id}
                onClick={() => setWalletAction(action.id as any)}
                className={`flex-1 py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all ${walletAction === action.id ? 'bg-amber-500 text-black' : 'text-gray-500 hover:text-gray-300'}`}
              >
                {action.label}
              </button>
            ))}
          </div>

          {walletAction === 'transfer' && (
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] text-gray-500 uppercase tracking-widest font-bold ml-1">Recipient UID</label>
                <div className="relative">
                  <input 
                    type="text" value={recipient} onChange={(e) => setRecipient(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-white font-mono focus:border-amber-500/50 outline-none transition-all"
                    placeholder="USER_ID_..."
                  />
                  <Bot className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600" />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] text-gray-500 uppercase tracking-widest font-bold ml-1">Token Amount</label>
                <input 
                  type="number" value={amount} onChange={(e) => setAmount(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-white font-mono focus:border-amber-500/50 outline-none transition-all"
                  placeholder="0.00"
                />
              </div>

              {isHighValue && (
                <div className="p-4 bg-yellow-500/5 border border-yellow-500/10 rounded-xl flex items-start gap-3">
                  <AlertCircle className="w-4 h-4 text-yellow-500 flex-shrink-0 mt-0.5" />
                  <p className="text-[10px] text-yellow-500/80 leading-relaxed uppercase tracking-wider">Transaction exceeds 50% of balance. Verification active.</p>
                </div>
              )}

              <button 
                onClick={handleSend} disabled={loading}
                className="w-full bg-amber-500 hover:bg-amber-400 text-black font-bold py-4 rounded-xl transition-all shadow-lg shadow-amber-500/20 uppercase tracking-widest text-xs"
              >
                Execute Transfer
              </button>
            </div>
          )}

          {walletAction === 'exchange' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-2">
                {['UGX', 'KES', 'AED', 'USD'].map(f => (
                  <button 
                    key={f} onClick={() => setSelectedFiat(f)}
                    className={`py-3 rounded-xl text-[10px] font-bold transition-all border ${selectedFiat === f ? 'bg-amber-500/10 border-amber-500/50 text-amber-400' : 'bg-white/5 border-white/5 text-gray-500'}`}
                  >
                    {f}
                  </button>
                ))}
              </div>
              
              <div className="space-y-2">
                <label className="text-[10px] text-gray-500 uppercase tracking-widest font-bold ml-1">Fiat Amount</label>
                <div className="relative">
                  <input 
                    type="number" value={fiatAmount} onChange={(e) => setFiatAmount(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-white font-mono focus:border-amber-500/50 outline-none transition-all"
                    placeholder="0.00"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-bold text-gray-500">{selectedFiat}</span>
                </div>
              </div>

              {isHighExchange && (
                <div className="p-4 bg-yellow-500/5 border border-yellow-500/10 rounded-xl flex items-start gap-3">
                  <AlertCircle className="w-4 h-4 text-yellow-500 flex-shrink-0 mt-0.5" />
                  <p className="text-[10px] text-yellow-500/80 leading-relaxed uppercase tracking-wider">High-value exchange detected. Verification required.</p>
                </div>
              )}

              <button 
                onClick={handleExchange} disabled={loading}
                className="w-full bg-amber-500 hover:bg-amber-400 text-black font-bold py-4 rounded-xl transition-all shadow-lg shadow-amber-500/20 uppercase tracking-widest text-xs"
              >
                Authorize Exchange
              </button>
            </div>
          )}

          {(walletAction === 'deposit' || walletAction === 'withdraw') && (
            <div className="space-y-6">
              <div>
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2 block">Network Provider</label>
                <div className="grid grid-cols-2 gap-2">
                  {['MTN', 'Airtel'].map(n => (
                    <button 
                      key={n}
                      onClick={() => setMomoNetwork(n as any)}
                      className={`py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all ${momoNetwork === n ? 'bg-amber-500/20 border-amber-500 text-amber-400 border' : 'bg-white/5 border border-white/10 text-gray-500'}`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2 block">MoMo Number</label>
                <input 
                  type="text"
                  value={momoNumber}
                  onChange={(e) => setMomoNumber(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-white font-mono focus:border-amber-500/50 outline-none transition-all"
                  placeholder="+256..."
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2 block">Amount (UGX)</label>
                <input 
                  type="number"
                  value={fiatAmount}
                  onChange={(e) => setFiatAmount(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-white font-mono focus:border-amber-500/50 outline-none transition-all"
                  placeholder="0.00"
                />
              </div>
              <button 
                onClick={walletAction === 'deposit' ? handleDeposit : handleWithdraw}
                disabled={loading || !fiatAmount || !momoNumber}
                className="w-full py-4 bg-amber-600 hover:bg-amber-500 text-black rounded-xl font-bold tracking-widest transition-all shadow-lg shadow-amber-600/20 disabled:opacity-30 text-xs"
              >
                {loading ? 'PROCESSING...' : `AUTHORIZE ${walletAction.toUpperCase()}`}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Transaction History */}
      <div className="glass-panel p-10">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10">
          <div>
            <h3 className="text-2xl font-bold text-white tracking-tighter flex items-center gap-3">
              <History className="w-6 h-6 text-amber-500" />
              TRANSACTION HISTORY
            </h3>
            <p className="text-[10px] text-gray-500 uppercase tracking-widest mt-1 font-mono">Your secure activity log</p>
          </div>
          
          <div className="flex gap-3 w-full md:w-auto">
            <div className="relative flex-1 md:w-64">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600" />
              <input 
                type="text" placeholder="Search transactions..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-xs focus:border-amber-500/50 outline-none transition-all"
              />
            </div>
            <select 
              value={filterType} onChange={(e) => setFilterType(e.target.value)}
              className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-[10px] font-bold uppercase tracking-widest text-gray-400 outline-none cursor-pointer hover:bg-white/10 transition-all"
            >
              <option value="All">All Transactions</option>
              <option value="Transfer">Transfers</option>
              <option value="Exchange">Exchanges</option>
            </select>
          </div>
        </div>

        <div className="space-y-3">
          {filteredTransactions.map((tx) => (
            <div key={tx.id} className="group flex items-center justify-between p-5 bg-white/[0.02] rounded-2xl border border-white/5 hover:bg-white/[0.04] hover:border-amber-500/20 transition-all">
              <div className="flex items-center gap-6">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-colors ${tx.type === 'exchange' ? 'bg-blue-500/10 text-blue-400 group-hover:bg-blue-500/20' : 'bg-amber-500/10 text-amber-400 group-hover:bg-amber-500/20'}`}>
                  {tx.type === 'exchange' ? <ArrowRightLeft className="w-5 h-5" /> : <CreditCard className="w-5 h-5" />}
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-bold text-white uppercase tracking-widest text-xs">{tx.type}</span>
                    <span className="text-[8px] px-1.5 py-0.5 bg-white/5 rounded text-gray-500 font-mono">#{tx.id.slice(0, 8)}</span>
                  </div>
                  <div className="text-[10px] text-gray-500 font-mono flex items-center gap-2">
                    <span className="opacity-50">TO:</span>
                    <span className="text-gray-400">{tx.toUid}</span>
                  </div>
                  <div className="text-[9px] text-gray-600 mt-1 font-mono uppercase tracking-tighter">{new Date(tx.timestamp).toLocaleString()}</div>
                </div>
              </div>
              <div className="text-right">
                <div className="font-bold text-xl text-white font-mono tracking-tighter">{tx.amount.toFixed(2)} <span className="text-[10px] opacity-30">TOKENS</span></div>
                <div className="flex items-center justify-end gap-2 mt-1">
                  <div className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                  <span className="text-[9px] text-amber-500 font-bold uppercase tracking-widest">{tx.status}</span>
                </div>
              </div>
            </div>
          ))}
          {filteredTransactions.length === 0 && (
            <div className="py-20 text-center">
              <Activity className="w-12 h-12 text-gray-800 mx-auto mb-4 opacity-20" />
              <p className="text-gray-600 uppercase tracking-[0.3em] text-[10px] font-mono">No forensic data detected</p>
            </div>
          )}
        </div>
      </div>
      {showUpgrade && <UpgradeModal user={user} onClose={() => setShowUpgrade(false)} />}
    </div>
  );
};

const RatingModal = ({ vendorId, userId, onClose }: { vendorId: string, userId: string, onClose: () => void }) => {
  const [score, setScore] = useState(5);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setLoading(true);
    try {
      await addDoc(collection(db, 'ratings'), {
        vendorId,
        userId,
        score,
        comment,
        timestamp: new Date().toISOString()
      });
      
      // Update vendor average rating
      const vendorRef = doc(db, 'vendors', vendorId);
      const vendorSnap = await getDoc(vendorRef);
      if (vendorSnap.exists()) {
        const vendorData = vendorSnap.data() as Vendor;
        const newTotalRatings = (vendorData.totalRatings || 0) + 1;
        const newRating = ((vendorData.rating * (vendorData.totalRatings || 0)) + score) / newTotalRatings;
        await updateDoc(vendorRef, {
          rating: Number(newRating.toFixed(1)),
          totalRatings: newTotalRatings
        });
      }

      alert("Rating submitted. Thank you for your feedback.");
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }} animate={{ opacity: 1 }}
      className="fixed inset-0 bg-black/80 backdrop-blur-md z-[70] flex items-center justify-center p-6"
    >
      <div className="glass-panel p-8 max-w-md w-full relative forensic-grid">
        <h3 className="text-2xl font-bold text-white mb-6 tracking-tight">Rate Vendor Node</h3>
        <div className="space-y-6">
          <div className="flex justify-center gap-2">
            {[1, 2, 3, 4, 5].map(s => (
              <button 
                key={s} onClick={() => setScore(s)}
                className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl font-bold transition-all ${score >= s ? 'bg-yellow-500 text-black shadow-lg shadow-yellow-500/20' : 'bg-white/5 text-gray-500'}`}
              >
                {s}
              </button>
            ))}
          </div>
          <textarea 
            placeholder="Feedback on vendor performance..."
            value={comment} onChange={(e) => setComment(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-white text-sm focus:border-amber-500/50 outline-none h-32 resize-none transition-all"
          />
          <div className="flex gap-3">
            <button onClick={onClose} className="flex-1 py-4 bg-white/5 text-gray-400 font-bold rounded-xl hover:bg-white/10 transition-all uppercase tracking-widest text-[10px]">Cancel</button>
            <button 
              onClick={handleSubmit} disabled={loading}
              className="flex-1 py-4 bg-amber-500 text-black font-bold rounded-xl hover:bg-amber-400 transition-all shadow-lg shadow-amber-500/20 uppercase tracking-widest text-[10px]"
            >
              {loading ? 'Submitting...' : 'Submit Rating'}
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const PromotionManager = ({ vendorId, onClose }: { vendorId: string, onClose: () => void }) => {
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [newPromo, setNewPromo] = useState({ code: '', discountType: 'percentage' as 'percentage' | 'fixed', value: 0, expiryDate: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const q = query(collection(db, 'promotions'), where('vendorId', '==', vendorId));
    const unsubscribe = onSnapshot(q, (snap) => {
      setPromotions(snap.docs.map(d => ({ id: d.id, ...d.data() } as Promotion)));
    });
    return () => unsubscribe();
  }, [vendorId]);

  const handleCreate = async () => {
    if (!newPromo.code || !newPromo.value) return;
    setLoading(true);
    try {
      await addDoc(collection(db, 'promotions'), {
        ...newPromo,
        vendorId,
        active: true,
        timestamp: new Date().toISOString()
      });
      setNewPromo({ code: '', discountType: 'percentage', value: 0, expiryDate: '' });
      alert("Promotion created successfully.");
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const togglePromo = async (promoId: string, active: boolean) => {
    try {
      await updateDoc(doc(db, 'promotions', promoId), { active: !active });
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }} animate={{ opacity: 1 }}
      className="fixed inset-0 bg-black/90 backdrop-blur-xl z-[60] flex items-center justify-center p-6"
    >
      <div className="glass-panel p-10 max-w-4xl w-full max-h-[85vh] overflow-y-auto forensic-grid relative">
        <button onClick={onClose} className="absolute right-6 top-6 p-3 hover:bg-white/10 rounded-full text-gray-500 hover:text-white transition-all"><X className="w-6 h-6" /></button>
        
        <h3 className="text-3xl font-bold text-white mb-8 tracking-tighter">Promotion Governance</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          <div className="space-y-6">
            <h4 className="text-[10px] font-bold uppercase tracking-[0.4em] text-amber-500/50 mb-4">Create New Promotion</h4>
            <div className="space-y-4">
              <input 
                type="text" placeholder="Promo Code (e.g. MFUNZI2024)" value={newPromo.code}
                onChange={(e) => setNewPromo({...newPromo, code: e.target.value.toUpperCase()})}
                className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-white font-mono focus:border-amber-500/50 outline-none transition-all"
              />
              <div className="flex gap-2">
                <select 
                  value={newPromo.discountType} onChange={(e) => setNewPromo({...newPromo, discountType: e.target.value as any})}
                  className="bg-white/5 border border-white/10 rounded-xl px-4 py-4 text-xs font-bold uppercase tracking-widest text-gray-400 outline-none"
                >
                  <option value="percentage">Percentage (%)</option>
                  <option value="fixed">Fixed (Tokens)</option>
                </select>
                <input 
                  type="number" placeholder="Value" value={newPromo.value || ''}
                  onChange={(e) => setNewPromo({...newPromo, value: parseFloat(e.target.value)})}
                  className="flex-1 bg-white/5 border border-white/10 rounded-xl p-4 text-white font-mono focus:border-amber-500/50 outline-none transition-all"
                />
              </div>
              <input 
                type="date" value={newPromo.expiryDate}
                onChange={(e) => setNewPromo({...newPromo, expiryDate: e.target.value})}
                className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-white font-mono focus:border-amber-500/50 outline-none transition-all"
              />
              <button 
                onClick={handleCreate} disabled={loading}
                className="w-full bg-amber-500 text-black font-bold py-4 rounded-xl hover:bg-amber-400 transition-all shadow-lg shadow-amber-500/20 uppercase tracking-widest text-xs"
              >
                {loading ? 'Authorizing...' : 'Deploy Promotion'}
              </button>
            </div>
          </div>

          <div className="space-y-6">
            <h4 className="text-[10px] font-bold uppercase tracking-[0.4em] text-amber-500/50 mb-4">Active Promotions</h4>
            <div className="space-y-3">
              {promotions.map(p => (
                <div key={p.id} className="p-5 bg-white/[0.02] rounded-2xl border border-white/5 flex justify-between items-center group hover:border-amber-500/20 transition-all">
                  <div>
                    <div className="font-bold text-white font-mono text-lg tracking-tighter">{p.code}</div>
                    <div className="text-[10px] text-gray-500 uppercase tracking-widest">
                      {p.discountType === 'percentage' ? `${p.value}% OFF` : `${p.value} TOKENS OFF`}
                    </div>
                  </div>
                  <button 
                    onClick={() => togglePromo(p.id, p.active)}
                    className={`px-4 py-2 rounded-lg text-[8px] font-bold uppercase tracking-widest transition-all ${p.active ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}
                  >
                    {p.active ? 'Active' : 'Disabled'}
                  </button>
                </div>
              ))}
              {promotions.length === 0 && (
                <div className="text-center py-10 text-gray-600 text-[10px] uppercase tracking-widest font-mono">No active promotions detected</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const VendorModal = ({ vendor, products, onClose }: { vendor: Vendor, products: Product[], onClose: () => void }) => {
  const [promotions, setPromotions] = useState<Promotion[]>([]);

  useEffect(() => {
    const q = query(collection(db, 'promotions'), where('vendorId', '==', vendor.id), where('active', '==', true));
    const unsubscribe = onSnapshot(q, (snap) => {
      setPromotions(snap.docs.map(d => ({ id: d.id, ...d.data() } as Promotion)));
    });
    return () => unsubscribe();
  }, [vendor.id]);

  return (
    <motion.div 
      initial={{ opacity: 0 }} animate={{ opacity: 1 }}
      className="fixed inset-0 bg-black/90 backdrop-blur-xl z-[60] flex items-center justify-center p-6"
    >
      <motion.div 
        initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
        className="glass-panel p-10 max-w-4xl w-full max-h-[85vh] overflow-y-auto scrollbar-hide relative forensic-grid"
      >
        <button 
          onClick={onClose} 
          className="absolute right-6 top-6 p-3 hover:bg-white/10 rounded-full transition-all text-gray-500 hover:text-white"
        >
          <X className="w-6 h-6" />
        </button>

        <div className="flex flex-col md:flex-row gap-10 items-start mb-12">
          <div className="relative group">
            <div className="absolute -inset-1 bg-amber-500/20 rounded-3xl blur opacity-0 group-hover:opacity-100 transition-all" />
            <img src={vendor.logo} className="relative w-32 h-32 rounded-3xl object-cover border border-white/10 shadow-2xl" alt={vendor.name} />
          </div>
          
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-3">
              <h3 className="text-4xl font-bold text-white tracking-tighter">{vendor.name}</h3>
              {vendor.verificationStatus === 'verified' && (
                <div className="px-3 py-1 bg-amber-500/10 border border-amber-500/20 rounded-full flex items-center gap-2">
                  <CheckCircle2 className="w-3 h-3 text-amber-500" />
                  <span className="text-[8px] font-bold text-amber-400 uppercase tracking-widest">Verified Node</span>
                </div>
              )}
            </div>
            
            <div className="flex flex-wrap gap-6 text-[10px] text-gray-500 uppercase tracking-[0.2em] font-mono mb-6">
              <span className="flex items-center gap-2 text-yellow-500/80">
                <TrendingUp className="w-3 h-3" /> 
                Rating: {vendor.rating} / 5.0 ({vendor.totalRatings || 0} reviews)
              </span>
              <span className="flex items-center gap-2">
                <Calendar className="w-3 h-3" />
                Active Since: {new Date(vendor.joinedAt).getFullYear()}
              </span>
              <span className="flex items-center gap-2">
                <Globe className="w-3 h-3" />
                Region: East Africa
              </span>
            </div>

            <p className="text-gray-400 leading-relaxed text-sm max-w-2xl font-serif italic">"{vendor.description}"</p>
          </div>
        </div>

        {promotions.length > 0 && (
          <div className="mb-12">
            <div className="flex items-center gap-4 mb-6">
              <div className="h-px flex-1 bg-white/5" />
              <h4 className="text-[10px] font-bold uppercase tracking-[0.4em] text-purple-500/50">Active Promotions</h4>
              <div className="h-px flex-1 bg-white/5" />
            </div>
            <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
              {promotions.map(p => (
                <div key={p.id} className="flex-shrink-0 p-4 bg-purple-500/10 border border-purple-500/20 rounded-2xl">
                  <div className="text-purple-400 font-mono font-bold text-lg tracking-tighter">{p.code}</div>
                  <div className="text-[8px] text-purple-500/70 uppercase tracking-widest font-bold">
                    {p.discountType === 'percentage' ? `${p.value}% OFF` : `${p.value} TOKENS OFF`}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="space-y-8">
          <div className="flex items-center gap-4">
            <div className="h-px flex-1 bg-white/5" />
            <h4 className="text-[10px] font-bold uppercase tracking-[0.4em] text-amber-500/50">Product Inventory</h4>
            <div className="h-px flex-1 bg-white/5" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {products.map(p => (
              <div key={p.id} className="glass-card p-5 flex gap-5 group hover:border-amber-500/30 transition-all">
                <div className="w-24 h-24 rounded-2xl overflow-hidden border border-white/5">
                  <img src={p.image} className="w-full h-full object-cover group-hover:scale-110 transition-all duration-500" alt={p.name} />
                </div>
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <div className="font-bold text-white text-sm mb-1 group-hover:text-amber-400 transition-colors">{p.name}</div>
                    <div className="text-[10px] text-gray-500 font-mono line-clamp-1">{p.description}</div>
                  </div>
                  <div className="text-amber-400 font-mono font-bold text-lg tracking-tighter">
                    {p.price} <span className="text-[10px] opacity-40">TOKENS</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

const MarketplaceView = ({ user }: { user: UserProfile | null }) => {
  const [category, setCategory] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [showUpgrade, setShowUpgrade] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [showCart, setShowCart] = useState(false);
  const [selectedVendor, setSelectedVendor] = useState<Vendor | null>(null);
  const [showPromotionManager, setShowPromotionManager] = useState(false);

  const [products, setProducts] = useState<Product[]>([
    { id: '1', name: 'Jaguar Executive Coach', description: 'Kampala-Kigali-Nairobi. Executive comfort.', price: 150, vendorId: 'jaguar', category: 'Transport', image: 'https://picsum.photos/seed/bus/400/300', metadata: { routes: ['Kampala', 'Kigali', 'Nairobi'], schedule: 'Daily 08:00' } },
    { id: '2', name: 'Trinity Express Pass', description: 'Rwanda-Uganda-Tanzania connectivity.', price: 120, vendorId: 'trinity', category: 'Transport', image: 'https://picsum.photos/seed/trinity/400/300' },
    { id: '3', name: 'Global Bus Ticket', description: 'High-frequency routes to Mbarara and Juba.', price: 80, vendorId: 'global', category: 'Transport', image: 'https://picsum.photos/seed/global/400/300' },
    { id: '4', name: 'Premium Access', description: 'High-frequency service node for verified sellers.', price: 5000, vendorId: 'mfunzi', category: 'Digital', image: 'https://picsum.photos/seed/node/400/300' },
    { id: '5', name: 'Nairobi Tech Summit', description: 'Entry pass for the EAC innovation summit.', price: 300, vendorId: 'events', category: 'Events', image: 'https://picsum.photos/seed/event/400/300' },
  ]);

  const [vendors, setVendors] = useState<Vendor[]>([
    { id: 'jaguar', name: 'Jaguar Executive', description: 'Premium cross-border transport services in East Africa.', logo: 'https://picsum.photos/seed/jaglogo/200/200', verificationStatus: 'verified', rating: 4.8, totalRatings: 124, categories: ['Transport'], joinedAt: '2024-01-01' },
    { id: 'trinity', name: 'Trinity Express', description: 'Reliable Rwanda-Uganda connectivity.', logo: 'https://picsum.photos/seed/trinlogo/200/200', verificationStatus: 'verified', rating: 4.5, totalRatings: 89, categories: ['Transport'], joinedAt: '2024-02-15' },
  ]);

  useEffect(() => {
    const unsubProducts = onSnapshot(collection(db, 'products'), (snap) => {
      if (!snap.empty) setProducts(snap.docs.map(d => ({ id: d.id, ...d.data() } as Product)));
    });
    const unsubVendors = onSnapshot(collection(db, 'vendors'), (snap) => {
      if (!snap.empty) setVendors(snap.docs.map(d => ({ id: d.id, ...d.data() } as Vendor)));
    });
    return () => { unsubProducts(); unsubVendors(); };
  }, []);

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.productId === product.id);
      if (existing) {
        return prev.map(item => item.productId === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { productId: product.id, name: product.name, price: product.price, quantity: 1 }];
    });
  };

  const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  const handleCheckout = async () => {
    if (!user || cart.length === 0) return;
    if (user.tokenBalance < cartTotal) {
      alert("Insufficient tokens for checkout.");
      return;
    }
    try {
      await addDoc(collection(db, 'transactions'), {
        fromUid: user.uid,
        toUid: 'MARKETPLACE_SETTLEMENT',
        amount: cartTotal,
        type: 'payment',
        status: 'completed',
        timestamp: new Date().toISOString(),
        metadata: { items: cart }
      });
      await updateDoc(doc(db, 'users', user.uid), {
        tokenBalance: increment(-cartTotal)
      });
      setCart([]);
      setShowCart(false);
      alert("Checkout successful. You can now rate the vendors.");
    } catch (err) {
      console.error(err);
    }
  };

  const filtered = products.filter(p => {
    const matchesCategory = category === 'All' || p.category === category;
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          p.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="max-w-7xl mx-auto space-y-12">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-8">
        <div>
          <h2 className="text-4xl font-bold text-white tracking-tighter mb-2">SOVEREIGN MARKETPLACE</h2>
          <p className="text-amber-500/60 uppercase tracking-[0.3em] text-[10px] font-mono">Smart Ecosystem • Direct Trade</p>
        </div>
        <div className="flex flex-wrap gap-4 w-full lg:w-auto">
          <div className="relative flex-1 lg:w-64">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600" />
            <input 
              type="text" placeholder="Search products or vendors..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-xs focus:border-amber-500/50 outline-none transition-all"
            />
          </div>
          <button 
            onClick={() => setShowCart(true)}
            className="relative px-6 py-4 bg-white/5 border border-white/10 rounded-2xl hover:bg-white/10 transition-all group"
          >
            <div className="flex items-center justify-center gap-3">
              <ShoppingBag className="w-5 h-5 text-amber-400 group-hover:scale-110 transition-transform" />
              <span className="text-xs font-bold text-white uppercase tracking-widest">Cart</span>
            </div>
            {cart.length > 0 && (
              <span className="absolute -top-2 -right-2 bg-amber-500 text-[#0a0a0a] text-[10px] font-black w-6 h-6 rounded-full flex items-center justify-center shadow-lg shadow-amber-500/20">
                {cart.length}
              </span>
            )}
          </button>
          {user?.tier === 4 ? (
            <button 
              onClick={() => setShowPromotionManager(true)}
              className="px-8 py-4 bg-purple-500/10 border border-purple-500/20 text-purple-400 rounded-2xl font-bold text-xs uppercase tracking-widest hover:bg-purple-500/20 transition-all shadow-lg shadow-purple-500/5"
            >
              Manage Promotions
            </button>
          ) : (
            <button 
              onClick={() => setShowUpgrade(true)}
              className="px-8 py-4 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-2xl font-bold text-xs uppercase tracking-widest hover:bg-amber-500/20 transition-all shadow-lg shadow-amber-500/5"
            >
              Request Vendor Node
            </button>
          )}
        </div>
      </div>

      <div className="flex gap-3 overflow-x-auto pb-4 scrollbar-hide">
        {['All', 'Transport', 'Travel', 'Commerce', 'Events', 'Digital'].map(c => (
          <button 
            key={c} onClick={() => setCategory(c)}
            className={`px-8 py-3 rounded-xl text-[10px] font-bold uppercase tracking-[0.2em] transition-all border ${
              category === c 
                ? 'bg-amber-500 border-amber-400 text-[#0a0a0a] shadow-lg shadow-amber-500/20' 
                : 'bg-white/5 text-gray-500 border-white/5 hover:bg-white/10 hover:text-gray-300'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
        {filtered.map((product) => (
          <motion.div 
            key={product.id} 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -8 }}
            className="group glass-card overflow-hidden flex flex-col"
          >
            <div className="h-56 overflow-hidden relative">
              <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] to-transparent z-10 opacity-60" />
              <img src={product.image} className="w-full h-full object-cover group-hover:scale-110 transition-all duration-700" alt={product.name} referrerPolicy="no-referrer" />
              <div className="absolute top-4 right-4 z-20 px-3 py-1 bg-amber-500/20 backdrop-blur-md border border-amber-500/30 rounded-full text-[8px] font-bold text-amber-400 uppercase tracking-widest">
                {product.category}
              </div>
            </div>
            
            <div className="p-8 flex-1 flex flex-col relative forensic-grid">
              <div className="flex justify-between items-start mb-3">
                <button 
                  onClick={() => {
                    const v = vendors.find(v => v.id === product.vendorId);
                    if (v) setSelectedVendor(v);
                  }}
                  className="text-[9px] text-amber-500/50 uppercase tracking-[0.3em] font-mono hover:text-amber-400 transition-all flex items-center gap-2"
                >
                  <div className="w-1 h-1 rounded-full bg-amber-500/50" />
                  Node: {product.vendorId}
                </button>
                {product.promotions && product.promotions.length > 0 && (
                  <div className="px-2 py-0.5 bg-purple-500/20 border border-purple-500/30 rounded text-[7px] font-bold text-purple-400 uppercase tracking-widest animate-pulse">
                    Promo Active
                  </div>
                )}
              </div>
              
              <h3 className="text-xl font-bold text-white mb-3 tracking-tight group-hover:text-amber-400 transition-colors">{product.name}</h3>
              <p className="text-gray-500 text-xs mb-8 line-clamp-2 leading-relaxed font-serif italic">"{product.description}"</p>
              
              <div className="mt-auto pt-6 border-t border-white/5 flex items-center justify-between">
                <div className="flex flex-col">
                  <span className="text-[8px] text-gray-600 uppercase tracking-widest font-mono mb-1">Liquidity Required</span>
                  <div className="text-2xl font-mono font-bold text-white tracking-tighter">
                    {product.price} <span className="text-[10px] text-amber-500/50">TOKENS</span>
                  </div>
                </div>
                <button 
                  onClick={() => addToCart(product)}
                  className="w-12 h-12 bg-amber-600 hover:bg-amber-500 text-[#0a0a0a] rounded-2xl flex items-center justify-center transition-all shadow-lg shadow-amber-600/20 active:scale-95"
                >
                  <Plus className="w-6 h-6" />
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {showCart && (
        <motion.div 
          initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          className="fixed inset-0 bg-black/90 backdrop-blur-xl z-[60] flex items-center justify-center p-6"
        >
          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
            className="glass-panel p-10 max-w-lg w-full relative forensic-grid"
          >
            <button 
              onClick={() => setShowCart(false)} 
              className="absolute right-6 top-6 p-2 hover:bg-white/10 rounded-full transition-all text-gray-500 hover:text-white"
            >
              <X className="w-6 h-6" />
            </button>

            <div className="flex items-center gap-4 mb-10">
              <div className="w-12 h-12 bg-amber-500/10 rounded-2xl flex items-center justify-center border border-amber-500/20">
                <ShoppingBag className="w-6 h-6 text-amber-500" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-white tracking-tight">FORENSIC CART</h3>
                <p className="text-[9px] text-gray-500 uppercase tracking-widest font-mono">Pending Settlement</p>
              </div>
            </div>
            
            <div className="space-y-4 mb-10 max-h-[45vh] overflow-y-auto pr-4 scrollbar-hide">
              {cart.map(item => (
                <div key={item.productId} className="flex justify-between items-center p-5 bg-white/[0.02] rounded-2xl border border-white/5 group hover:border-amber-500/20 transition-all">
                  <div>
                    <div className="font-bold text-white text-sm mb-1 group-hover:text-amber-400 transition-colors">{item.name}</div>
                    <div className="text-[10px] text-gray-500 font-mono uppercase tracking-widest">{item.quantity} units @ {item.price} TOKENS</div>
                  </div>
                  <div className="font-mono font-bold text-amber-400 text-lg tracking-tighter">{(item.price * item.quantity).toFixed(2)}</div>
                </div>
              ))}
              {cart.length === 0 && (
                <div className="text-center py-16">
                  <Activity className="w-12 h-12 text-gray-800 mx-auto mb-4 opacity-20" />
                  <p className="text-gray-600 uppercase tracking-[0.3em] text-[10px] font-mono">No items detected in cart</p>
                </div>
              )}
            </div>

            <div className="pt-8 border-t border-white/10 space-y-6">
              <div className="flex justify-between items-end">
                <div>
                  <span className="text-gray-600 uppercase tracking-widest text-[9px] font-bold block mb-1">Total Settlement</span>
                  <span className="text-3xl font-mono font-bold text-white tracking-tighter">{cartTotal.toFixed(2)} <span className="text-xs text-amber-500/50">TOKENS</span></span>
                </div>
                <div className="text-right">
                  <span className="text-gray-600 uppercase tracking-widest text-[9px] font-bold block mb-1">Status</span>
                  <span className="text-amber-500 text-[10px] font-bold uppercase tracking-widest">Awaiting Auth</span>
                </div>
              </div>
              <button 
                onClick={handleCheckout}
                disabled={cart.length === 0}
                className="w-full bg-amber-600 hover:bg-amber-500 disabled:opacity-30 disabled:hover:bg-amber-600 text-[#0a0a0a] font-black py-5 rounded-2xl transition-all shadow-xl shadow-amber-600/20 uppercase tracking-[0.2em] text-xs"
              >
                Authorize Settlement
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}

      {selectedVendor && (
        <VendorModal 
          vendor={selectedVendor} 
          products={products.filter(p => p.vendorId === selectedVendor.id)} 
          onClose={() => setSelectedVendor(null)} 
        />
      )}

      {showPromotionManager && user?.tier === 4 && (
        <PromotionManager vendorId={user.uid} onClose={() => setShowPromotionManager(false)} />
      )}

      {/* Rating Modal would be triggered after a successful purchase or from transaction history */}
      {/* For demo, we can trigger it from a "Rate" button in the ledger or after checkout */}
    </div>
  );
};

const BookingsView = ({ user }: { user: UserProfile | null }) => {
  const deals = [
    { id: '1', title: 'Strategic Retreat: Zanzibar', price: 1200, category: 'Travel', rating: 4.9, image: 'https://picsum.photos/seed/zanzibar/800/600' },
    { id: '2', title: 'Business Summit: Nairobi', price: 450, category: 'Conference', rating: 4.7, image: 'https://picsum.photos/seed/nairobi/800/600' },
    { id: '3', title: 'Serengeti Expedition', price: 2500, category: 'Expedition', rating: 5.0, image: 'https://picsum.photos/seed/serengeti/800/600' },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-12">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-4xl font-bold text-white tracking-tighter mb-2">STRATEGIC BOOKINGS</h2>
          <p className="text-amber-500/60 uppercase tracking-[0.3em] text-[10px] font-mono">Travel & Logistics</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {deals.map(deal => (
          <div key={deal.id} className="glass-panel group overflow-hidden border-white/5 hover:border-amber-500/30 transition-all">
            <div className="aspect-video relative overflow-hidden">
              <img 
                src={deal.image} 
                alt={deal.title} 
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#050505] to-transparent" />
              <div className="absolute top-4 left-4 px-3 py-1 bg-amber-500 text-black text-[8px] font-bold uppercase tracking-widest rounded-full">
                {deal.category}
              </div>
            </div>
            <div className="p-6">
              <h4 className="text-lg font-bold text-white mb-2">{deal.title}</h4>
              <div className="flex justify-between items-center">
                <div className="text-amber-400 font-mono font-bold">{deal.price} <span className="text-[10px] opacity-50">TOKENS</span></div>
                <div className="flex items-center gap-1 text-yellow-500">
                  <Star className="w-3 h-3 fill-current" />
                  <span className="text-[10px] font-bold">{deal.rating}</span>
                </div>
              </div>
              <button className="w-full mt-6 py-3 bg-white/5 hover:bg-amber-500 hover:text-black border border-white/10 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all">
                Secure Booking
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const LogisticsView = ({ user }: { user: UserProfile | null }) => {
  const [activeRides, setActiveRides] = useState([
    { id: '1', driver: 'SafeBoda_Node_01', vehicle: 'Motorcycle', status: 'En Route', eta: '4 mins', location: 'Kampala Central' },
    { id: '2', driver: 'Uber_Node_77', vehicle: 'Executive Sedan', status: 'Arriving', eta: '2 mins', location: 'Entebbe Road' },
  ]);

  return (
    <div className="max-w-5xl mx-auto space-y-12">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-4xl font-bold text-white tracking-tighter mb-2">SOVEREIGN LOGISTICS</h2>
          <p className="text-amber-500/60 uppercase tracking-[0.3em] text-[10px] font-mono">Real-time Tracking</p>
        </div>
        <div className="flex items-center gap-3 px-4 py-2 bg-amber-500/10 border border-amber-500/20 rounded-full">
          <div className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
          <span className="text-amber-400 text-[10px] font-bold uppercase tracking-widest">Live Feed</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 glass-panel p-0 overflow-hidden relative min-h-[500px] forensic-grid">
          {/* Simulated Map Background */}
          <div className="absolute inset-0 opacity-20 pointer-events-none">
            <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, rgba(16,185,129,0.1) 1px, transparent 0)', backgroundSize: '40px 40px' }} />
          </div>
          
          <div className="relative p-8 h-full flex flex-col">
            <div className="flex-1 flex items-center justify-center">
              <div className="relative">
                <div className="w-32 h-32 bg-amber-500/5 rounded-full animate-ping absolute -inset-10" />
                <div className="w-12 h-12 bg-amber-500/20 rounded-xl flex items-center justify-center border border-amber-500/40 relative z-10">
                  <Navigation className="w-6 h-6 text-amber-500 animate-pulse" />
                </div>
              </div>
            </div>
            
            <div className="mt-auto glass-panel p-6 border-white/10 backdrop-blur-xl">
              <div className="flex justify-between items-center mb-4">
                <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Active Node: Uber_Node_77</span>
                <span className="text-amber-400 text-[10px] font-bold uppercase tracking-widest">ETA: 2 MINS</span>
              </div>
              <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: '0%' }}
                  animate={{ width: '85%' }}
                  className="h-full bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.5)]"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="glass-panel p-6">
            <h4 className="text-[10px] font-bold uppercase tracking-[0.4em] text-amber-500/50 mb-6">Request Ride or Delivery</h4>
            <div className="space-y-4">
              <button className="w-full p-4 glass-card text-left flex items-center justify-between group hover:border-amber-500/30 transition-all">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-amber-500/10 rounded-lg flex items-center justify-center text-amber-400">
                    <Zap className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-white">SafeBoda</div>
                    <div className="text-[10px] text-gray-500 uppercase font-mono">Instant Delivery</div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-gray-600 group-hover:text-amber-400 transition-all" />
              </button>
              
              <button className="w-full p-4 glass-card text-left flex items-center justify-between group hover:border-blue-500/30 transition-all">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-blue-500/10 rounded-lg flex items-center justify-center text-blue-400">
                    <Car className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-white">Uber</div>
                    <div className="text-[10px] text-gray-500 uppercase font-mono">Premium Transport</div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-gray-600 group-hover:text-blue-400 transition-all" />
              </button>
            </div>
          </div>

          <div className="glass-panel p-6">
            <h4 className="text-[10px] font-bold uppercase tracking-[0.4em] text-purple-500/50 mb-6">Active Status</h4>
            <div className="space-y-4">
              {activeRides.map(ride => (
                <div key={ride.id} className="p-4 bg-white/[0.02] border border-white/5 rounded-xl">
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-xs font-bold text-white">{ride.driver}</span>
                    <span className="text-[8px] px-2 py-0.5 bg-amber-500/10 text-amber-400 rounded-full font-bold uppercase tracking-widest">{ride.status}</span>
                  </div>
                  <div className="text-[10px] text-gray-500 font-mono mb-3">{ride.vehicle} • {ride.location}</div>
                  <div className="text-[10px] text-amber-500/60 font-bold uppercase tracking-widest">ETA: {ride.eta}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const SiterepView = ({ user }: { user: UserProfile | null }) => {
  const [report, setReport] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSiterep = async () => {
      const prompt = "Generate a strategic insights report for the East Africa Community (EAC). Focus on business opportunities, digital trade, and regional growth.";
      const res = await mfunziIntelligence(prompt, user);
      setReport(res || "Failed to generate report.");
      setLoading(false);
    };
    fetchSiterep();
  }, [user]);

  return (
    <div className="max-w-5xl mx-auto space-y-12">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-4xl font-bold text-white tracking-tighter mb-2">SITEREP</h2>
          <p className="text-amber-500/60 uppercase tracking-[0.3em] text-[10px] font-mono">Regional Insights</p>
        </div>
        <div className="flex items-center gap-3 px-4 py-2 bg-amber-500/10 border border-amber-500/20 rounded-full">
          <div className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
          <span className="text-amber-400 text-[10px] font-bold uppercase tracking-widest">Live Feed</span>
        </div>
      </div>

      <div className="glass-panel p-12 min-h-[700px] relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-amber-500 via-blue-500 to-purple-500 opacity-50" />
        
        {loading ? (
          <div className="flex flex-col items-center justify-center h-full gap-6 py-32">
            <div className="relative">
              <Globe className="w-16 h-16 text-amber-500 animate-spin-slow opacity-20" />
              <div className="absolute inset-0 flex items-center justify-center">
                <Activity className="w-8 h-8 text-amber-500 animate-pulse" />
              </div>
            </div>
            <div className="text-gray-500 uppercase tracking-[0.4em] text-[10px] font-mono animate-pulse">Loading Regional Insights...</div>
          </div>
        ) : (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="prose prose-invert prose-amber max-w-none font-serif"
          >
            <div className="mb-12 pb-8 border-b border-white/5 flex justify-between items-center text-[10px] uppercase tracking-[0.2em] font-mono text-gray-500">
              <span>Origin: EAC_NODE_01</span>
              <span>Timestamp: {new Date().toISOString()}</span>
            </div>
            <div className="report-content leading-relaxed text-lg text-gray-300">
              <ReactMarkdown>{report}</ReactMarkdown>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

// --- Financial Services View ---

const FinancialServicesView = ({ user }: { user: UserProfile | null }) => {
  const [products, setProducts] = useState<FinancialProduct[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'loan' | 'insurance'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedVendor, setSelectedVendor] = useState('all');
  const [showCreate, setShowCreate] = useState(false);
  const [onboardingStep, setOnboardingStep] = useState(1);
  const [isVendor, setIsVendor] = useState(false);
  const [showQuoteModal, setShowQuoteModal] = useState<FinancialProduct | null>(null);
  const [showLoanModal, setShowLoanModal] = useState<FinancialProduct | null>(null);
  const [quoteDetails, setQuoteDetails] = useState({ itemValue: 0, individualsCount: 0, additionalInfo: '' });
  const [loanDetails, setLoanDetails] = useState({ amount: 0, duration: '', purpose: '' });
  const [newProduct, setNewProduct] = useState<Partial<FinancialProduct>>({ type: 'loan', status: 'pending', metadata: {} });
  const [newVendor, setNewVendor] = useState<Partial<Vendor>>({ type: 'lender', verificationStatus: 'unverified' });

  useEffect(() => {
    if (!user) return;
    const vCheck = vendors.find(v => v.id === user.uid);
    if (vCheck) setIsVendor(true);
  }, [user, vendors]);

  useEffect(() => {
    // Sample data for demo
    const sampleProducts: FinancialProduct[] = [
      {
        id: 'sample-1',
        name: 'Quick Micro-Credit',
        description: 'Fast approval for small business inventory needs. No collateral required for Tier 3 users.',
        type: 'loan',
        vendorId: 'vendor-1',
        price: 12,
        status: 'active',
        image: 'https://picsum.photos/seed/loan1/800/600',
        terms: 'Standard micro-credit terms apply.',
        metadata: { maxAmount: 5000, duration: '3-6 Months' }
      },
      {
        id: 'sample-2',
        name: 'EAC Transit Insurance',
        description: 'Comprehensive coverage for cross-border logistics. Protect your cargo against theft and damage.',
        type: 'insurance',
        vendorId: 'vendor-2',
        price: 2.5,
        status: 'active',
        image: 'https://picsum.photos/seed/insurance1/800/600',
        terms: 'Coverage valid for EAC transit routes only.',
        metadata: { coverage: 'Full Transit', deductible: 500 }
      },
      {
        id: 'sample-3',
        name: 'Agri-Tech Growth Fund',
        description: 'Low-interest loans for agricultural technology upgrades and seasonal inputs.',
        type: 'loan',
        vendorId: 'vendor-3',
        price: 8,
        status: 'active',
        image: 'https://picsum.photos/seed/loan2/800/600',
        terms: 'Agricultural verification required.',
        metadata: { maxAmount: 25000, duration: '12-24 Months' }
      }
    ];

    const q = query(collection(db, 'financial_products'), where('status', '==', 'active'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const p = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as FinancialProduct));
      setProducts([...sampleProducts, ...p]);
      setLoading(false);
    });

    const vQ = query(collection(db, 'vendors'), where('type', 'in', ['lender', 'insurance']));
    const vUnsubscribe = onSnapshot(vQ, (snapshot) => {
      const v = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Vendor));
      const sampleVendors: Vendor[] = [
        { id: 'vendor-1', name: 'Mfunzi Credit', description: 'Micro-lending for small businesses.', type: 'lender', verificationStatus: 'verified', rating: 4.8, totalRatings: 120, categories: ['loan'], logo: '', terms: '', joinedAt: new Date().toISOString() },
        { id: 'vendor-2', name: 'EAC Assurance', description: 'Regional insurance provider.', type: 'insurance', verificationStatus: 'verified', rating: 4.5, totalRatings: 85, categories: ['insurance'], logo: '', terms: '', joinedAt: new Date().toISOString() },
        { id: 'vendor-3', name: 'AgriBank', description: 'Specialized agricultural lending.', type: 'lender', verificationStatus: 'verified', rating: 4.9, totalRatings: 210, categories: ['loan'], logo: '', terms: '', joinedAt: new Date().toISOString() }
      ];
      setVendors([...sampleVendors, ...v]);
    });

    return () => {
      unsubscribe();
      vUnsubscribe();
    };
  }, []);

  const handleCreateProduct = async () => {
    if (!user) return;
    try {
      await addDoc(collection(db, 'financial_products'), {
        ...newProduct,
        vendorId: user.uid, // Assuming user is the vendor for simplicity in this demo
        status: 'pending',
        image: `https://picsum.photos/seed/${newProduct.name}/800/600`
      });
      setShowCreate(false);
      alert("Product submitted for admin approval.");
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <h2 className="text-4xl font-bold text-white tracking-tighter mb-2">FINANCIAL SERVICES</h2>
          <p className="text-amber-500/60 uppercase tracking-[0.3em] text-[10px] font-mono">Multi-Vendor Credit & Insurance Ecosystem</p>
        </div>
        <div className="flex gap-4">
          <button 
            onClick={() => setShowCreate(true)}
            className="px-6 py-3 bg-amber-500 text-black rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-amber-400 transition-all shadow-lg shadow-amber-500/20 flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            List Service
          </button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-4 items-center">
        <div className="flex-1 relative w-full">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input 
            type="text" placeholder="Search products or descriptions..." 
            className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-xs text-white focus:border-amber-500/50 outline-none transition-all"
            value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <select 
          className="bg-white/5 border border-white/10 rounded-xl py-3 px-6 text-[10px] font-bold uppercase tracking-widest text-gray-400 focus:border-amber-500/50 outline-none"
          value={selectedVendor} onChange={(e) => setSelectedVendor(e.target.value)}
        >
          <option value="all">All Vendors</option>
          {vendors.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
        </select>
        <div className="flex gap-2 overflow-x-auto pb-4 md:pb-0 scrollbar-hide">
          {['all', 'loan', 'insurance'].map((f) => (
            <button 
              key={f} onClick={() => setFilter(f as any)}
              className={`px-8 py-3 rounded-xl text-[10px] font-bold uppercase tracking-[0.2em] transition-all border whitespace-nowrap ${
                filter === f 
                  ? 'bg-amber-500 border-amber-400 text-[#0a0a0a] shadow-lg shadow-amber-500/20' 
                  : 'bg-white/5 text-gray-500 border-white/5 hover:bg-white/10 hover:text-gray-300'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {products
          .filter(p => filter === 'all' || p.type === filter)
          .filter(p => selectedVendor === 'all' || p.vendorId === selectedVendor)
          .filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.description.toLowerCase().includes(searchQuery.toLowerCase()))
          .map(product => {
          const vendor = vendors.find(v => v.id === product.vendorId);
          return (
            <motion.div 
              key={product.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-panel group overflow-hidden border-white/5 hover:border-amber-500/30 transition-all flex flex-col"
            >
              <div className="h-48 overflow-hidden relative">
                <img src={product.image} className="w-full h-full object-cover group-hover:scale-110 transition-all duration-700" alt={product.name} referrerPolicy="no-referrer" />
                <div className="absolute top-4 right-4 z-20 px-3 py-1 bg-amber-500/20 backdrop-blur-md border border-amber-500/30 rounded-full text-[8px] font-bold text-amber-400 uppercase tracking-widest">
                  {product.type}
                </div>
              </div>
              
              <div className="p-6 flex-1 flex flex-col">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center text-[8px] font-bold text-white">
                    {vendor?.name?.[0] || 'V'}
                  </div>
                  <span className="text-[10px] text-gray-500 uppercase tracking-widest">{vendor?.name || 'Verified Vendor'}</span>
                </div>
                
                <h3 className="text-xl font-bold text-white mb-2 tracking-tight group-hover:text-amber-400 transition-colors">{product.name}</h3>
                <p className="text-gray-500 text-xs mb-6 line-clamp-2 leading-relaxed italic">"{product.description}"</p>
                
                <div className="space-y-3 mb-8">
                  <div className="flex justify-between text-[10px] uppercase tracking-widest">
                    <span className="text-gray-600">Rate/Premium</span>
                    <span className="text-amber-500 font-bold">{product.price}%</span>
                  </div>
                  {product.type === 'loan' ? (
                    <>
                      <div className="flex justify-between text-[10px] uppercase tracking-widest">
                        <span className="text-gray-600">Max Amount</span>
                        <span className="text-white font-bold">{product.metadata.maxAmount} TOKENS</span>
                      </div>
                      <div className="flex justify-between text-[10px] uppercase tracking-widest">
                        <span className="text-gray-600">Duration</span>
                        <span className="text-white font-bold">{product.metadata.duration}</span>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="flex justify-between text-[10px] uppercase tracking-widest">
                        <span className="text-gray-600">Coverage</span>
                        <span className="text-white font-bold">{product.metadata.coverage}</span>
                      </div>
                      <div className="flex justify-between text-[10px] uppercase tracking-widest">
                        <span className="text-gray-600">Deductible</span>
                        <span className="text-white font-bold">{product.metadata.deductible} TOKENS</span>
                      </div>
                    </>
                  )}
                </div>

                <button 
                  onClick={() => product.type === 'loan' ? setShowLoanModal(product) : setShowQuoteModal(product)}
                  className="w-full py-4 bg-white/5 border border-white/10 rounded-xl text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-amber-500 hover:text-black transition-all"
                >
                  {product.type === 'loan' ? 'Apply for Loan' : 'Get Insurance Quote'}
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>

      {showCreate && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-xl z-[100] flex items-center justify-center p-6">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-[#0a0a0a] border border-white/10 rounded-3xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto scrollbar-hide"
          >
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-2xl font-bold text-white tracking-tighter">
                {!isVendor ? `VENDOR ONBOARDING (STEP ${onboardingStep}/4)` : 'LIST FINANCIAL SERVICE'}
              </h3>
              <button onClick={() => setShowCreate(false)} className="p-2 hover:bg-white/5 rounded-full"><X className="w-6 h-6 text-gray-500" /></button>
            </div>

            {!isVendor ? (
              <div className="space-y-6">
                {onboardingStep === 1 && (
                  <div className="space-y-4">
                    <div className="text-[10px] text-amber-500 font-bold uppercase tracking-widest">Business Identity</div>
                    <input 
                      type="text" placeholder="Business Name" 
                      className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-white focus:border-amber-500/50 outline-none"
                      value={newVendor.name} onChange={(e) => setNewVendor({...newVendor, name: e.target.value})}
                    />
                    <div className="grid grid-cols-2 gap-4">
                      <button 
                        onClick={() => setNewVendor({...newVendor, type: 'lender'})}
                        className={`p-4 rounded-2xl border transition-all flex flex-col items-center gap-3 ${newVendor.type === 'lender' ? 'bg-amber-500/10 border-amber-500/50 text-amber-500' : 'bg-white/5 border-white/10 text-gray-500'}`}
                      >
                        <Landmark className="w-8 h-8" />
                        <span className="text-[10px] font-bold uppercase tracking-widest">Lender</span>
                      </button>
                      <button 
                        onClick={() => setNewVendor({...newVendor, type: 'insurance'})}
                        className={`p-4 rounded-2xl border transition-all flex flex-col items-center gap-3 ${newVendor.type === 'insurance' ? 'bg-amber-500/10 border-amber-500/50 text-amber-500' : 'bg-white/5 border-white/10 text-gray-500'}`}
                      >
                        <Shield className="w-8 h-8" />
                        <span className="text-[10px] font-bold uppercase tracking-widest">Insurance</span>
                      </button>
                    </div>
                  </div>
                )}

                {onboardingStep === 2 && (
                  <div className="space-y-4">
                    <div className="text-[10px] text-amber-500 font-bold uppercase tracking-widest">Registration & Location</div>
                    <input 
                      type="text" placeholder="Registration Number" 
                      className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-white focus:border-amber-500/50 outline-none"
                      value={newVendor.registrationNumber} onChange={(e) => setNewVendor({...newVendor, registrationNumber: e.target.value})}
                    />
                    <input 
                      type="text" placeholder="Business Location" 
                      className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-white focus:border-amber-500/50 outline-none"
                      value={newVendor.location} onChange={(e) => setNewVendor({...newVendor, location: e.target.value})}
                    />
                  </div>
                )}

                {onboardingStep === 3 && (
                  <div className="space-y-4">
                    <div className="text-[10px] text-amber-500 font-bold uppercase tracking-widest">Tax Information</div>
                    <input 
                      type="text" placeholder="Tax ID / PIN" 
                      className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-white focus:border-amber-500/50 outline-none"
                      value={newVendor.taxInfo} onChange={(e) => setNewVendor({...newVendor, taxInfo: e.target.value})}
                    />
                    <textarea 
                      placeholder="Brief Business Description" 
                      className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-white focus:border-amber-500/50 outline-none h-32"
                      value={newVendor.description} onChange={(e) => setNewVendor({...newVendor, description: e.target.value})}
                    />
                  </div>
                )}

                {onboardingStep === 4 && (
                  <div className="space-y-4">
                    <div className="text-[10px] text-amber-500 font-bold uppercase tracking-widest">Terms & Procedures</div>
                    <textarea 
                      placeholder="Standard Operating Procedures & Terms" 
                      className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-white focus:border-amber-500/50 outline-none h-48"
                      value={newVendor.terms} onChange={(e) => setNewVendor({...newVendor, terms: e.target.value})}
                    />
                  </div>
                )}

                <div className="flex gap-4 pt-4">
                  {onboardingStep > 1 && (
                    <button 
                      onClick={() => setOnboardingStep(onboardingStep - 1)}
                      className="flex-1 py-4 bg-white/5 text-white font-bold rounded-2xl hover:bg-white/10 transition-all uppercase tracking-widest text-[10px]"
                    >
                      Back
                    </button>
                  )}
                  <button 
                    onClick={async () => {
                      if (onboardingStep < 4) {
                        setOnboardingStep(onboardingStep + 1);
                      } else {
                        if (!user) return;
                        await setDoc(doc(db, 'vendors', user.uid), {
                          ...newVendor,
                          id: user.uid,
                          verificationStatus: 'verified', // Auto-verify for Tier 4 in this demo
                          rating: 5,
                          totalRatings: 0,
                          joinedAt: new Date().toISOString()
                        });
                        setIsVendor(true);
                        setOnboardingStep(1);
                      }
                    }}
                    className="flex-[2] py-4 bg-amber-500 text-black font-bold rounded-2xl hover:bg-amber-400 transition-all uppercase tracking-widest text-[10px]"
                  >
                    {onboardingStep === 4 ? 'Complete Onboarding' : 'Next Step'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <button 
                    onClick={() => setNewProduct({...newProduct, type: 'loan'})}
                    className={`p-4 rounded-2xl border transition-all flex flex-col items-center gap-3 ${newProduct.type === 'loan' ? 'bg-amber-500/10 border-amber-500/50 text-amber-500' : 'bg-white/5 border-white/10 text-gray-500'}`}
                  >
                    <Landmark className="w-8 h-8" />
                    <span className="text-[10px] font-bold uppercase tracking-widest">Money Lending</span>
                  </button>
                  <button 
                    onClick={() => setNewProduct({...newProduct, type: 'insurance'})}
                    className={`p-4 rounded-2xl border transition-all flex flex-col items-center gap-3 ${newProduct.type === 'insurance' ? 'bg-amber-500/10 border-amber-500/50 text-amber-500' : 'bg-white/5 border-white/10 text-gray-500'}`}
                  >
                    <Shield className="w-8 h-8" />
                    <span className="text-[10px] font-bold uppercase tracking-widest">Insurance</span>
                  </button>
                </div>

                <div className="space-y-4">
                  <input 
                    type="text" placeholder="Service Name" 
                    className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-white focus:border-amber-500/50 outline-none"
                    onChange={(e) => setNewProduct({...newProduct, name: e.target.value})}
                  />
                  <textarea 
                    placeholder="Service Description" 
                    className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-white focus:border-amber-500/50 outline-none h-32"
                    onChange={(e) => setNewProduct({...newProduct, description: e.target.value})}
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <input 
                      type="number" placeholder={newProduct.type === 'loan' ? "Interest Rate (%)" : "Premium Rate (%)"}
                      className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-white focus:border-amber-500/50 outline-none"
                      onChange={(e) => setNewProduct({...newProduct, price: parseFloat(e.target.value)})}
                    />
                    {newProduct.type === 'loan' ? (
                      <input 
                        type="number" placeholder="Max Amount (Tokens)"
                        className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-white focus:border-amber-500/50 outline-none"
                        onChange={(e) => setNewProduct({...newProduct, metadata: {...newProduct.metadata, maxAmount: parseFloat(e.target.value)}})}
                      />
                    ) : (
                      <input 
                        type="text" placeholder="Coverage Type"
                        className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-white focus:border-amber-500/50 outline-none"
                        onChange={(e) => setNewProduct({...newProduct, metadata: {...newProduct.metadata, coverage: e.target.value}})}
                      />
                    )}
                  </div>
                  <textarea 
                    placeholder="Terms & Procedures" 
                    className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-white focus:border-amber-500/50 outline-none h-32"
                    onChange={(e) => setNewProduct({...newProduct, terms: e.target.value})}
                  />
                </div>

                <button 
                  onClick={handleCreateProduct}
                  className="w-full py-5 bg-amber-500 text-black font-bold rounded-2xl hover:bg-amber-400 transition-all shadow-xl shadow-amber-500/20 uppercase tracking-[0.2em] text-xs"
                >
                  Submit for Approval
                </button>
              </div>
            )}
          </motion.div>
        </div>
      )}
      {showQuoteModal && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-xl z-[100] flex items-center justify-center p-6">
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="bg-[#0a0a0a] border border-white/10 rounded-3xl p-8 max-w-md w-full">
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-2xl font-bold text-white tracking-tighter uppercase">Get Insurance Quote</h3>
              <button onClick={() => setShowQuoteModal(null)} className="p-2 hover:bg-white/5 rounded-full"><X className="w-6 h-6 text-gray-500" /></button>
            </div>
            <div className="space-y-6">
              <div className="p-4 bg-amber-500/5 border border-amber-500/20 rounded-xl">
                <div className="text-[10px] text-amber-500 font-bold uppercase tracking-widest mb-1">Product</div>
                <div className="text-white font-bold">{showQuoteModal.name}</div>
              </div>
              <div className="space-y-4">
                <input 
                  type="number" placeholder="Item Value (Tokens)" 
                  className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-white focus:border-amber-500/50 outline-none"
                  onChange={(e) => setQuoteDetails({...quoteDetails, itemValue: parseFloat(e.target.value)})}
                />
                <input 
                  type="number" placeholder="Number of Individuals" 
                  className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-white focus:border-amber-500/50 outline-none"
                  onChange={(e) => setQuoteDetails({...quoteDetails, individualsCount: parseInt(e.target.value)})}
                />
                <textarea 
                  placeholder="Additional Details (Transit route, cargo type, etc.)" 
                  className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-white focus:border-amber-500/50 outline-none h-32"
                  onChange={(e) => setQuoteDetails({...quoteDetails, additionalInfo: e.target.value})}
                />
              </div>
              <button 
                onClick={async () => {
                  if (!user) return;
                  await addDoc(collection(db, 'users', user.uid, 'insurance_quotes'), {
                    productId: showQuoteModal.id,
                    userId: user.uid,
                    vendorId: showQuoteModal.vendorId,
                    details: quoteDetails,
                    status: 'pending',
                    timestamp: new Date().toISOString()
                  });
                  alert("Quote request submitted.");
                  setShowQuoteModal(null);
                }}
                className="w-full py-5 bg-amber-500 text-black font-bold rounded-2xl hover:bg-amber-400 transition-all uppercase tracking-widest text-xs"
              >
                Request Quote
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {showLoanModal && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-xl z-[100] flex items-center justify-center p-6">
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="bg-[#0a0a0a] border border-white/10 rounded-3xl p-8 max-w-md w-full">
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-2xl font-bold text-white tracking-tighter uppercase">Loan Application</h3>
              <button onClick={() => setShowLoanModal(null)} className="p-2 hover:bg-white/5 rounded-full"><X className="w-6 h-6 text-gray-500" /></button>
            </div>
            <div className="space-y-6">
              <div className="p-4 bg-amber-500/5 border border-amber-500/20 rounded-xl">
                <div className="text-[10px] text-amber-500 font-bold uppercase tracking-widest mb-1">Lender</div>
                <div className="text-white font-bold">{vendors.find(v => v.id === showLoanModal.vendorId)?.name}</div>
              </div>
              <div className="space-y-4">
                <input 
                  type="number" placeholder="Loan Amount (Tokens)" 
                  className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-white focus:border-amber-500/50 outline-none"
                  onChange={(e) => setLoanDetails({...loanDetails, amount: parseFloat(e.target.value)})}
                />
                <input 
                  type="text" placeholder="Duration (e.g., 6 Months)" 
                  className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-white focus:border-amber-500/50 outline-none"
                  onChange={(e) => setLoanDetails({...loanDetails, duration: e.target.value})}
                />
                <textarea 
                  placeholder="Purpose of Loan" 
                  className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-white focus:border-amber-500/50 outline-none h-32"
                  onChange={(e) => setLoanDetails({...loanDetails, purpose: e.target.value})}
                />
              </div>
              <button 
                onClick={async () => {
                  if (!user) return;
                  await addDoc(collection(db, 'users', user.uid, 'loan_applications'), {
                    productId: showLoanModal.id,
                    userId: user.uid,
                    vendorId: showLoanModal.vendorId,
                    ...loanDetails,
                    status: 'pending',
                    timestamp: new Date().toISOString()
                  });
                  alert("Loan application submitted.");
                  setShowLoanModal(null);
                }}
                className="w-full py-5 bg-amber-500 text-black font-bold rounded-2xl hover:bg-amber-400 transition-all uppercase tracking-widest text-xs"
              >
                Submit Application
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

const AdminPanelView = ({ user }: { user: UserProfile | null }) => {
  const [pendingProducts, setPendingProducts] = useState<FinancialProduct[]>([]);
  const [verifications, setVerifications] = useState<VerificationRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'products' | 'verifications'>('products');

  useEffect(() => {
    const pQ = query(collection(db, 'financial_products'), where('status', '==', 'pending'));
    const pUnsubscribe = onSnapshot(pQ, (snap) => {
      setPendingProducts(snap.docs.map(d => ({ id: d.id, ...d.data() } as FinancialProduct)));
    });

    const vQ = query(collection(db, 'verifications'), where('status', '==', 'pending'));
    const vUnsubscribe = onSnapshot(vQ, (snap) => {
      setVerifications(snap.docs.map(d => ({ id: d.id, ...d.data() } as VerificationRequest)));
      setLoading(false);
    });

    return () => {
      pUnsubscribe();
      vUnsubscribe();
    };
  }, []);

  const handleApproveProduct = async (id: string) => {
    try {
      await updateDoc(doc(db, 'financial_products', id), { status: 'active' });
    } catch (err) { console.error(err); }
  };

  const handleRejectProduct = async (id: string) => {
    try {
      await updateDoc(doc(db, 'financial_products', id), { status: 'rejected' });
    } catch (err) { console.error(err); }
  };

  const handleApproveVerification = async (req: VerificationRequest) => {
    try {
      await updateDoc(doc(db, 'verifications', req.id), { status: 'approved' });
      await updateDoc(doc(db, 'users', req.uid), { tier: req.targetTier, verificationStatus: 'verified' });
    } catch (err) { console.error(err); }
  };

  const handleRejectVerification = async (id: string) => {
    try {
      await updateDoc(doc(db, 'verifications', id), { status: 'rejected' });
    } catch (err) { console.error(err); }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-12">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-4xl font-bold text-white tracking-tighter mb-2">ADMIN PANEL</h2>
          <p className="text-amber-500/60 uppercase tracking-[0.3em] text-[10px] font-mono">System Governance & Verification Hub</p>
        </div>
        <div className="flex bg-white/5 p-1 rounded-xl border border-white/10">
          <button 
            onClick={() => setActiveTab('products')}
            className={`px-6 py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all ${activeTab === 'products' ? 'bg-amber-500 text-black' : 'text-gray-500 hover:text-white'}`}
          >
            Products
          </button>
          <button 
            onClick={() => setActiveTab('verifications')}
            className={`px-6 py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all ${activeTab === 'verifications' ? 'bg-amber-500 text-black' : 'text-gray-500 hover:text-white'}`}
          >
            Verifications
          </button>
        </div>
      </div>

      <div className="glass-panel overflow-hidden">
        {activeTab === 'products' ? (
          <div className="divide-y divide-white/5">
            <div className="p-6 bg-white/[0.02] border-b border-white/5">
              <h4 className="text-[10px] font-bold uppercase tracking-[0.4em] text-amber-500/50">Pending Financial Products</h4>
            </div>
            {pendingProducts.length === 0 ? (
              <div className="p-12 text-center text-gray-600 uppercase tracking-widest text-xs">No pending products</div>
            ) : (
              pendingProducts.map(p => (
                <div key={p.id} className="p-8 flex items-center justify-between hover:bg-white/[0.01] transition-all">
                  <div className="flex items-center gap-6">
                    <div className="w-16 h-16 rounded-xl overflow-hidden border border-white/10">
                      <img src={p.image} className="w-full h-full object-cover" alt={p.name} referrerPolicy="no-referrer" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[8px] font-bold uppercase tracking-widest px-2 py-0.5 bg-amber-500/10 text-amber-500 border border-amber-500/20 rounded-full">{p.type}</span>
                        <h3 className="text-lg font-bold text-white">{p.name}</h3>
                      </div>
                      <p className="text-xs text-gray-500 max-w-md line-clamp-1">{p.description}</p>
                      <div className="mt-2 text-[10px] text-gray-600 font-mono">Vendor ID: {p.vendorId}</div>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <button onClick={() => handleApproveProduct(p.id)} className="px-4 py-2 bg-green-500/10 text-green-500 border border-green-500/20 rounded-lg text-[10px] font-bold uppercase tracking-widest hover:bg-green-500 hover:text-black transition-all">Approve</button>
                    <button onClick={() => handleRejectProduct(p.id)} className="px-4 py-2 bg-red-500/10 text-red-500 border border-red-500/20 rounded-lg text-[10px] font-bold uppercase tracking-widest hover:bg-red-500 hover:text-black transition-all">Reject</button>
                  </div>
                </div>
              ))
            )}
          </div>
        ) : (
          <div className="divide-y divide-white/5">
            <div className="p-6 bg-white/[0.02] border-b border-white/5">
              <h4 className="text-[10px] font-bold uppercase tracking-[0.4em] text-amber-500/50">Tier Upgrade Requests</h4>
            </div>
            {verifications.length === 0 ? (
              <div className="p-12 text-center text-gray-600 uppercase tracking-widest text-xs">No pending verifications</div>
            ) : (
              verifications.map(v => (
                <div key={v.id} className="p-8 flex items-center justify-between hover:bg-white/[0.01] transition-all">
                  <div className="flex items-center gap-6">
                    <div className="w-12 h-12 bg-blue-500/10 rounded-xl flex items-center justify-center text-blue-400 border border-blue-500/20">
                      <UserIcon className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[8px] font-bold uppercase tracking-widest px-2 py-0.5 bg-blue-500/10 text-blue-500 border border-blue-500/20 rounded-full">Tier {v.targetTier} Request</span>
                        <h3 className="text-lg font-bold text-white">User: {v.uid.slice(0, 8)}...</h3>
                      </div>
                      <div className="flex gap-4 mt-2">
                        {Object.entries(v.data).map(([key, val]) => (
                          <div key={key} className="text-[8px] uppercase tracking-widest text-gray-600">
                            <span className="text-gray-400">{key}:</span> {val as string}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <button onClick={() => handleApproveVerification(v)} className="px-4 py-2 bg-green-500/10 text-green-500 border border-green-500/20 rounded-lg text-[10px] font-bold uppercase tracking-widest hover:bg-green-500 hover:text-black transition-all">Approve</button>
                    <button onClick={() => handleRejectVerification(v.id)} className="px-4 py-2 bg-red-500/10 text-red-500 border border-red-500/20 rounded-lg text-[10px] font-bold uppercase tracking-widest hover:bg-red-500 hover:text-black transition-all">Reject</button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};

const LogsView = ({ user }: { user: UserProfile | null }) => {
  const [logs, setLogs] = useState<LogEntry[]>([
    { id: '1', type: 'security', message: 'Neurotoxic block triggered: Unauthorized API attempt from 192.168.1.1', timestamp: new Date().toISOString(), severity: 'high' },
    { id: '2', type: 'transaction', message: 'Token transfer authorized: 500 TOKENS to node_772', timestamp: new Date(Date.now() - 3600000).toISOString(), severity: 'low' },
    { id: '3', type: 'system', message: 'System re-synchronized with EAC Siterep feed', timestamp: new Date(Date.now() - 7200000).toISOString(), severity: 'medium' },
    { id: '4', type: 'security', message: 'Decolonization node handshake successful: Juba_Node_09', timestamp: new Date(Date.now() - 10800000).toISOString(), severity: 'low' },
  ]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [ratingVendorId, setRatingVendorId] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, 'transactions'), where('fromUid', '==', user.uid), orderBy('timestamp', 'desc'));
    const unsubscribe = onSnapshot(q, (snap) => {
      setTransactions(snap.docs.map(d => ({ id: d.id, ...d.data() } as Transaction)));
    });
    return () => unsubscribe();
  }, [user]);

  return (
    <div className="max-w-5xl mx-auto space-y-12">
      <div>
        <h2 className="text-4xl font-bold text-white tracking-tighter mb-2">ACTIVITY LOG</h2>
        <p className="text-amber-500/60 uppercase tracking-[0.3em] text-[10px] font-mono">Your Transaction & Activity History</p>
      </div>

      <div className="space-y-8">
        <div className="glass-panel overflow-hidden">
          <div className="p-6 border-b border-white/5 bg-white/[0.02]">
            <h4 className="text-[10px] font-bold uppercase tracking-[0.4em] text-amber-500/50">Payment History</h4>
          </div>
          <div className="divide-y divide-white/5">
            {transactions.filter(tx => tx.type === 'payment').map(tx => (
              <div key={tx.id} className="p-6 flex items-center justify-between hover:bg-white/[0.02] transition-all">
                <div className="flex items-center gap-6">
                  <div className="w-10 h-10 bg-amber-500/10 rounded-xl flex items-center justify-center text-amber-400">
                    <ShoppingBag className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-white">Payment to {tx.toUid}</div>
                    <div className="text-[10px] text-gray-500 font-mono">{new Date(tx.timestamp).toLocaleString()}</div>
                  </div>
                </div>
                <div className="flex items-center gap-6">
                  <div className="text-right">
                    <div className="text-lg font-mono font-bold text-white">{tx.amount} TOKENS</div>
                    <div className="text-[8px] text-amber-500 uppercase font-bold">{tx.status}</div>
                  </div>
                  <button 
                    onClick={() => setRatingVendorId(tx.toUid)}
                    className="px-4 py-2 bg-yellow-500/10 border border-yellow-500/20 text-yellow-500 rounded-lg text-[8px] font-bold uppercase tracking-widest hover:bg-yellow-500/20 transition-all"
                  >
                    Rate Service
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-panel overflow-hidden">
          <div className="p-6 border-b border-white/5 bg-white/[0.02]">
            <h4 className="text-[10px] font-bold uppercase tracking-[0.4em] text-blue-500/50">Security Activity</h4>
          </div>
          <div className="divide-y divide-white/5">
            {logs.map((log) => (
              <div key={log.id} className="grid grid-cols-12 gap-4 p-6 hover:bg-white/[0.02] transition-colors items-center group">
                <div className="col-span-1">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                    log.type === 'security' ? 'bg-red-500/10 text-red-400' :
                    log.type === 'transaction' ? 'bg-amber-500/10 text-amber-400' :
                    'bg-blue-500/10 text-blue-400'
                  }`}>
                    {log.type === 'security' ? <Shield className="w-4 h-4" /> :
                     log.type === 'transaction' ? <ArrowRightLeft className="w-4 h-4" /> :
                     <Activity className="w-4 h-4" />}
                  </div>
                </div>
                <div className="col-span-2 text-[10px] font-mono text-gray-500">
                  {new Date(log.timestamp).toLocaleTimeString()}
                </div>
                <div className="col-span-7 text-sm font-mono text-gray-300 group-hover:text-white transition-colors">
                  {log.message}
                </div>
                <div className="col-span-2 text-right">
                  <span className={`text-[8px] font-bold uppercase tracking-[0.2em] px-2 py-1 rounded-full border ${
                    log.severity === 'high' ? 'bg-red-500/10 border-red-500/20 text-red-400' :
                    log.severity === 'medium' ? 'bg-yellow-500/10 border-yellow-500/20 text-yellow-400' :
                    'bg-amber-500/10 border-amber-500/20 text-amber-400'
                  }`}>
                    {log.severity}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      {ratingVendorId && user && (
        <RatingModal vendorId={ratingVendorId} userId={user.uid} onClose={() => setRatingVendorId(null)} />
      )}
    </div>
  );
};

const VisualWaveform = ({ active, color = 'amber' }: { active: boolean, color?: string }) => {
  return (
    <div className="flex items-center gap-0.5 h-4">
      {[...Array(8)].map((_, i) => (
        <motion.div
          key={i}
          animate={active ? {
            height: [4, 16, 8, 12, 4],
            opacity: [0.3, 1, 0.5, 0.8, 0.3]
          } : { height: 4, opacity: 0.2 }}
          transition={{
            duration: 0.8,
            repeat: Infinity,
            delay: i * 0.1,
            ease: "easeInOut"
          }}
          className={`w-1 rounded-full ${color === 'amber' ? 'bg-amber-500' : 'bg-blue-500'}`}
        />
      ))}
    </div>
  );
};

const LiveIntelligenceNode = ({ deafMode, onTranscription }: { deafMode: boolean, onTranscription: (text: string, role: 'user' | 'assistant') => void }) => {
  const [isActive, setIsActive] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [transcription, setTranscription] = useState<{ text: string, role: 'user' | 'assistant' } | null>(null);
  const sessionRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);

  const startSession = async () => {
    setIsConnecting(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const session = await ai.live.connect({
        model: "gemini-3.1-flash-live-preview",
        config: {
          systemInstruction: "You are Mfunzi, a smart services ecosystem. Provide strategic insights and support. Be concise, direct, and helpful.",
          inputAudioTranscription: {},
          outputAudioTranscription: {}
        },
        callbacks: {
          onopen: () => {
            setIsActive(true);
            setIsConnecting(false);
            startMic();
          },
          onmessage: (msg: any) => {
            if (msg.serverContent?.modelTurn?.parts?.[0]?.text) {
              const text = msg.serverContent.modelTurn.parts[0].text;
              setTranscription({ text, role: 'assistant' });
              onTranscription(text, 'assistant');
            }
            if (msg.serverContent?.inputAudioTranscription?.text) {
              const text = msg.serverContent.inputAudioTranscription.text;
              setTranscription({ text, role: 'user' });
              onTranscription(text, 'user');
            }
          },
          onclose: () => {
            setIsActive(false);
            stopMic();
          },
          onerror: (err) => {
            console.error("Live API Error:", err);
            setIsActive(false);
            setIsConnecting(false);
          }
        }
      });
      sessionRef.current = session;
    } catch (err) {
      console.error("Live API Connection Error:", err);
      setIsConnecting(false);
    }
  };

  const stopSession = () => {
    if (sessionRef.current) {
      sessionRef.current.close();
    }
    setIsActive(false);
  };

  const startMic = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioContextRef.current = new AudioContext({ sampleRate: 16000 });
      const source = audioContextRef.current.createMediaStreamSource(stream);
      processorRef.current = audioContextRef.current.createScriptProcessor(4096, 1, 1);

      processorRef.current.onaudioprocess = (e) => {
        const inputData = e.inputBuffer.getChannelData(0);
        const pcmData = new Int16Array(inputData.length);
        for (let i = 0; i < inputData.length; i++) {
          pcmData[i] = Math.max(-1, Math.min(1, inputData[i])) * 0x7FFF;
        }
        const base64Data = btoa(String.fromCharCode(...new Uint8Array(pcmData.buffer)));
        sessionRef.current?.sendRealtimeInput({
          audio: { data: base64Data, mimeType: 'audio/pcm;rate=16000' }
        });
      };

      source.connect(processorRef.current);
      processorRef.current.connect(audioContextRef.current.destination);
    } catch (err) {
      console.error("Mic Error:", err);
    }
  };

  const stopMic = () => {
    if (processorRef.current) processorRef.current.disconnect();
    if (audioContextRef.current) audioContextRef.current.close();
  };

  return (
    <div className={`p-4 rounded-2xl border transition-all duration-500 ${
      isActive 
        ? 'bg-amber-500/10 border-amber-500/30 shadow-lg shadow-amber-500/10' 
        : 'bg-white/5 border-white/10'
    }`}>
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
            isActive ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/20' : 'bg-white/10 text-gray-400'
          }`}>
            <Mic className={`w-5 h-5 ${isActive ? 'animate-pulse' : ''}`} />
          </div>
          <div>
            <div className="text-[10px] font-bold text-white uppercase tracking-widest">Live Intelligence Node</div>
            <div className="flex items-center gap-2 mt-1">
              <VisualWaveform active={isActive} />
              <span className={`text-[8px] font-mono uppercase tracking-widest ${isActive ? 'text-amber-400' : 'text-gray-600'}`}>
                {isConnecting ? 'Establishing Link...' : isActive ? 'Node Synchronized' : 'Node Standby'}
              </span>
            </div>
          </div>
        </div>
        <button 
          onClick={isActive ? stopSession : startSession}
          disabled={isConnecting}
          className={`px-4 py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all ${
            isActive 
              ? 'bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30' 
              : 'bg-amber-500 text-black hover:bg-amber-400 shadow-lg shadow-amber-500/20'
          }`}
        >
          {isActive ? 'Disconnect' : 'Initialize Link'}
        </button>
      </div>

      {deafMode && transcription && (
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 p-4 bg-black/40 rounded-xl border border-white/5 backdrop-blur-md"
        >
          <div className="flex items-center gap-2 mb-2">
            <div className={`w-1.5 h-1.5 rounded-full ${transcription.role === 'user' ? 'bg-blue-500' : 'bg-amber-500'}`} />
            <span className="text-[8px] font-bold uppercase tracking-widest text-gray-500">
              {transcription.role === 'user' ? 'User Input' : 'AI Output'} Transcription
            </span>
          </div>
          <div className="text-sm font-mono text-white leading-relaxed">
            {transcription.text}
          </div>
        </motion.div>
      )}
    </div>
  );
};

const VideoPlayer = ({ src }: { src: string }) => {
  return (
    <div className="mt-4 rounded-2xl overflow-hidden border border-white/10 shadow-2xl bg-black">
      <video 
        src={`${src}&x-goog-api-key=${process.env.GEMINI_API_KEY}`} 
        controls 
        className="w-full aspect-video"
      />
    </div>
  );
};

const ChatInterface = ({ user, deafMode }: { user: UserProfile | null, deafMode: boolean }) => {
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', role: 'assistant', content: "Greetings. I am Mfunzi. Your Smart Support Ecosystem is active. How can I help you with trade, finance, or logistics today?", timestamp: Date.now() }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [generatingVideo, setGeneratingVideo] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleTranscription = (text: string, role: 'user' | 'assistant') => {
    // Optionally add transcribed messages to the chat history
  };

  const handleSend = async () => {
    if (!input.trim() || isTyping) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    try {
      const response = await mfunziIntelligence(input, user);
      
      if (response?.includes('VIDEO_GEN_START:')) {
        const topic = response.split('VIDEO_GEN_START:')[1].trim();
        setGeneratingVideo(true);
        const assistantMsg: Message = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: `Initializing video synthesis for topic: **${topic}**. This process requires significant computational resources. Please standby...`,
          timestamp: Date.now()
        };
        setMessages(prev => [...prev, assistantMsg]);
        
        const videoUri = await generateVideo(topic);
        setGeneratingVideo(false);
        
        if (videoUri) {
          const finalMsg: Message = {
            id: (Date.now() + 2).toString(),
            role: 'assistant',
            content: `Video synthesis complete. Visualization for **${topic}** is ready for review.`,
            timestamp: Date.now(),
            metadata: { videoUri }
          } as any;
          setMessages(prev => [...prev, finalMsg]);
        } else {
          const errorMsg: Message = {
            id: (Date.now() + 2).toString(),
            role: 'assistant',
            content: "Video synthesis failed. Intelligence node connection timeout.",
            timestamp: Date.now()
          };
          setMessages(prev => [...prev, errorMsg]);
        }
      } else if (response?.includes('financial_intent')) {
        const assistantMsg: Message = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: "I've detected a financial service inquiry. You can explore our multi-vendor lending and insurance options in the **Financial Services** tab. Would you like me to guide you through the application process for a loan or insurance product?",
          timestamp: Date.now()
        };
        setMessages(prev => [...prev, assistantMsg]);
      } else {
        const assistantMsg: Message = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: response || "Synthesis failed. System logs required.",
          timestamp: Date.now()
        };
        setMessages(prev => [...prev, assistantMsg]);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-160px)] max-w-5xl mx-auto w-full glass-panel overflow-hidden">
      <div className="p-6 border-b border-white/5 bg-white/[0.02] flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-amber-500/10 rounded-xl flex items-center justify-center border border-amber-500/20">
            <Bot className="w-6 h-6 text-amber-500" />
          </div>
          <div>
            <div className="text-sm font-bold text-white tracking-tight">MFUNZI INTELLIGENCE</div>
            <div className="text-[8px] text-amber-500/50 uppercase tracking-widest font-mono">System Active</div>
          </div>
        </div>
        <div className="flex items-center gap-4">
          {generatingVideo && (
            <div className="flex items-center gap-2 px-3 py-1 bg-purple-500/10 rounded-full border border-purple-500/20">
              <div className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-spin" />
              <span className="text-[8px] font-bold text-purple-400 uppercase tracking-widest">Video Synthesis In Progress</span>
            </div>
          )}
          {deafMode && (
            <div className="flex items-center gap-2 px-3 py-1 bg-blue-500/10 rounded-full border border-blue-500/20">
              <div className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
              <span className="text-[8px] font-bold text-blue-400 uppercase tracking-widest">Visual Synthesis Active</span>
            </div>
          )}
          <div className="flex items-center gap-2 px-3 py-1 bg-amber-500/10 rounded-full border border-amber-500/20">
            <div className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
            <span className="text-[8px] font-bold text-amber-400 uppercase tracking-widest">Encrypted Connection</span>
          </div>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        <div 
          ref={scrollRef}
          className={`flex-1 overflow-y-auto p-8 space-y-8 scrollbar-hide ${deafMode ? 'lg:pr-4' : ''}`}
        >
          <AnimatePresence initial={false}>
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`max-w-[80%] relative group ${msg.role === 'user' ? 'order-2' : ''}`}>
                  <div className={`p-6 rounded-3xl ${
                    msg.role === 'user' 
                      ? 'bg-amber-600 text-white shadow-xl shadow-amber-600/10' 
                      : 'bg-white/[0.03] border border-white/10 text-gray-200 backdrop-blur-md'
                  }`}>
                    <div className={`flex items-center gap-2 mb-3 opacity-40 text-[9px] uppercase tracking-[0.2em] font-mono ${msg.role === 'user' ? 'justify-end' : ''}`}>
                      {msg.role === 'user' ? <UserIcon className="w-3 h-3" /> : <Bot className="w-3 h-3" />}
                      {msg.role} • {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                    <div className="prose prose-invert prose-sm max-w-none leading-relaxed">
                      <ReactMarkdown>{msg.content}</ReactMarkdown>
                    </div>
                    {(msg as any).metadata?.videoUri && (
                      <VideoPlayer src={(msg as any).metadata.videoUri} />
                    )}
                  </div>
                  {msg.role === 'assistant' && (
                    <div className="absolute -left-2 top-1/2 -translate-y-1/2 w-1 h-12 bg-amber-500/30 rounded-full blur-sm" />
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          {isTyping && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex justify-start"
            >
              <div className="bg-white/[0.03] border border-white/10 p-5 rounded-3xl text-gray-400 flex items-center gap-3 backdrop-blur-md">
                <div className="flex gap-1">
                  <div className="w-1 h-1 bg-amber-500 rounded-full animate-bounce [animation-delay:-0.3s]" />
                  <div className="w-1 h-1 bg-amber-500 rounded-full animate-bounce [animation-delay:-0.15s]" />
                  <div className="w-1 h-1 bg-amber-500 rounded-full animate-bounce" />
                </div>
                <span className="text-[10px] uppercase tracking-[0.2em] font-mono text-amber-500/50">Synthesizing...</span>
              </div>
            </motion.div>
          )}
        </div>

        {deafMode && (
          <div className="hidden lg:flex flex-col w-80 border-l border-white/5 bg-white/[0.01] p-6 space-y-6 overflow-y-auto">
            <div className="space-y-2">
              <div className="text-[10px] text-gray-500 uppercase tracking-widest font-mono">Accessibility Node</div>
              <LiveIntelligenceNode deafMode={deafMode} onTranscription={handleTranscription} />
            </div>

            <div className="glass-card p-4 space-y-4">
              <div className="text-[10px] text-gray-500 uppercase tracking-widest font-mono">Sign Language Synthesis</div>
              <div className="aspect-video bg-black/40 rounded-xl border border-white/5 flex items-center justify-center relative overflow-hidden group">
                <div className="absolute inset-0 bg-amber-500/5 animate-pulse" />
                <motion.div
                  animate={{
                    scale: [1, 1.05, 1],
                    rotate: [0, 2, -2, 0]
                  }}
                  transition={{ duration: 4, repeat: Infinity }}
                  className="relative z-10"
                >
                  <Bot className="w-12 h-12 text-amber-500/40" />
                </motion.div>
                <div className="absolute bottom-2 left-2 right-2 text-[8px] text-center text-amber-500/30 uppercase tracking-widest font-mono">
                  Visual Interpreter Active
                </div>
              </div>
              <p className="text-[9px] text-gray-500 leading-relaxed italic">
                The AI is generating visual cues and real-time transcription for all intelligence streams.
              </p>
            </div>

            <div className="glass-card p-4">
              <div className="text-[10px] text-gray-500 uppercase tracking-widest font-mono mb-3">Visual Alerts</div>
              <div className="space-y-2">
                {[
                  { label: 'System Event', color: 'bg-blue-500' },
                  { label: 'Security Alert', color: 'bg-red-500' },
                  { label: 'Transaction', color: 'bg-amber-500' }
                ].map(alert => (
                  <div key={alert.label} className="flex items-center justify-between p-2 rounded-lg bg-white/5 border border-white/5">
                    <span className="text-[9px] text-gray-400 uppercase tracking-tighter">{alert.label}</span>
                    <div className={`w-2 h-2 rounded-full ${alert.color} animate-pulse`} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="p-8 bg-white/[0.02] border-t border-white/5">
        <div className="relative group">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Query Mfunzi..."
            className="w-full bg-white/5 border border-white/10 rounded-2xl py-5 pl-8 pr-16 text-white placeholder-gray-600 focus:outline-none focus:border-amber-500/50 transition-all font-medium shadow-inner"
          />
          <button 
            onClick={handleSend}
            disabled={isTyping || !input.trim()}
            className="absolute right-4 top-1/2 -translate-y-1/2 p-3 bg-amber-600 hover:bg-amber-500 disabled:opacity-50 disabled:hover:bg-amber-600 text-white rounded-xl transition-all shadow-lg shadow-amber-600/20"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
        <div className="mt-4 flex justify-center gap-8 opacity-20">
          {['REGIONAL_INSIGHTS', 'LINK_ANALYSIS', 'TRADE_ENGINE'].map(tag => (
            <span key={tag} className="text-[8px] font-bold uppercase tracking-[0.3em] font-mono">{tag}</span>
          ))}
        </div>
      </div>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [deafMode, setDeafMode] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeView, setActiveView] = useState<View>('chat');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        await fetchProfile(firebaseUser.uid);
      } else {
        setProfile(null);
      }
      setLoading(false);
    });

    // Test connection
    const testConnection = async () => {
      try {
        await getDocFromServer(doc(db, 'test', 'connection'));
      } catch (err: any) {
        if (err.message?.includes('the client is offline')) {
          setError("Firebase configuration error. Check connection.");
        }
      }
    };
    testConnection();

    return () => unsubscribe();
  }, []);

  const fetchProfile = async (uid: string) => {
    try {
      const docRef = doc(db, 'users', uid);
      const unsubscribe = onSnapshot(docRef, async (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data() as UserProfile;
          // Admin upgrade for specific user
          if ((data.email === 'mugisabyakutaaga@gmail.com' || data.whatsapp === '+256 764010723') && data.tier !== 4) {
            await updateDoc(docRef, { tier: 4, verificationStatus: 'verified' });
          }
          setProfile(data);
        } else {
          // Create initial profile
          const newProfile: UserProfile = {
            uid,
            email: auth.currentUser?.email || '',
            displayName: auth.currentUser?.displayName || 'User',
            photoURL: auth.currentUser?.photoURL || '',
            tier: 1,
            tokenBalance: 1000, // Initial tokens for demo
            verificationStatus: 'unverified',
            createdAt: new Date().toISOString()
          };
          await setDoc(docRef, newProfile);
        }
      });
      return () => unsubscribe();
    } catch (err) {
      console.error("Profile fetch error:", err);
    }
  };

  const handleLogin = async () => {
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (err) {
      console.error("Login error:", err);
    }
  };

  const renderView = () => {
    switch (activeView) {
      case 'chat': return <ChatInterface user={profile} deafMode={deafMode} />;
      case 'wallet': return <WalletView user={profile} />;
      case 'logistics': return <LogisticsView user={profile} />;
      case 'bookings': return <BookingsView user={profile} />;
      case 'siterep': return <SiterepView user={profile} />;
      case 'marketplace': return <MarketplaceView user={profile} />;
      case 'financial': return <FinancialServicesView user={profile} />;
      case 'admin': return <AdminPanelView user={profile} />;
      case 'logs': return <LogsView user={profile} />;
      default: return <ChatInterface user={profile} deafMode={deafMode} />;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Shield className="w-12 h-12 text-amber-500 animate-pulse" />
          <div className="text-gray-500 uppercase tracking-[0.3em] text-xs">Initializing...</div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center p-6 forensic-grid">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-panel p-12 max-w-md w-full text-center relative overflow-hidden"
        >
          <div className="absolute top-0 left-0 w-full h-1 bg-amber-500/50" />
          <div className="mb-12 inline-block p-4 bg-amber-500/10 rounded-2xl border border-amber-500/20">
            <Shield className="w-12 h-12 text-amber-500" />
          </div>
          <h1 className="text-4xl font-bold text-white mb-2 tracking-tighter">MFUNZI</h1>
          <p className="text-gray-500 uppercase tracking-[0.3em] text-[10px] mb-8 font-mono">Smart Services Ecosystem</p>
          
          <div className="space-y-4">
            <button 
              onClick={handleLogin}
              className="w-full bg-white text-black font-bold py-4 rounded-xl hover:bg-amber-50 transition-all flex items-center justify-center gap-3 shadow-xl shadow-white/5"
            >
              <Globe className="w-5 h-5" />
              Initialize Connection
            </button>
            <p className="text-[10px] text-gray-600 uppercase tracking-widest">Authorized EAC Personnel Only</p>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-gray-200 app-grid selection:bg-amber-500/30">
      <Sidebar user={profile} activeView={activeView} setView={setActiveView} deafMode={deafMode} setDeafMode={setDeafMode} />
      
      <main className="lg:ml-72 min-h-screen relative">
        {/* Top Navigation for Mobile */}
        <div className="lg:hidden flex justify-between items-center p-6 border-b border-white/5 bg-[#050505]/80 backdrop-blur-md sticky top-0 z-30">
          <h2 className="text-xl font-bold text-white flex items-center gap-2 tracking-tighter">
            <Shield className="w-6 h-6 text-amber-500" />
            MFUNZI
          </h2>
          <button onClick={() => setSidebarOpen(true)} className="p-2 hover:bg-white/5 rounded-xl border border-white/10">
            <Menu className="w-6 h-6 text-gray-400" />
          </button>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeView}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="p-6 lg:p-12"
          >
            {renderView()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm z-40 lg:hidden"
            />
            <motion.div 
              initial={{ x: -300 }} animate={{ x: 0 }} exit={{ x: -300 }}
              className="fixed left-0 top-0 h-full w-72 bg-[#050505] border-r border-white/10 z-50 p-8 lg:hidden"
            >
              <div className="flex justify-between items-center mb-12">
                <h2 className="text-xl font-bold text-white flex items-center gap-2 tracking-tighter">
                  <Shield className="w-6 h-6 text-amber-500" />
                  MFUNZI
                </h2>
                <button onClick={() => setSidebarOpen(false)} className="p-2 hover:bg-white/5 rounded-xl border border-white/10">
                  <X className="w-5 h-5 text-gray-400" />
                </button>
              </div>
              
              <nav className="space-y-2">
                {[
                  { id: 'chat', label: 'AI Assistant', icon: Bot },
                  { id: 'wallet', label: 'Wallet', icon: Wallet },
                  { id: 'siterep', label: 'Market Insights', icon: Globe },
                  { id: 'marketplace', label: 'Marketplace', icon: ShoppingBag },
                  { id: 'financial', label: 'Financial Services', icon: Landmark },
                  { id: 'logs', label: 'Activity Log', icon: Activity },
                ].map((item) => (
                  <button 
                    key={item.id}
                    onClick={() => { setActiveView(item.id as View); setSidebarOpen(false); }}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                      activeView === item.id 
                        ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' 
                        : 'text-gray-500 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <item.icon className="w-5 h-5" />
                    <span className="text-sm font-medium">{item.label}</span>
                  </button>
                ))}
              </nav>

              <div className="mt-8 pt-8 border-t border-white/5">
                <div className="text-[10px] text-gray-500 uppercase tracking-widest mb-4 font-mono px-4">Accessibility</div>
                <button 
                  onClick={() => setDeafMode(!deafMode)}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all border ${
                    deafMode 
                      ? 'bg-amber-500/10 border-amber-500/30 text-amber-400' 
                      : 'bg-white/5 border-white/10 text-gray-400 hover:text-gray-200'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <VolumeX className="w-4 h-4" />
                    <span className="text-xs font-bold uppercase tracking-tighter">Deaf Mode</span>
                  </div>
                  <div className={`w-8 h-4 rounded-full relative transition-colors ${deafMode ? 'bg-amber-500' : 'bg-gray-700'}`}>
                    <div className={`absolute top-1 w-2 h-2 bg-white rounded-full transition-all ${deafMode ? 'left-5' : 'left-1'}`} />
                  </div>
                </button>
              </div>

              <div className="absolute bottom-8 left-8 right-8 pt-8 border-t border-white/5">
                <button 
                  onClick={() => signOut(auth)}
                  className="w-full flex items-center gap-3 px-4 py-3 text-gray-500 hover:text-red-400 hover:bg-red-400/5 rounded-xl transition-all"
                >
                  <LogOut className="w-5 h-5" />
                  <span className="text-sm font-medium">Disconnect</span>
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
