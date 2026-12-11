import { apiClient } from './client';

export interface SalesRep {
  id: string;
  employee_code: string;
  name: string;
  mobile: string;
  email: string;
  territory: string;
  monthly_target_pairs: number;
  commission_rate: number;
  pairs_sold: number;
  revenue: number;
  commission_earned: number;
  achievement_pct: number;
  status: string;
  status_color: 'emerald' | 'blue' | 'amber' | 'rose' | string;
  visits_count: number;
  orders_confirmed: number;
  collections_amount: number;
  rank: number;
}

export interface FieldForceSummary {
  total_team_pairs: number;
  total_team_target: number;
  team_achievement_pct: number;
  total_commission_accrued: number;
  total_visits_logged: number;
  active_representatives: number;
  top_performer: string;
}

export interface TerritoryMetric {
  territory: string;
  pairs: number;
}

export interface SalesRepPerformance {
  summary: FieldForceSummary;
  representatives: SalesRep[];
  territories: TerritoryMetric[];
}

export interface SalesVisit {
  name: string;
  sales_rep: string;
  sales_rep_name: string;
  visit_date: string;
  visit_type: string;
  distributor?: string | null;
  lead?: string | null;
  client_name: string;
  city: string;
  purpose: string;
  outcome: string;
  booked_pairs: number;
  collected_amount: number;
  meeting_notes?: string;
  creation: string;
}

export interface NewSalesRepPayload {
  employee_code?: string;
  sales_rep_name: string;
  mobile: string;
  email?: string;
  territory: string;
  monthly_target_pairs: number;
  commission_rate_per_pair: number;
}

export interface NewSalesVisitPayload {
  sales_rep: string;
  visit_date: string;
  visit_type: string;
  distributor?: string;
  lead?: string;
  client_name: string;
  city: string;
  purpose: string;
  outcome: string;
  booked_pairs: number;
  collected_amount: number;
  meeting_notes?: string;
}

export const fieldForceApi = {
  getPerformance: async (): Promise<SalesRepPerformance> => {
    const res = await apiClient.get('/api/method/mahi.sales_rep_engine.get_sales_rep_performance');
    return res.data.message;
  },

  getVisits: async (salesRep?: string): Promise<SalesVisit[]> => {
    const params = salesRep ? { sales_rep: salesRep } : {};
    const res = await apiClient.get('/api/method/mahi.sales_rep_engine.get_sales_visits', { params });
    return res.data.message || [];
  },

  createSalesRep: async (data: NewSalesRepPayload) => {
    const res = await apiClient.post('/api/method/mahi.sales_rep_engine.create_sales_representative', {
      data: JSON.stringify(data),
    });
    return res.data.message;
  },

  createSalesVisit: async (data: NewSalesVisitPayload) => {
    const res = await apiClient.post('/api/method/mahi.sales_rep_engine.create_sales_visit', {
      data: JSON.stringify(data),
    });
    return res.data.message;
  },
};
