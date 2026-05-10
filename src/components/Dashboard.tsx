import React, { useMemo, useState } from 'react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  BarChart, Bar, Cell, PieChart, Pie, Legend
} from 'recharts';
import { 
  TrendingUp, ShoppingBag, Search, 
  Filter, ArrowUpRight, DollarSign, Package,
  Zap, Database, Activity, Globe
} from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { motion, AnimatePresence } from 'motion/react';
import { RAW_SALES_DATA } from '../data';

const COLORS = ['#f4f4f5', '#10b981', '#71717a', '#a1a1aa', '#52525b', '#3f3f46'];

const StatCard = ({ title, value, icon: Icon, trend }: any) => (
  <motion.div 
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    className="bg-zinc-900/50 p-6 border border-zinc-800 rounded-lg flex flex-col justify-between hover:bg-zinc-900/70 transition-all duration-300 group"
  >
    <div className="flex items-center justify-between mb-4">
      <span className="text-[10px] uppercase tracking-[0.2em] text-zinc-500 font-bold">{title}</span>
      <div className="text-zinc-600 group-hover:text-zinc-400 transition-colors">
        <Icon size={16} />
      </div>
    </div>
    <div>
      <div className="text-3xl font-serif italic tracking-tight text-zinc-100">{value}</div>
      {trend && (
        <div className="flex items-center gap-1 mt-2 text-emerald-400 text-[10px] font-bold uppercase tracking-wider">
          <ArrowUpRight size={12} />
          <span>+{trend}% variant</span>
        </div>
      )}
    </div>
  </motion.div>
);

export default function Dashboard() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMethod, setSelectedMethod] = useState<string | 'All'>('All');

  const stats = useMemo(() => {
    const totalRevenue = RAW_SALES_DATA.reduce((sum, item) => sum + item.price, 0);
    const uniqueOrders = new Set(RAW_SALES_DATA.map(i => i.orderNumber)).size;
    const avgOrderValue = totalRevenue / RAW_SALES_DATA.length;
    const uniqueProducts = new Set(RAW_SALES_DATA.map(i => i.product)).size;
    
    return {
      revenue: `$${totalRevenue.toLocaleString()}`,
      orders: uniqueOrders.toLocaleString(),
      avg: `$${avgOrderValue.toFixed(2)}`,
      products: uniqueProducts
    };
  }, []);

  const revenueData = useMemo(() => {
    const dailyMap = new Map();
    RAW_SALES_DATA.forEach(item => {
      const date = item.date;
      dailyMap.set(date, (dailyMap.get(date) || 0) + item.price);
    });
    return Array.from(dailyMap.entries())
      .map(([date, revenue]) => ({ date, revenue }))
      .sort((a, b) => a.date.localeCompare(b.date));
  }, []);

  const productData = useMemo(() => {
    const pMap = new Map();
    RAW_SALES_DATA.forEach(item => {
      pMap.set(item.product, (pMap.get(item.product) || 0) + 1);
    });
    return Array.from(pMap.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);
  }, []);

  const paymentData = useMemo(() => {
    const payMap = new Map();
    RAW_SALES_DATA.forEach(item => {
      payMap.set(item.paymentMethod, (payMap.get(item.paymentMethod) || 0) + 1);
    });
    return Array.from(payMap.entries()).map(([name, value]) => ({ name, value }));
  }, []);

  const filteredSales = useMemo(() => {
    return RAW_SALES_DATA.filter(sale => {
      const matchesSearch = sale.product.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            sale.orderNumber.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesMethod = selectedMethod === 'All' || sale.paymentMethod === selectedMethod;
      return matchesSearch && matchesMethod;
    });
  }, [searchTerm, selectedMethod]);

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  return (
    <div className="min-h-screen bg-dark-bg text-zinc-100 flex flex-col font-sans overflow-hidden">
      {/* Navigation */}
      <nav className="h-16 border-b border-zinc-800 flex items-center justify-between px-8 bg-dark-card flex-shrink-0">
        <div className="flex items-center gap-4">
          <div className="w-8 h-8 bg-zinc-100 rounded flex items-center justify-center">
            <div className="w-4 h-4 border-2 border-black rotate-45"></div>
          </div>
          <span className="text-xl font-serif italic tracking-wide">Nexus Intelligence</span>
        </div>
        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-zinc-500 uppercase tracking-[0.15em] text-[10px]">
          <span className="text-zinc-100 border-b border-zinc-100 py-5">Global Overview</span>
          <span className="hover:text-zinc-300 transition-colors cursor-pointer">Revenue Matrix</span>
          <span className="hover:text-zinc-300 transition-colors cursor-pointer">Yield Analysis</span>
          <div className="ml-4 flex items-center gap-2 bg-zinc-900 border border-zinc-800 px-3 py-1.5 rounded-sm">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
            <span className="text-[10px] text-zinc-400 font-bold uppercase">System Live</span>
          </div>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 overflow-auto custom-scrollbar p-6 space-y-6">
        {/* KPI Row */}
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
        >
          <StatCard title="Total Volume" value={stats.revenue} icon={DollarSign} trend="12.4" />
          <StatCard title="Transaction Density" value={stats.orders} icon={Activity} trend="2.1" />
          <StatCard title="Neural Mean" value={stats.avg} icon={Zap} />
          <StatCard title="Active Nodes" value={stats.products} icon={Database} />
        </motion.div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Revenue Area Chart */}
          <motion.div 
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-8 bg-dark-card border border-zinc-800 rounded-lg p-6 flex flex-col min-h-[450px]"
          >
            <div className="flex justify-between items-start mb-10">
              <div>
                <h2 className="text-xl font-serif italic text-zinc-100">Historical Variance Matrix</h2>
                <p className="text-[10px] text-zinc-500 uppercase tracking-widest mt-1">Core distribution over 90-day cycles</p>
              </div>
              <div className="flex gap-1">
                <button className="px-3 py-1 bg-zinc-100 text-black text-[10px] font-bold uppercase tracking-wider">Line</button>
                <button className="px-3 py-1 bg-zinc-800 text-zinc-500 text-[10px] font-bold uppercase tracking-wider hover:bg-zinc-700 transition-colors">Area</button>
              </div>
            </div>
            
            <div className="flex-1 chart-container">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenueData}>
                  <defs>
                    <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f4f4f5" stopOpacity={0.05}/>
                      <stop offset="95%" stopColor="#f4f4f5" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#18181b" />
                  <XAxis 
                    dataKey="date" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 9, fill: '#52525b', fontWeight: 600 }}
                    tickFormatter={(val) => format(parseISO(val), 'MMM d').toUpperCase()}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 9, fill: '#52525b', fontWeight: 600 }}
                    tickFormatter={(val) => `$${val}`}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#0F0F0F', 
                      borderRadius: '0px', 
                      border: '1px solid #27272a',
                      fontSize: '10px',
                      fontFamily: 'JetBrains Mono'
                    }}
                    itemStyle={{ color: '#f4f4f5' }}
                    cursor={{ stroke: '#27272a' }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="revenue" 
                    stroke="#f4f4f5" 
                    strokeWidth={1.5}
                    fillOpacity={1} 
                    fill="url(#colorRev)" 
                    animationDuration={2000}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* Secondary Feeds */}
          <div className="lg:col-span-4 flex flex-col gap-4">
            {/* Market Mix */}
            <motion.div 
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex-1 bg-dark-card border border-zinc-800 rounded-lg p-6 overflow-hidden"
            >
              <h2 className="text-[10px] uppercase tracking-[0.2em] text-zinc-500 font-bold mb-6">Market Vectors</h2>
              <div className="space-y-4">
                {paymentData.map((item, idx) => (
                  <div key={item.name} className="flex justify-between items-center border-b border-zinc-800 pb-3 group cursor-default">
                    <span className="text-sm italic font-serif text-zinc-400 group-hover:text-zinc-100 transition-colors">{item.name} Stream</span>
                    <div className="flex items-center gap-3">
                       <span className="text-[10px] font-mono text-zinc-500">{item.value} units</span>
                       <span className={`text-[10px] font-mono ${idx % 2 === 0 ? 'text-emerald-400 underline underline-offset-4' : 'text-zinc-500'}`}>
                         {idx % 2 === 0 ? '+' : ''}{(Math.random() * 5).toFixed(2)}%
                       </span>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="mt-8 h-32 opacity-30">
                 <ResponsiveContainer width="100%" height="100%">
                   <PieChart>
                     <Pie data={paymentData} innerRadius={35} outerRadius={45} dataKey="value">
                       {paymentData.map((e, index) => (
                         <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                       ))}
                     </Pie>
                   </PieChart>
                 </ResponsiveContainer>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
           {/* Top Categories */}
           <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="lg:col-span-4 bg-zinc-900 border border-zinc-800 rounded-lg p-6"
          >
             <h3 className="text-[10px] font-bold text-zinc-400 mb-6 uppercase tracking-[0.2em]">Inventory Distribution</h3>
             <div className="space-y-5">
               {productData.slice(0, 5).map((item, idx) => (
                 <div key={item.name}>
                    <div className="flex justify-between items-end mb-1.5">
                      <span className="text-[10px] text-zinc-500 uppercase tracking-tighter font-semibold">{item.name}</span>
                      <span className="text-[10px] text-zinc-300 font-mono tracking-tighter">{item.count} NODES</span>
                    </div>
                    <div className="w-full h-1 bg-zinc-800 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${(item.count / 20) * 100}%` }}
                        transition={{ duration: 1, delay: idx * 0.1 }}
                        className={`h-full ${idx === 0 ? 'bg-zinc-100' : 'bg-zinc-600'}`}
                      ></motion.div>
                    </div>
                 </div>
               ))}
             </div>
          </motion.div>

          {/* Table Container */}
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="lg:col-span-8 bg-dark-card border border-zinc-800 rounded-lg flex flex-col min-h-[400px]"
          >
            <div className="p-6 border-b border-zinc-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h3 className="text-sm uppercase tracking-widest text-zinc-300 font-bold">Audit Intelligence Feed</h3>
                <p className="text-[10px] text-zinc-500 font-mono mt-1">REALTIME_SYNC: ACTIVE | TRACE_ID: {Math.random().toString(16).slice(2, 10).toUpperCase()}</p>
              </div>
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-600" size={14} />
                  <input 
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="SCAN_OBJECT..."
                    className="bg-[#0A0A0A] border border-zinc-800 rounded-sm pl-9 pr-4 py-1.5 text-[10px] font-mono text-zinc-300 focus:outline-none focus:border-zinc-600 transition-colors w-full md:w-32"
                  />
                </div>
                <select 
                  value={selectedMethod}
                  onChange={(e) => setSelectedMethod(e.target.value)}
                  className="bg-[#0A0A0A] border border-zinc-800 rounded-sm px-3 py-1.5 text-[10px] font-mono text-zinc-300 outline-none cursor-pointer hover:border-zinc-600 transition-colors"
                >
                  <option value="All">ALL_MODES</option>
                  <option value="Credit Card">CC_STREAMS</option>
                  <option value="Debit Card">DB_STREAMS</option>
                  <option value="eWallet">EW_STREAMS</option>
                  <option value="Cash">FIAT_STREAMS</option>
                </select>
              </div>
            </div>
            <div className="flex-1 overflow-auto custom-scrollbar max-h-[400px]">
              <table className="w-full text-[11px] font-mono">
                <thead className="bg-[#0A0A0A] text-zinc-600 sticky top-0 z-10 border-b border-zinc-800">
                  <tr>
                    <th className="px-6 py-3 font-bold uppercase tracking-tighter">Identity</th>
                    <th className="px-6 py-3 font-bold uppercase tracking-tighter">Object_Description</th>
                    <th className="px-6 py-3 font-bold uppercase tracking-tighter text-right">Value_P</th>
                    <th className="px-6 py-3 font-bold uppercase tracking-tighter">Epoch_T</th>
                    <th className="px-6 py-3 font-bold uppercase tracking-tighter text-right">Mode_S</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/30">
                  <AnimatePresence>
                    {filteredSales.map((sale, idx) => (
                      <motion.tr 
                        key={`${sale.orderNumber}-${idx}`}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="hover:bg-zinc-900/40 transition-colors group"
                      >
                        <td className="px-6 py-3 text-zinc-300 font-bold group-hover:text-zinc-100 transition-colors">[{sale.orderNumber}]</td>
                        <td className="px-6 py-3 italic font-serif text-zinc-500 group-hover:text-zinc-300">{sale.product}</td>
                        <td className="px-6 py-3 text-right text-zinc-400 font-bold">${sale.price.toFixed(2)}</td>
                        <td className="px-6 py-3 text-zinc-600 uppercase">{format(parseISO(sale.date), 'dd_MMM_yy')}</td>
                        <td className="px-6 py-3 text-right">
                          <span className={`text-[10px] font-bold ${
                            sale.paymentMethod === 'Credit Card' ? 'text-zinc-100 underline decoration-zinc-800' :
                            sale.paymentMethod === 'eWallet' ? 'text-emerald-400' :
                            'text-zinc-500'
                          }`}>
                            {sale.paymentMethod.replace(' ', '_').toUpperCase()}
                          </span>
                        </td>
                      </motion.tr>
                    ))}
                  </AnimatePresence>
                </tbody>
              </table>
              {filteredSales.length === 0 && (
                <div className="py-20 text-center">
                  <p className="text-[10px] text-zinc-600 font-mono tracking-widest uppercase animate-pulse">Data_Stream_Empty</p>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </main>

      {/* Footer */}
      <footer className="h-10 px-8 bg-black border-t border-zinc-800 flex items-center justify-between text-[10px] uppercase tracking-[0.2em] text-zinc-600 flex-shrink-0">
        <div className="flex gap-6 items-center">
          <span>Last Refresh: {new Date().toLocaleTimeString()} UTC</span>
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
          <span>Secure Environment</span>
        </div>
        <div className="flex gap-8 items-center">
           <span>Session_ID: NEX-{Math.random().toString(36).slice(2, 6).toUpperCase()}</span>
           <div className="flex items-center gap-2">
             <Globe size={12} />
             <span>Global Node: Cluster_09</span>
           </div>
        </div>
      </footer>
    </div>
  );
}
