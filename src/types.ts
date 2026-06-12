export interface Profile {
  id: string; // UUID or unique ID
  full_name: string;
  ghana_card_number: string; // Format: GHA-XXXXXXXXX-X
  phone_number: string; // Mobile money phone number
  region: string; // Ashanti, Bono East, etc.
  crop_type: string; // Maize, Cocoa, Rice, Cassava
  created_at: string;
}

export interface Transaction {
  id: string;
  farmer_id: string; // references Profile.id
  date: string;
  quantity_bags: number;
  total_value_ghs: number;
  momo_transaction_id: string; // unique transaction hash
  status: 'Pending' | 'Verified';
}

export interface AnalyticsCache {
  total_revenue_ghs: number;
  average_transaction_value_ghs: number;
  verified_count: number;
  total_count: number;
}
