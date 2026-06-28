import { User, Property, Appointment, Inquiry, Transaction, RealtimeNotification, HistoricalStat } from './types';

// Built-in initial users
export const INITIAL_USERS: User[] = [
  {
    id: 'user_super_admin',
    name: 'Super Admin',
    email: 'superadmin@propertydurbar.com',
    role: 'BROKER',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=200',
    companyName: 'PropertyDurbar Headquarters',
    referralCode: 'SUPERADMIN',
    joinedDate: '2025-01-01',
    teamCount: 15,
    isSuperAdmin: true,
    isAdmin: true
  },
  {
    id: 'user_admin_1',
    name: 'Admin1',
    email: 'admin1@propertydurbar.com',
    role: 'BROKER',
    avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=200',
    companyName: 'PropertyDurbar Headquarters',
    referralCode: 'ADMIN1',
    joinedDate: '2025-01-02',
    teamCount: 8,
    isSuperAdmin: false,
    isAdmin: true
  },
  {
    id: 'user_admin_2',
    name: 'Admin2',
    email: 'admin2@propertydurbar.com',
    role: 'BROKER',
    avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=200',
    companyName: 'PropertyDurbar Headquarters',
    referralCode: 'ADMIN2',
    joinedDate: '2025-01-03',
    teamCount: 5,
    isSuperAdmin: false,
    isAdmin: true
  },
  {
    id: 'user_sarah_broker',
    name: 'Sarah Jenkins',
    email: 'sarah.jenkins@primealliance.com',
    role: 'BROKER',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=200',
    companyName: 'Prime Alliance Realty',
    referralCode: 'PRIME101',
    joinedDate: '2025-01-10',
    teamCount: 12
  },
  {
    id: 'user_karan_builder',
    name: 'Karan Mehra',
    email: 'karan@mehrahomes.com',
    role: 'BUILDER',
    avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=200',
    companyName: 'Mehra Luxury Estates & Builders',
    referralCode: 'MEHRA999',
    joinedDate: '2025-02-15',
    teamCount: 4
  },
  {
    id: 'user_ryan_agent',
    name: 'Ryan Fernandes',
    email: 'ryan.f@primealliance.com',
    role: 'AGENT',
    avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=200',
    companyName: 'Prime Alliance Realty',
    referralCode: 'RYAN505',
    referredBy: 'user_sarah_broker', // Referred directly by Sarah (Level 1 to Sarah)
    joinedDate: '2025-03-01',
    teamCount: 8
  },
  // Referral Network Chain for testing multi-level commissions (5 Levels deep relative to some nodes)
  // Let's create a chain: 
  // Level 5 Referee: John Doe (referred by Level 4)
  // Level 4 Referee: Elena Rostova (referred by Level 3)
  // Level 3 Referee: Dev Malhotra (referred by Level 2)
  // Level 2 Referee: Priya Patel (referred by Level 1 - Ryan)
  // Level 1 Referee: Ryan Fernandes (referred by Sarah Broker)
  {
    id: 'user_priya_l2',
    name: 'Priya Patel',
    email: 'priya.patel@alliancenet.com',
    role: 'AGENT',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&q=80&w=200',
    companyName: 'Metro Agents Group',
    referralCode: 'PRIYA202',
    referredBy: 'user_ryan_agent', // Ryan referred Priya
    joinedDate: '2025-03-20',
    teamCount: 5
  },
  {
    id: 'user_dev_l3',
    name: 'Dev Malhotra',
    email: 'dev.m@alliancenet.com',
    role: 'AGENT',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
    companyName: 'Malhotra Associates',
    referralCode: 'DEV303',
    referredBy: 'user_priya_l2', // Priya referred Dev
    joinedDate: '2025-04-05',
    teamCount: 3
  },
  {
    id: 'user_elena_l4',
    name: 'Elena Rostova',
    email: 'elena.r@luxehomes.com',
    role: 'AGENT',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=200',
    companyName: 'Luxe Properties',
    referralCode: 'ELENA404',
    referredBy: 'user_dev_l3', // Dev referred Elena
    joinedDate: '2025-04-22',
    teamCount: 1
  },
  {
    id: 'user_john_l5',
    name: 'John Doe',
    email: 'john.doe@fastrealty.com',
    role: 'AGENT',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200',
    companyName: 'Fast Track Realty',
    referralCode: 'JOHN505',
    referredBy: 'user_elena_l4', // Elena referred John
    joinedDate: '2025-05-10',
    teamCount: 0
  }
];

export const INITIAL_PROPERTIES: Property[] = [
  {
    id: 'prop1',
    title: 'Skyline Premium Penthouse',
    description: 'Breathtaking 4 BHK penthouse with dual private terraces, integrated smart kitchen, and master deck with infinity panoramic skyline views. Zero registration fee scheme available.',
    price: 18500000, // ₹1.85 Cr
    marketPrice: 20000000, // ₹2.00 Cr
    location: 'Worli, Mumbai, Maharashtra',
    state: 'Maharashtra',
    city: 'Mumbai',
    areaName: 'Worli',
    type: 'Residential',
    category: 'Residential',
    subcategory: 'Flat',
    bedrooms: 4,
    bathrooms: 4,
    area: '3,800 sq ft',
    areaSqFt: 3800,
    areaSqYard: 422.22,
    images: [
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=600',
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&q=80&w=600'
    ],
    status: 'Available',
    customCommissionPercentage: 3.5,
    listedByUserId: 'user_sarah_broker',
    isSharedInventory: true,
    targetReferralLevel: 1,
    listingCategory: 'Urgent Sale',
    amenities: ['Pool', 'Gym', 'Private Deck', '24x7 Security', 'Concierge'],
    latitude: 19.0176,
    longitude: 72.8256
  },
  {
    id: 'prop2',
    title: 'Mehra Signature Solitaire Row Houses',
    description: 'Limited edition builder floor row house with complete luxury fittings, multi-car automated garage, VRV air conditioning, and elegant rear botanical courtyard garden.',
    price: 24500000,
    marketPrice: 24500000,
    location: 'Sector 45, Gurgaon, Haryana',
    state: 'Haryana',
    city: 'Gurgaon',
    areaName: 'Sector 45',
    type: 'Residential',
    category: 'Residential',
    subcategory: 'House (Duplex)',
    bedrooms: 5,
    bathrooms: 5,
    area: '4,500 sq ft',
    areaSqFt: 4500,
    areaSqYard: 500,
    images: [
      'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&q=80&w=600'
    ],
    status: 'Available',
    customCommissionPercentage: 4,
    listedByUserId: 'user_karan_builder',
    builderId: 'user_karan_builder',
    isSharedInventory: true,
    targetReferralLevel: 2,
    listingCategory: 'Verified',
    amenities: ['Private Garden', 'Power Backup', 'Smart Home Controls', 'Jacuzzi'],
    latitude: 28.4412,
    longitude: 77.0673
  },
  {
    id: 'prop3',
    title: 'Corporate Executive Plaza Hub',
    description: 'Fully furnished commercial grade property with 85 workstations, three key executive conference rooms, servers, and double-height reception lobby framework.',
    price: 48000000,
    marketPrice: 50000000,
    location: 'Indiranagar, Bangalore, Karnataka',
    state: 'Karnataka',
    city: 'Bangalore',
    areaName: 'Indiranagar',
    type: 'Commercial',
    category: 'Commercial',
    subcategory: 'Office',
    area: '7,200 sq ft',
    areaSqFt: 7200,
    areaSqYard: 800,
    images: [
      'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=600'
    ],
    status: 'Under Offer',
    customCommissionPercentage: 2.5,
    listedByUserId: 'user_sarah_broker',
    isSharedInventory: true,
    targetReferralLevel: 3,
    listingCategory: 'Featured',
    amenities: ['High Speed Internet', 'Cafeteria', 'Conference Room', 'Server Air Conditioning'],
    latitude: 12.9718,
    longitude: 77.6412
  },
  {
    id: 'prop4',
    title: 'Serene Meadow Premium Plot Subdivision',
    description: 'Gated residential layout plot overlooking the scenic foothills. Absolute boundary wall build-out completed. Ready for immediate villa floor mapping.',
    price: 6500000,
    marketPrice: 6500000,
    location: 'Dehradun Bypass, Dehradun, Uttarakhand',
    state: 'Uttarakhand',
    city: 'Dehradun',
    areaName: 'Dehradun Bypass',
    type: 'Residential',
    category: 'Residential',
    subcategory: 'Plot',
    area: '2,250 sq ft',
    areaSqFt: 2250,
    areaSqYard: 250,
    images: [
      'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&q=80&w=600'
    ],
    status: 'Available',
    customCommissionPercentage: 3.0,
    listedByUserId: 'user_ryan_agent',
    isSharedInventory: false,
    targetReferralLevel: 1,
    listingCategory: 'Free',
    amenities: ['Gated Community', 'Paved Roads', 'Water Supply Connection'],
    latitude: 30.2917,
    longitude: 78.0012
  },
  {
    id: 'dev_land_1',
    title: 'Mega Project Commercial Land Parcel',
    description: 'Prime commercial land parcel spanning 12 acres specially suited for high-rise, plotting, or retail commercial projects. Immediate project development permitted with clear title deeds.',
    price: 35000000,
    marketPrice: 38000000,
    location: 'Gachibowli South, Hyderabad, Telangana',
    state: 'Telangana',
    city: 'Hyderabad',
    areaName: 'Gachibowli South',
    type: 'Plot',
    category: 'Commercial',
    subcategory: 'Development Land',
    area: '12 Acres',
    areaSqFt: 522720,
    images: [
      'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&q=80&w=600'
    ],
    status: 'Available',
    customCommissionPercentage: 5.0,
    listedByUserId: 'user_super_admin',
    isSharedInventory: true,
    isLandParcelForDeveloper: true,
    listingCategory: 'Urgent Sale',
    amenities: ['Highway Access', 'Boundary Wall', 'Power Substation Connection', 'Clear Title Deeded'],
    latitude: 17.4400,
    longitude: 78.3489
  },
  {
    id: 'dev_land_2',
    title: 'Noida Greenfield Residential Township Land',
    description: 'Approved Greenfield land parcel for a major residential plotting layout or multi-story Hi-Rise project purpose. RERA approval applied. Ready for developer joint-venture partnerships.',
    price: 42000005,
    marketPrice: 45000000,
    location: 'Sector 150, Noida, Uttar Pradesh',
    state: 'Uttar Pradesh',
    city: 'Noida',
    areaName: 'Sector 150',
    type: 'Plot',
    category: 'Residential',
    subcategory: 'Township Land',
    area: '8 Acres',
    areaSqFt: 348480,
    images: [
      'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&q=80&w=600'
    ],
    status: 'Available',
    customCommissionPercentage: 4.5,
    listedByUserId: 'user_sarah_broker',
    isSharedInventory: true,
    isLandParcelForDeveloper: true,
    listingCategory: 'Verified',
    amenities: ['Metro Proximity', 'Water Lines', 'Four-Lane Road Access', '3-Phase Feeder Grid'],
    latitude: 28.4230,
    longitude: 77.5310
  }
];

export const INITIAL_APPOINTMENTS: Appointment[] = [
  {
    id: 'app1',
    propertyId: 'prop1',
    propertyName: 'Skyline Premium Penthouse',
    brokerId: 'user_sarah_broker',
    brokerName: 'Sarah Jenkins',
    clientName: 'Aditya Birla',
    clientPhone: '+91 98765 43210',
    dateTime: '2026-05-26T11:00',
    type: 'Site Visit',
    status: 'Scheduled',
    notes: 'Inquiring about home loan tie-ups or immediate builder discounts.'
  },
  {
    id: 'app2',
    propertyId: 'prop2',
    propertyName: 'Mehra Signature Solitaire Row Houses',
    brokerId: 'user_ryan_agent',
    brokerName: 'Ryan Fernandes',
    clientName: 'Sunita Krishnan',
    clientPhone: '+91 81234 56789',
    dateTime: '2026-05-27T16:30',
    type: 'Negotiation',
    status: 'Scheduled',
    notes: 'Negotiating custom layout choices for the living area wall.'
  },
  {
    id: 'app3',
    propertyId: 'prop3',
    propertyName: 'Corporate Executive Plaza Hub',
    brokerId: 'user_sarah_broker',
    brokerName: 'Sarah Jenkins',
    clientName: 'Zetta Technologies Corp',
    clientPhone: '+91 91112 22333',
    dateTime: '2026-05-24T14:00',
    type: 'Initial Meet',
    status: 'Completed',
    notes: 'Reviewed corporate lease contract options over coffee.'
  }
];

export const INITIAL_INQUIRIES: Inquiry[] = [
  {
    id: 'inq1',
    propertyId: 'prop1',
    propertyName: 'Skyline Premium Penthouse',
    clientName: 'Rohan Malhotra',
    clientEmail: 'rohan@malhotragroup.in',
    clientPhone: '+91 99887 76655',
    budget: 19000000,
    status: 'Assigned',
    assignedToAgentId: 'user_ryan_agent',
    assignedToAgentName: 'Ryan Fernandes',
    message: 'Extremely interested in high floor layouts. Please organize a structural tour this week.',
    timestamp: '2026-05-24T09:12:00Z',
    priority: 'High',
    postedByUserId: 'user_sarah_broker',
    postedByUserName: 'Sarah Jenkins'
  },
  {
    id: 'inq2',
    propertyId: 'prop2',
    propertyName: 'Mehra Signature Solitaire Row Houses',
    clientName: 'Ananya Deshmukh',
    clientEmail: 'ananya.deshmukh@gmail.com',
    clientPhone: '+91 77766 55443',
    budget: 25000000,
    status: 'New',
    assignedToAgentId: 'unassigned',
    assignedToAgentName: 'Unassigned',
    message: 'Looking for a villa with dual balconies and robust natural lighting indices.',
    timestamp: '2026-05-25T01:45:00Z',
    priority: 'Medium',
    postedByUserId: 'user_karan_builder',
    postedByUserName: 'Karan Mehra'
  },
  {
    id: 'inq3',
    propertyId: 'prop4',
    propertyName: 'Serene Meadow Premium Plot Subdivision',
    clientName: 'Dr. Vivek Saxena',
    clientEmail: 'v.saxena@apollohealth.org',
    clientPhone: '+91 98300 12345',
    budget: 6000000,
    status: 'In Progress',
    assignedToAgentId: 'user_ryan_agent',
    assignedToAgentName: 'Ryan Fernandes',
    message: 'Wanted to verify land mutation paperwork speed and clean title status before locking down the plot fee.',
    timestamp: '2026-05-23T15:20:00Z',
    priority: 'Low',
    postedByUserId: 'user_ryan_agent',
    postedByUserName: 'Ryan Fernandes'
  }
];

export const INITIAL_TRANSACTIONS: Transaction[] = [
  {
    id: 'tx1',
    propertyId: 'prop3',
    propertyName: 'Corporate Executive Plaza Hub',
    amount: 45000000,
    dealDate: '2026-05-12',
    agentId: 'user_john_l5',
    agentName: 'John Doe',
    brokerCommission: 1125000, // 2.5% of 45M is total commission = 1,125,000 INR
    referralCommissions: [
      // John sold it. John is level 5 in some perspectives. Let's see referral path:
      // john referred by elena, referred by dev, referred by priya, referred by ryan, referred by sarah.
      { level: 1, userId: 'user_elena_l4', name: 'Elena Rostova', amount: 112500 }, // 10%
      { level: 2, userId: 'user_dev_l3', name: 'Dev Malhotra', amount: 56250 },   // 5%
      { level: 3, userId: 'user_priya_l2', name: 'Priya Patel', amount: 33750 },   // 3%
      { level: 4, userId: 'user_ryan_agent', name: 'Ryan Fernandes', amount: 22500 }, // 2%
      { level: 5, userId: 'user_sarah_broker', name: 'Sarah Jenkins', amount: 11250 }  // 1%
    ]
  },
  {
    id: 'tx2',
    propertyId: 'prop1',
    propertyName: 'Skyline Premium Penthouse',
    amount: 18000000,
    dealDate: '2026-05-18',
    agentId: 'user_ryan_agent',
    agentName: 'Ryan Fernandes',
    brokerCommission: 630000, // 3.5% is total commission = 630,000 INR
    referralCommissions: [
      // Ryan sold it. Ryan referred by Sarah Jenkins.
      { level: 1, userId: 'user_sarah_broker', name: 'Sarah Jenkins', amount: 63000 } // 10%
    ]
  }
];

export const INITIAL_NOTIFICATIONS: RealtimeNotification[] = [
  {
    id: 'notif1',
    title: 'New Lead Assignment',
    message: 'Inquiry from Aditya Birla assigned to you by Sarah Jenkins for Skyline Premium Penthouse.',
    type: 'Inquiry',
    timestamp: '2026-05-24T11:05:00Z',
    isRead: false
  },
  {
    id: 'notif2',
    title: 'Referral Code Used',
    message: 'John Doe has registered using your unique link under Elite Agents.',
    type: 'Referral',
    timestamp: '2026-05-10T14:30:00Z',
    isRead: true
  },
  {
    id: 'notif3',
    title: 'Commission Disbursed',
    message: 'You earned 56,250 INR (Level 2 commission) on Corporate Executive Plaza sale completed by John Doe.',
    type: 'Commission',
    timestamp: '2026-05-12T16:00:00Z',
    isRead: false
  }
];

export const HISTORICAL_STATS: HistoricalStat[] = [
  { month: 'Jan', deals: 4, revenue: 1200000, referralPayouts: 180000, leadsConverted: 14 },
  { month: 'Feb', deals: 6, revenue: 1850000, referralPayouts: 240000, leadsConverted: 22 },
  { month: 'Mar', deals: 8, revenue: 2100000, referralPayouts: 320000, leadsConverted: 31 },
  { month: 'Apr', deals: 9, revenue: 2600000, referralPayouts: 410000, leadsConverted: 38 },
  { month: 'May (MTD)', deals: 11, revenue: 3125000, referralPayouts: 562500, leadsConverted: 49 }
];
