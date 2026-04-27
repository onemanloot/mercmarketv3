export type MercStatus = 'available' | 'busy' | 'offline';
export type ContractStatus = 'pending' | 'approved' | 'declined' | 'completed';
export type Urgency = 'low' | 'normal' | 'high' | 'rush';

export type Merc = {
  id: number;
  torn_id: string;
  name: string;
  faction_name: string;
  level: number;
  discord: string;
  status: MercStatus;
  price_per_hit: number;
  specialties: string;
  timezone: string;
  verified: number;
  approved: number;
  reputation_score: number;
  last_action: string;
  profile_note: string;
  created_at: string;
};

export type Contract = {
  id: number;
  client_name: string;
  client_contact: string;
  target_id: string;
  service_type: string;
  budget: number;
  urgency: Urgency;
  notes: string;
  status: ContractStatus;
  created_at: string;
};

export type Review = {
  id: number;
  merc_id: number;
  reviewer_name: string;
  rating: number;
  comment: string;
  created_at: string;
};

export type Report = {
  id: number;
  merc_id: number | null;
  reporter_name: string;
  reason: string;
  details: string;
  status: 'open' | 'reviewed' | 'dismissed';
  created_at: string;
};

export type MercFilters = {
  q?: string;
  status?: string;
  specialty?: string;
  maxPrice?: number;
  verified?: boolean;
  sort?: string;
};

export type HomeStats = {
  totalMercs: number;
  availableMercs: number;
  averageReputation: number;
  totalContracts: number;
};
