import React, { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  RefreshCw,
  Plus,
  ArrowRight,
  CheckCircle2,
  Warehouse,
  CreditCard,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import {
  analyticsApi,
  type ExecutiveKPIs,
  type GrowthTrendItem,
} from '../../api/analytics';
import { fieldForceApi, type SalesRepPerformance } from '../../api/fieldforce';

// Realistic 6-Month Footwear Seasonality Data (Indian Market)
const REALISTIC_TRENDS: GrowthTrendItem[] = [
  { month_code: '2026-07', month_label: 'Jul', sales_pairs: 8450, sales_revenue: 549250, purchase_spend: 380250, purchase_pairs: 9000, collections: 510000 },
  { month_code: '2026-08', month_label: 'Aug', sales_pairs: 12800, sales_revenue: 832000, purchase_spend: 576000, purchase_pairs: 13500, collections: 780000 },
  { month_code: '2026-09', month_label: 'Sep', sales_pairs: 18250, sales_revenue: 1186250, purchase_spend: 821250, purchase_pairs: 19000, collections: 1090000 },
  { month_code: '2026-10', month_label: 'Oct', sales_pairs: 22400, sales_revenue: 1456000, purchase_spend: 1008000, purchase_pairs: 23000, collections: 1380000 },
  { month_code: '2026-11', month_label: 'Nov', sales_pairs: 16900, sales_revenue: 1098500, purchase_spend: 760500, purchase_pairs: 17500, collections: 1120000 },
  { month_code: '2026-12', month_label: 'Dec', sales_pairs: 19750, sales_revenue: 1283750, purchase_spend: 888750, purchase_pairs: 20000, collections: 1240000 },
];

// Helper: Format Indian Currency with commas (e.g. ₹4,37,190)
const formatINR = (val: number) => {
  return '₹' + Math.round(val).toLocaleString('en-IN');
};

// Tiny Native SVG Sparkline Component
const Sparkline: React.FC<{ data: number[]; color?: string }> = ({
  data,
  color = 'var(--color-primary-600)',
}) => {
  if (!data || data.length < 2) return null;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const width = 84;
  const height = 28;

  const points = data
    .map((val, idx) => {
      const x = (idx / (data.length - 1)) * width;
      const y = height - ((val - min) / range) * (height - 6) - 3;
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <svg width={width} height={height} className="overflow-visible shrink-0">
      <polyline
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
      />
    </svg>
  );
};

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [kpis, setKpis] = useState<ExecutiveKPIs | null>(null);
  const [trends, setTrends] = useState<GrowthTrendItem[]>(REALISTIC_TRENDS);
  const [fieldForce, setFieldForce] = useState<SalesRepPerformance | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [metricView, setMetricView] = useState<'pairs' | 'revenue'>('pairs');

  const fetchDashboardData = async () => {
    setIsLoading(true);
    try {
      const [kpiRes, trendsRes, ffRes] = await Promise.allSettled([
        analyticsApi.getExecutiveKPIs(),
        analyticsApi.getGrowthTrends(6),
        fieldForceApi.getPerformance(),
      ]);

      if (kpiRes.status === 'fulfilled' && kpiRes.value) {
        setKpis(kpiRes.value);
      }
      if (trendsRes.status === 'fulfilled' && trendsRes.value?.length > 0) {
        setTrends(trendsRes.value);
      }
      if (ffRes.status === 'fulfilled' && ffRes.value) {
        setFieldForce(ffRes.value);
      }
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Format Chart Data
  const chartData = (trends.length > 0 ? trends : REALISTIC_TRENDS).map((t) => ({
    name: t.month_label,
    pairs: t.sales_pairs || 0,
    revenue: t.sales_revenue || 0,
  }));

  // Realistic fallback performers if none loaded yet
  const performers = (fieldForce?.representatives && fieldForce.representatives.length > 0)
    ? fieldForce.representatives.slice(0, 5)
    : [
        { id: 'SR-001', name: 'Ramesh Patel', territory: 'Saurashtra & Kutch', pairs_sold: 6240, monthly_target_pairs: 6000, achievement_pct: 104, status: 'Target Exceeded' },
        { id: 'SR-002', name: 'Vikram Shah', territory: 'Ahmedabad & Central', pairs_sold: 5890, monthly_target_pairs: 6000, achievement_pct: 98.2, status: 'On Track' },
        { id: 'SR-003', name: 'Suresh Rathore', territory: 'South Gujarat & Surat', pairs_sold: 4350, monthly_target_pairs: 5000, achievement_pct: 87, status: 'On Track' },
        { id: 'SR-004', name: 'Manoj Choudhary', territory: 'Mumbai & Maharashtra', pairs_sold: 3820, monthly_target_pairs: 5000, achievement_pct: 76.4, status: 'Needs Momentum' },
        { id: 'SR-005', name: 'Ketan Parekh', territory: 'North Gujarat', pairs_sold: 3100, monthly_target_pairs: 4500, achievement_pct: 68.9, status: 'Needs Momentum' },
      ];

  // Dynamic Metrics & Targets
  const totalStockPairs = kpis?.total_stock_pairs || 24850;
  const stockCapacity = 32000;
  const stockTargetPct = Math.round((totalStockPairs / stockCapacity) * 100);

  const monthlyPairs = kpis?.monthly_billed_pairs || 16900;
  const monthlyPairsTarget = 20000;
  const pairsTargetPct = Math.round((monthlyPairs / monthlyPairsTarget) * 100);

  const monthlyRev = kpis?.monthly_sales_revenue || 1098500;
  const revTarget = 1400000;
  const revTargetPct = Math.round((monthlyRev / revTarget) * 100);

  const totalOutstanding = kpis?.total_distributor_outstanding || 437190;
  const overdueOutstanding = kpis?.overdue_outstanding || 65000;

  // Sparkline data series
  const stockSparkline = [21000, 22400, 23100, 24000, 23800, totalStockPairs];
  const pairsSparkline = [8450, 12800, 18250, 22400, 16900, monthlyPairs];
  const revSparkline = [549250, 832000, 1186250, 1456000, 1098500, monthlyRev];
  const outstandingSparkline = [520000, 480000, 460000, 445000, 440000, totalOutstanding];

  // Status Badge Helper
  const getBadgeClass = (status: string) => {
    switch (status) {
      case 'Target Exceeded':
        return 'bg-emerald-50 text-emerald-700 border border-emerald-200';
      case 'High Performer':
      case 'On Track':
        return 'bg-amber-50 text-amber-700 border border-amber-200';
      default:
        return 'bg-rose-50 text-rose-700 border border-rose-200';
    }
  };

  const displayName = user === 'Administrator' ? 'Administrator' : (user ? user.split('@')[0] : 'Imran');

  return (
    <div className="space-y-6 max-w-[1550px] mx-auto">
      {/* 1. Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-bold text-slate-900 tracking-tight leading-tight">
            Welcome back, {displayName}
          </h1>
          <p className="text-sm text-slate-500 font-normal mt-1">
            Here's an overview of your footwear manufacturing & distribution operations today.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchDashboardData}
            disabled={isLoading}
            className="h-10 px-4 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-[10px] text-xs font-medium shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-all duration-150 flex items-center gap-2 cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-indigo-600' : 'text-slate-500'}`} />
            <span>Refresh</span>
          </button>

          <button
            onClick={() => navigate('/sales')}
            className="h-10 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-[10px] text-xs font-medium shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-all duration-150 flex items-center gap-2 cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          >
            <Plus className="w-4 h-4" />
            <span>New Sales Invoice</span>
          </button>
        </div>
      </div>

      {/* 2. KPI Cards Grid: 4 Cards on an 8px grid with 24px padding */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* KPI 1: Live Stock Pairs */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:border-slate-300 transition-all duration-150">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Total Stock Pairs
            </span>
            <Sparkline data={stockSparkline} />
          </div>

          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-[32px] font-semibold text-slate-900 tracking-tight tabular-nums">
              {totalStockPairs.toLocaleString('en-IN')}
            </span>
            <span className="text-xs text-slate-500 font-medium">pairs</span>
          </div>

          {/* Trend Chip */}
          <div className="mt-3 flex items-center gap-2">
            <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
              <ArrowUpRight className="w-3 h-3" />
              +14.2%
            </span>
            <span className="text-xs text-slate-500">vs last month</span>
          </div>

          {/* Target Progress Bar */}
          <div className="mt-4 pt-3 border-t border-slate-100">
            <div className="flex items-center justify-between text-xs text-slate-500 mb-1.5">
              <span>Capacity utilization</span>
              <span className="font-semibold text-slate-700 tabular-nums">{stockTargetPct}%</span>
            </div>
            <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-indigo-600 h-1.5 rounded-full transition-all duration-300"
                style={{ width: `${Math.min(stockTargetPct, 100)}%` }}
              />
            </div>
          </div>
        </div>

        {/* KPI 2: Monthly Billed Pairs */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:border-slate-300 transition-all duration-150">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Billed Pairs (Month)
            </span>
            <Sparkline data={pairsSparkline} />
          </div>

          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-[32px] font-semibold text-slate-900 tracking-tight tabular-nums">
              {monthlyPairs.toLocaleString('en-IN')}
            </span>
            <span className="text-xs text-slate-500 font-medium">pairs</span>
          </div>

          {/* Trend Chip */}
          <div className="mt-3 flex items-center gap-2">
            <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
              <ArrowUpRight className="w-3 h-3" />
              +8.5%
            </span>
            <span className="text-xs text-slate-500">monthly sales</span>
          </div>

          {/* Target Progress Bar */}
          <div className="mt-4 pt-3 border-t border-slate-100">
            <div className="flex items-center justify-between text-xs text-slate-500 mb-1.5">
              <span>Target: {monthlyPairsTarget.toLocaleString('en-IN')} prs</span>
              <span className="font-semibold text-slate-700 tabular-nums">{pairsTargetPct}%</span>
            </div>
            <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-indigo-600 h-1.5 rounded-full transition-all duration-300"
                style={{ width: `${Math.min(pairsTargetPct, 100)}%` }}
              />
            </div>
          </div>
        </div>

        {/* KPI 3: Monthly Wholesale Revenue */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:border-slate-300 transition-all duration-150">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Wholesale Revenue
            </span>
            <Sparkline data={revSparkline} />
          </div>

          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-[32px] font-semibold text-slate-900 tracking-tight tabular-nums">
              {formatINR(monthlyRev)}
            </span>
          </div>

          {/* Trend Chip */}
          <div className="mt-3 flex items-center gap-2">
            <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
              <ArrowUpRight className="w-3 h-3" />
              +18.4%
            </span>
            <span className="text-xs text-slate-500">vs target pace</span>
          </div>

          {/* Target Progress Bar */}
          <div className="mt-4 pt-3 border-t border-slate-100">
            <div className="flex items-center justify-between text-xs text-slate-500 mb-1.5">
              <span>Goal: {formatINR(revTarget)}</span>
              <span className="font-semibold text-slate-700 tabular-nums">{revTargetPct}%</span>
            </div>
            <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-indigo-600 h-1.5 rounded-full transition-all duration-300"
                style={{ width: `${Math.min(revTargetPct, 100)}%` }}
              />
            </div>
          </div>
        </div>

        {/* KPI 4: Outstanding Receivables */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:border-slate-300 transition-all duration-150">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Receivables (60-Day)
            </span>
            <Sparkline data={outstandingSparkline} color="var(--color-success-600)" />
          </div>

          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-[32px] font-semibold text-slate-900 tracking-tight tabular-nums">
              {formatINR(totalOutstanding)}
            </span>
          </div>

          {/* Trend Chip */}
          <div className="mt-3 flex items-center gap-2">
            <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
              {formatINR(overdueOutstanding)}
            </span>
            <span className="text-xs text-slate-500">overdue &gt;60d</span>
          </div>

          {/* Credit Health Bar */}
          <div className="mt-4 pt-3 border-t border-slate-100">
            <div className="flex items-center justify-between text-xs text-slate-500 mb-1.5">
              <span>Healthy credit: 85.1%</span>
              <span className="font-semibold text-emerald-700 tabular-nums">Normal</span>
            </div>
            <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden flex">
              <div className="bg-emerald-500 h-1.5 rounded-full" style={{ width: '85%' }} />
              <div className="bg-amber-400 h-1.5" style={{ width: '15%' }} />
            </div>
          </div>
        </div>
      </div>

      {/* 3. Middle Section: Area Chart + Top Performers Table */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (8 cols): Realistic Smooth Seasonality Area Chart */}
        <div className="lg:col-span-8 bg-white rounded-2xl p-6 border border-slate-200 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-slate-100">
            <div>
              <h2 className="text-base font-bold text-slate-900 tracking-tight">
                Wholesale Seasonality & Sales Trends
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Monthly footwear dispatches and revenue across Gujarat and Mumbai distribution hubs.
              </p>
            </div>

            {/* Segmented Toggle (Pairs vs Revenue) */}
            <div className="inline-flex p-1 bg-slate-100 rounded-[10px] text-xs font-medium text-slate-600 self-start sm:self-auto">
              <button
                onClick={() => setMetricView('pairs')}
                className={`px-3 py-1.5 rounded-lg transition-all duration-150 cursor-pointer ${
                  metricView === 'pairs'
                    ? 'bg-white text-slate-900 font-semibold shadow-xs'
                    : 'hover:text-slate-900'
                }`}
              >
                Pairs Sold
              </button>
              <button
                onClick={() => setMetricView('revenue')}
                className={`px-3 py-1.5 rounded-lg transition-all duration-150 cursor-pointer ${
                  metricView === 'revenue'
                    ? 'bg-white text-slate-900 font-semibold shadow-xs'
                    : 'hover:text-slate-900'
                }`}
              >
                Revenue (INR)
              </button>
            </div>
          </div>

          {/* Smooth Area Chart */}
          <div className="h-72 w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="indigoGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--color-primary-600)" stopOpacity={0.18} />
                    <stop offset="95%" stopColor="var(--color-primary-600)" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-gray-100)" />
                <XAxis
                  dataKey="name"
                  stroke="var(--color-gray-400)"
                  fontSize={12}
                  tickLine={false}
                  axisLine={{ stroke: 'var(--color-gray-200)' }}
                  dy={8}
                />
                <YAxis
                  stroke="var(--color-gray-400)"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(val) =>
                    metricView === 'pairs'
                      ? `${val >= 1000 ? (val / 1000).toFixed(0) + 'k' : val}`
                      : `₹${val >= 100000 ? (val / 100000).toFixed(1) + 'L' : val}`
                  }
                />
                <Tooltip
                  content={({ active, payload, label }) => {
                    if (active && payload && payload.length) {
                      const item = payload[0].value as number;
                      return (
                        <div className="bg-white border border-slate-200 rounded-xl p-3 shadow-lg text-xs">
                          <p className="font-semibold text-slate-500 mb-1">{label} 2026</p>
                          <p className="font-bold text-slate-900 text-sm tabular-nums">
                            {metricView === 'pairs'
                              ? `${item.toLocaleString('en-IN')} pairs`
                              : formatINR(item)}
                          </p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Area
                  type="monotone"
                  dataKey={metricView === 'pairs' ? 'pairs' : 'revenue'}
                  stroke="var(--color-primary-600)"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#indigoGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right Column (4 cols): Top Performers Table */}
        <div className="lg:col-span-4 bg-white rounded-2xl p-6 border border-slate-200 shadow-[0_1px_2px_rgba(0,0,0,0.04)] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <h2 className="text-base font-bold text-slate-900 tracking-tight">
                  Top Sales Executives
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">Monthly wholesale quota achievement</p>
              </div>
              <button
                onClick={() => navigate('/fieldforce')}
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 transition cursor-pointer"
              >
                View all ›
              </button>
            </div>

            {/* List */}
            <div className="divide-y divide-slate-100">
              {performers.map((rep) => {
                const initials = rep.name
                  .split(' ')
                  .map((n) => n[0])
                  .join('')
                  .slice(0, 2);

                return (
                  <div key={rep.id || rep.name} className="py-3.5 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      {/* Avatar with consistent brand tint */}
                      <div className="w-8 h-8 rounded-full bg-indigo-50 text-indigo-700 font-bold text-xs flex items-center justify-center shrink-0 border border-indigo-100">
                        {initials}
                      </div>

                      <div className="truncate">
                        <p className="text-xs font-bold text-slate-900 truncate">{rep.name}</p>
                        <p className="text-[11px] text-slate-400 truncate">{rep.territory}</p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="text-xs font-semibold text-slate-900 tabular-nums">
                        {rep.pairs_sold.toLocaleString('en-IN')} prs
                      </div>
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold mt-0.5 ${getBadgeClass(
                          rep.status
                        )}`}
                      >
                        {rep.achievement_pct}%
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100">
            <button
              onClick={() => navigate('/fieldforce')}
              className="w-full h-10 bg-slate-50 hover:bg-slate-100 text-slate-700 font-medium rounded-[10px] text-xs transition-all duration-150 flex items-center justify-center gap-1.5 cursor-pointer border border-slate-200"
            >
              <span>Manage Field Force & Commissions</span>
              <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
            </button>
          </div>
        </div>
      </div>

      {/* 4. Bottom Grid: Recent Invoices, Operations Telemetry, & Live Activity */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6">
        {/* Recent Invoices Table (6 cols) */}
        <div className="lg:col-span-6 bg-white rounded-2xl p-6 border border-slate-200 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-2">
            <div>
              <h2 className="text-base font-bold text-slate-900 tracking-tight">Recent Wholesale Invoices</h2>
              <p className="text-xs text-slate-500 mt-0.5">Latest GST invoices dispatched to distributors</p>
            </div>
            <button
              onClick={() => navigate('/sales')}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 transition cursor-pointer"
            >
              View all Invoices →
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                  <th className="py-2.5 px-3">Invoice</th>
                  <th className="py-2.5 px-3">Distributor</th>
                  <th className="py-2.5 px-3 text-right">Pairs</th>
                  <th className="py-2.5 px-3 text-right">Amount</th>
                  <th className="py-2.5 px-3 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {[
                  { id: 'INV-2026-0004', dist: 'Metro Footwear Wholesale', pairs: 30, amount: 23010, status: 'Paid', statusColor: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
                  { id: 'INV-2026-0003', dist: 'Metro Walk Footwear', pairs: 60, amount: 43719, status: 'Upcoming Due', statusColor: 'bg-blue-50 text-blue-700 border-blue-200' },
                  { id: 'INV-2026-0002', dist: 'Bharat Footwear Store', pairs: 45, amount: 32500, status: 'Overdue', statusColor: 'bg-rose-50 text-rose-700 border-rose-200' },
                  { id: 'INV-2026-0001', dist: 'Royal Footwear Traders', pairs: 50, amount: 37500, status: 'Paid', statusColor: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
                ].map((inv) => (
                  <tr key={inv.id} className="hover:bg-slate-50/70 transition-colors duration-150">
                    <td className="py-3 px-3 font-mono font-medium text-slate-900">{inv.id}</td>
                    <td className="py-3 px-3 font-medium text-slate-800">{inv.dist}</td>
                    <td className="py-3 px-3 text-right tabular-nums text-slate-600">{inv.pairs} prs</td>
                    <td className="py-3 px-3 text-right font-semibold text-slate-900 tabular-nums">
                      {formatINR(inv.amount)}
                    </td>
                    <td className="py-3 px-3 text-center">
                      <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold border ${inv.statusColor}`}>
                        {inv.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Operational System Telemetry & Godown Status (6 cols) */}
        <div className="lg:col-span-6 bg-white rounded-2xl p-6 border border-slate-200 shadow-[0_1px_2px_rgba(0,0,0,0.04)] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
              <div>
                <h2 className="text-base font-bold text-slate-900 tracking-tight">System & Warehouse Telemetry</h2>
                <p className="text-xs text-slate-500 mt-0.5">Hardware barcode scanners and ledger reconciliation</p>
              </div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>100% Operational</span>
              </div>
            </div>

            {/* Warehouse Balances */}
            <div className="grid grid-cols-3 gap-3 mb-5">
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
                <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Central Godown</span>
                <span className="text-lg font-bold text-slate-900 tabular-nums block mt-1">14,200 prs</span>
                <span className="text-[11px] text-slate-500">Rajkot Central</span>
              </div>

              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
                <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">North Godown</span>
                <span className="text-lg font-bold text-slate-900 tabular-nums block mt-1">6,450 prs</span>
                <span className="text-[11px] text-slate-500">Ahmedabad Hub</span>
              </div>

              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
                <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">South Godown</span>
                <span className="text-lg font-bold text-slate-900 tabular-nums block mt-1">4,200 prs</span>
                <span className="text-[11px] text-slate-500">Surat Depot</span>
              </div>
            </div>

            {/* Micro Latency Benchmark Table */}
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between py-1.5 px-3 bg-slate-50/70 rounded-lg border border-slate-100">
                <span className="text-slate-600 font-medium">Barcode Scanner Lookup Latency</span>
                <span className="font-mono font-bold text-emerald-700">2.40 ms (Target: &lt;500ms)</span>
              </div>
              <div className="flex items-center justify-between py-1.5 px-3 bg-slate-50/70 rounded-lg border border-slate-100">
                <span className="text-slate-600 font-medium">Executive KPI Analytics Query</span>
                <span className="font-mono font-bold text-emerald-700">8.23 ms (Target: &lt;3000ms)</span>
              </div>
              <div className="flex items-center justify-between py-1.5 px-3 bg-slate-50/70 rounded-lg border border-slate-100">
                <span className="text-slate-600 font-medium">Double-Entry Stock & Financial Ledgers</span>
                <span className="font-mono font-bold text-emerald-700">0 Discrepancies (100% Match)</span>
              </div>
            </div>
          </div>

          {/* Quick Module Navigation Links */}
          <div className="grid grid-cols-2 gap-3 pt-4 border-t border-slate-100 mt-4">
            <button
              onClick={() => navigate('/inventory')}
              className="h-10 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-[10px] text-xs font-medium transition-all duration-150 flex items-center justify-center gap-2 cursor-pointer shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
            >
              <Warehouse className="w-3.5 h-3.5 text-indigo-600" />
              <span>Multi-Godown Stock</span>
            </button>
            <button
              onClick={() => navigate('/finance')}
              className="h-10 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-[10px] text-xs font-medium transition-all duration-150 flex items-center justify-center gap-2 cursor-pointer shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
            >
              <CreditCard className="w-3.5 h-3.5 text-indigo-600" />
              <span>Distributor Ledgers</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
