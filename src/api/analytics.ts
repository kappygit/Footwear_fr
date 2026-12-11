import { apiClient } from './client';

export interface ExecutiveKPIs {
  total_stock_pairs: number;
  total_stock_valuation: number;
  monthly_sales_revenue: number;
  monthly_billed_pairs: number;
  monthly_invoice_count: number;
  total_distributor_outstanding: number;
  overdue_outstanding: number;
  overdue_invoice_count: number;
  active_leads: number;
  leads_due_today: number;
  overdue_leads: number;
}

export interface GrowthTrendItem {
  month_code: string;
  month_label: string;
  sales_revenue: number;
  sales_pairs: number;
  purchase_spend: number;
  purchase_pairs: number;
  collections: number;
}

export interface TopPurchaser {
  distributor: string;
  distributor_name: string;
  city: string;
  state: string;
  total_purchased_amount: number;
  total_pairs_purchased: number;
  current_outstanding: number;
  total_orders: number;
  avg_order_value: number;
  last_order_date: string;
}

export interface FunnelStage {
  stage_name: string;
  order_idx: number;
  stage_type: string;
  color: string;
  lead_count: number;
  estimated_monthly_pairs: number;
}

export interface LeadFunnelData {
  funnel: FunnelStage[];
  summary: {
    total_leads: number;
    won_leads: number;
    lost_leads: number;
    conversion_rate_percent: number;
  };
  sources: Array<{
    source_name: string;
    total_leads: number;
    won_leads: number;
    conversion_rate: number;
    total_demand_pairs: number;
  }>;
  reminders: {
    Upcoming: number;
    'Due Today': number;
    Overdue: number;
    Completed: number;
  };
}

export const analyticsApi = {
  getExecutiveKPIs: async (): Promise<ExecutiveKPIs> => {
    const res = await apiClient.get('/api/method/mahi.analytics_engine.get_executive_kpis');
    return res.data.message;
  },

  getDistributorAnalytics: async (limit = 5): Promise<{ highest_purchasing: TopPurchaser[]; most_regular: TopPurchaser[] }> => {
    const res = await apiClient.get('/api/method/mahi.analytics_engine.get_distributor_analytics', {
      params: { limit },
    });
    return res.data.message;
  },

  getGrowthTrends: async (months = 6): Promise<GrowthTrendItem[]> => {
    const res = await apiClient.get('/api/method/mahi.analytics_engine.get_growth_trends', {
      params: { months },
    });
    return res.data.message;
  },

  getLeadFunnel: async (): Promise<LeadFunnelData> => {
    const res = await apiClient.get('/api/method/mahi.analytics_engine.get_lead_funnel');
    return res.data.message;
  },

  getPaymentAnalytics: async () => {
    const res = await apiClient.get('/api/method/mahi.analytics_engine.get_payment_analytics');
    return res.data.message;
  },
};
