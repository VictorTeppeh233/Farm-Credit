import { Profile, Transaction } from './types';

export const INITIAL_PROFILES: Profile[] = [
  {
    id: 'farmer-kwame-mensah',
    full_name: 'Kwame Mensah',
    ghana_card_number: 'GHA-719382019-4',
    phone_number: '0244123456',
    region: 'Ashanti',
    crop_type: 'Cocoa',
    created_at: '2026-01-10T10:30:00Z',
  },
  {
    id: 'farmer-amma-serwaah',
    full_name: 'Amma Serwaah',
    ghana_card_number: 'GHA-820491823-7',
    phone_number: '0207987654',
    region: 'Bono East',
    crop_type: 'Maize',
    created_at: '2026-02-14T08:15:00Z',
  },
  {
    id: 'farmer-yao-boateng',
    full_name: 'Yao Boateng',
    ghana_card_number: 'GHA-109283746-5',
    phone_number: '0555332211',
    region: 'Eastern',
    crop_type: 'Rice',
    created_at: '2026-03-01T14:45:00Z',
  },
];

export const INITIAL_TRANSACTIONS: Transaction[] = [
  // Kwame Mensah (Cocoa - high value per bag)
  {
    id: 'tx-001',
    farmer_id: 'farmer-kwame-mensah',
    date: '2026-05-12',
    quantity_bags: 12,
    total_value_ghs: 18500,
    momo_transaction_id: 'MTN92830182',
    status: 'Verified',
  },
  {
    id: 'tx-002',
    farmer_id: 'farmer-kwame-mensah',
    date: '2026-05-28',
    quantity_bags: 8,
    total_value_ghs: 12400,
    momo_transaction_id: 'MTN93820931',
    status: 'Verified',
  },
  {
    id: 'tx-003',
    farmer_id: 'farmer-kwame-mensah',
    date: '2026-06-05',
    quantity_bags: 10,
    total_value_ghs: 15500,
    momo_transaction_id: 'MTN94781039',
    status: 'Pending', // Ready for Admin verification in standard flow!
  },

  // Amma Serwaah (Maize - high quantity, moderate value)
  {
    id: 'tx-004',
    farmer_id: 'farmer-amma-serwaah',
    date: '2026-05-15',
    quantity_bags: 45,
    total_value_ghs: 9000,
    momo_transaction_id: 'VOD72819283',
    status: 'Verified',
  },
  {
    id: 'tx-005',
    farmer_id: 'farmer-amma-serwaah',
    date: '2026-06-01',
    quantity_bags: 50,
    total_value_ghs: 10200,
    momo_transaction_id: 'VOD73891028',
    status: 'Pending',
  },

  // Yao Boateng (Rice)
  {
    id: 'tx-006',
    farmer_id: 'farmer-yao-boateng',
    date: '2026-05-22',
    quantity_bags: 30,
    total_value_ghs: 7500,
    momo_transaction_id: 'MTN83910288',
    status: 'Verified',
  },
];
