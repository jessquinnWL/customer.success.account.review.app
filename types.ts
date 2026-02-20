
export interface UsagePoint {
  date: string;
  activeUsers: number;
  apiCalls: number;
}

export interface FeatureAdoption {
  name: string;
  adoptionRate: number;
  usageGrowth: number;
}

export type IntegrationSource = 'Salesforce' | 'Zoho' | 'Planhat' | 'Intercom' | 'n8n Pipeline';

export type MetricCategory = 
  | 'Revenue & Growth' 
  | 'Client Retention' 
  | 'Membership Health' 
  | 'Platform Adoption' 
  | 'Operational Health' 
  | 'Client Experience' 
  | 'Support & Health' 
  | 'Onboarding & Journey';

export interface AccountMetric {
  id: string;
  label: string;
  value: string | number;
  change: number;
  trend: 'up' | 'down' | 'neutral';
  category: MetricCategory;
  source: IntegrationSource;
  description?: string;
}

export interface AccountData {
  id: string;
  name: string;
  industry: string;
  tier: 'Growth' | 'Enterprise' | 'Core';
  renewalDate: string;
  journeyStage: 'Onboarding' | 'Implementation' | 'Adoption' | 'Optimization' | 'Expansion';
  healthScore: number;
  usageHistory: UsagePoint[];
  features: FeatureAdoption[];
  metrics: AccountMetric[];
  summary: string;
  strategicGoals: string[];
}

export enum AppView {
  LOGIN = 'LOGIN',
  DASHBOARD = 'DASHBOARD',
  PRESENTATION_EDIT = 'PRESENTATION_EDIT',
  PRESENTATION_VIEW = 'PRESENTATION_VIEW'
}

export interface UserProfile {
  name: string;
  email: string;
  avatarUrl: string;
}

export type ChartType = 'area' | 'bar' | 'line';

export interface PresentationConfig {
  sessionSummary: string;
  mainTitle: string;
  subtitle: string;
  chartType: ChartType;
  chartColor: string;
  operationalTitle: string;
  operationalDescription: string;
  strategicTitle: string;
}

export interface AppState {
  searchQuery: string;
  currentAccount: AccountData | null;
  loading: boolean;
  dateRange: { start: string; end: string };
  visibleMetricIds: Set<string>;
  view: AppView;
  brandColor: string;
  isLoggedIn: boolean;
  user: UserProfile;
  presentationConfig: PresentationConfig;
}
