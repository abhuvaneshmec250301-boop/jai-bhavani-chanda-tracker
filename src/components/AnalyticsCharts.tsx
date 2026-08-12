import React from 'react';
import { useApp } from '../context/AppContext';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area
} from 'recharts';
import { formatINR } from '../utils/exportHelpers';

export const AnalyticsCharts: React.FC = () => {
  const { donors, expenses } = useApp();

  // 1. Process Daily Collection
  const dailyMap: { [date: string]: number } = {};
  donors.forEach((d) => {
    if (d.amountPaid > 0) {
      dailyMap[d.date] = (dailyMap[d.date] || 0) + d.amountPaid;
    }
  });
  
  const dailyData = Object.keys(dailyMap)
    .sort()
    .map((date) => ({
      date: new Date(date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }),
      amount: dailyMap[date],
    }));

  // 2. Process Expenses by Category
  const expenseCategories = [
    'Idol',
    'Decoration',
    'Lighting',
    'DJ',
    'Crane',
    'Prasadam',
    'Food',
    'Printing',
    'Miscellaneous'
  ];
  
  const expenseMap: { [cat: string]: number } = {};
  expenseCategories.forEach(cat => expenseMap[cat] = 0);
  expenses.forEach((e) => {
    expenseMap[e.category] = (expenseMap[e.category] || 0) + e.amount;
  });

  const expenseData = Object.keys(expenseMap)
    .map((cat) => ({
      category: cat,
      amount: expenseMap[cat],
    }))
    .filter(item => item.amount > 0);

  // 3. Process Payment Modes
  const paymentModeMap: { [mode: string]: number } = {
    'Cash': 0,
    'UPI': 0,
    'Bank Transfer': 0,
    'Cheque': 0
  };
  
  donors.forEach((d) => {
    if (d.amountPaid > 0) {
      paymentModeMap[d.paymentMode] = (paymentModeMap[d.paymentMode] || 0) + d.amountPaid;
    }
  });

  const paymentModeData = Object.keys(paymentModeMap).map((mode) => ({
    name: mode,
    value: paymentModeMap[mode],
  })).filter(item => item.value > 0);

  // 4. Process Status Breakdown
  const statusMap = {
    Paid: 0,
    Partial: 0,
    Pending: 0,
  };
  donors.forEach((d) => {
    statusMap[d.status]++;
  });

  const statusData = Object.keys(statusMap).map((status) => ({
    name: status,
    count: statusMap[status as keyof typeof statusMap],
  }));

  // Chart Theme Colors
  const COLORS = {
    primary: '#F97316', // Orange-500 (Saffron)
    secondary: '#F59E0B', // Amber-500
    success: '#10B981', // Emerald-500
    danger: '#EF4444', // Red-500
    info: '#3B82F6', // Blue-500
    purple: '#8B5CF6', // Purple-500
  };

  const PIE_COLORS = [COLORS.success, COLORS.primary, COLORS.info, COLORS.secondary];
  const STATUS_COLORS = [COLORS.success, COLORS.secondary, COLORS.danger];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* 1. Daily Collection Trend */}
      <div className="glass-card p-6 rounded-3xl">
        <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider mb-4 font-display">
          Daily Cash Collections
        </h3>
        <div className="h-72 w-full">
          {dailyData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dailyData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorAmt" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={COLORS.primary} stopOpacity={0.4}/>
                    <stop offset="95%" stopColor={COLORS.primary} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" tick={{ fill: '#94a3b8', fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis tickFormatter={(val) => `₹${val}`} tick={{ fill: '#94a3b8', fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip formatter={(value) => [formatINR(value as number), 'Amount Collected']} contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '12px', color: '#f8fafc' }} />
                <Area type="monotone" dataKey="amount" stroke={COLORS.primary} strokeWidth={3} fillOpacity={1} fill="url(#colorAmt)" />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-full text-xs text-slate-500">
              No collection entries found to display.
            </div>
          )}
        </div>
      </div>

      {/* 2. Expenses by Category */}
      <div className="glass-card p-6 rounded-3xl">
        <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider mb-4 font-display">
          Expenses by Category
        </h3>
        <div className="h-72 w-full">
          {expenseData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={expenseData} layout="vertical" margin={{ top: 5, right: 15, left: 15, bottom: 5 }}>
                <XAxis type="number" tickFormatter={(val) => `₹${val}`} tick={{ fill: '#94a3b8', fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis dataKey="category" type="category" tick={{ fill: '#94a3b8', fontSize: 10 }} width={80} axisLine={false} tickLine={false} />
                <Tooltip formatter={(value) => [formatINR(value as number), 'Expense']} contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '12px', color: '#f8fafc' }} />
                <Bar dataKey="amount" fill={COLORS.danger} radius={[0, 8, 8, 0]}>
                  {expenseData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index % 2 === 0 ? COLORS.danger : COLORS.primary} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-full text-xs text-slate-500">
              No expense entries found to display.
            </div>
          )}
        </div>
      </div>

      {/* 3. Payment Mode Split */}
      <div className="glass-card p-6 rounded-3xl">
        <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider mb-4 font-display">
          Payment Modes Share
        </h3>
        <div className="h-72 w-full flex flex-col sm:flex-row items-center justify-around">
          {paymentModeData.length > 0 ? (
            <>
              <div className="h-56 w-56">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={paymentModeData}
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={80}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {paymentModeData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => formatINR(value as number)} contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '12px', color: '#f8fafc' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-2 mt-4 sm:mt-0">
                {paymentModeData.map((entry, index) => (
                  <div key={index} className="flex items-center space-x-2 text-xs">
                    <span
                      className="h-3.5 w-3.5 rounded-full inline-block"
                      style={{ backgroundColor: PIE_COLORS[index % PIE_COLORS.length] }}
                    />
                    <span className="font-semibold text-slate-300">{entry.name}:</span>
                    <span className="text-slate-400">{formatINR(entry.value)}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="flex items-center justify-center h-full text-xs text-slate-500 w-full">
              No collection entries found to display.
            </div>
          )}
        </div>
      </div>

      {/* 4. Payment Status Breakdown */}
      <div className="glass-card p-6 rounded-3xl">
        <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider mb-4 font-display">
          House Payment Progress Status
        </h3>
        <div className="h-72 w-full flex flex-col sm:flex-row items-center justify-around">
          {donors.length > 0 ? (
            <>
              <div className="h-56 w-56">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusData}
                      cx="50%"
                      cy="50%"
                      innerRadius={0}
                      outerRadius={80}
                      paddingAngle={2}
                      dataKey="count"
                    >
                      {statusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={STATUS_COLORS[index % STATUS_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => [`${value} Houses`, 'Count']} contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '12px', color: '#f8fafc' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-2 mt-4 sm:mt-0">
                {statusData.map((entry, index) => (
                  <div key={index} className="flex items-center space-x-2 text-xs">
                    <span
                      className="h-3.5 w-3.5 rounded-full inline-block"
                      style={{ backgroundColor: STATUS_COLORS[index % STATUS_COLORS.length] }}
                    />
                    <span className="font-semibold text-slate-300">{entry.name}:</span>
                    <span className="text-slate-400">{entry.count} houses</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="flex items-center justify-center h-full text-xs text-slate-500 w-full">
              No houses listed in the database yet.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
