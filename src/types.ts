export type UserRole = 'BROKER' | 'BUILDER' | 'AGENT' | 'BUYER' | 'SELLER' | 'INVESTOR' | 'FREELANCER' | 'GUEST' | 'ADVISOR' | 'ASSOCIATE' | 'SENIOR_ASSOCIATE' | 'MASTER_ASSOCIATE' | 'PARTNER' | 'DEVELOPER';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar: string;
  password?: string;
  companyName?: string;
  referralCode: string;
  referredBy?: string; // ID of the person who referred them
  joinedDate: string;
  teamCount: number;
  customSponsorLevel?: number; // Manual override level set by sponsor (1 to 5)
  isSuperAdmin?: boolean; // Super Admin tag
  isAdmin?: boolean; // Admin tag
  isBlocked?: boolean; // To block or enable users
  restrictPost?: boolean; // To restrict posting property listing
  restrictNetwork?: boolean; // To restrict building referral network (onboarding people, etc.)
  // Extended fields for buyer, seller, investor, broker, freelancer
  buyerDetails?: {
    mobileNumber: string;
    emailVerified: boolean;
    verificationOtp?: string;
  };
  investorDetails?: {
    amountWillingToInvest: number;
    propertyType: string;
    timeframe: 'Immediate' | 'Within 1 month' | 'Within 3 months';
  };
  sellerDetails?: {
    mustListImmediately: boolean;
  };
  brokerDetails?: {
    propertyTypesDealing: string[];
    dealingLocations: string; // 'All India', 'My City', etc.
    yearsInBusiness: number;
  };
  freelancerDetails?: {
    industryBelongs: string;
    wantsToBuildTeam: boolean;
  };
  plan?: 'basic' | 'professional' | 'elite';
}

export interface Property {
  id: string;
  title: string;
  description: string;
  price: number;
  marketPrice?: number;
  location: string;
  state?: string;
  city?: string;
  areaName?: string;
  type: 'Residential' | 'Commercial' | 'Plot' | 'Villa' | 'Agricultural Land' | 'Industrial Land' | 'Other';
  category?: 'Residential' | 'Commercial' | 'Other';
  subcategory?: string;
  bedrooms?: number;
  bathrooms?: number;
  area: string; // e.g. "1,800 sqft"
  areaSqFt?: number;
  areaSqYard?: number;
  areaAcre?: number;
  areaHectare?: number;
  images: string[];
  status: 'Available' | 'Under Offer' | 'Sold' | 'Delisted';
  customCommissionPercentage: number; // For the listing transaction
  listedByUserId: string;
  builderId?: string;
  isSharedInventory: boolean; // Accessible to and shareable by other brokers/agents
  amenities: string[];
  targetReferralLevel?: number; // Multi-level restriction
  createdAt?: string;
  delistAt?: string; // ISO string target for automatic delisting
  delistDuration?: '1_week' | '2_weeks' | '3_weeks' | 'never';
  latitude?: number;
  longitude?: number;
  visibility?: 'global' | 'city' | 'network';
  visibilityCity?: string;
  visibilityNetworkId?: string;
  isLandParcelForDeveloper?: boolean;
  listingCategory?: 'Free' | 'Featured' | 'Verified' | 'Urgent Sale';
  listingType?: 'Sale' | 'Rent';
  postedBy?: 'Owner' | 'Dealer' | 'Builder' | 'Developer';
  floorPlan?: string;
}

export interface Appointment {
  id: string;
  propertyId: string;
  propertyName: string;
  brokerId: string;
  brokerName: string;
  clientName: string;
  clientPhone: string;
  dateTime: string;
  type: 'Site Visit' | 'Negotiation' | 'Initial Meet' | 'Closing';
  status: 'Scheduled' | 'Completed' | 'Cancelled';
  notes?: string;
}

export interface Inquiry {
  id: string;
  propertyId?: string;
  propertyName?: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  budget?: number;
  status: 'New' | 'Assigned' | 'In Progress' | 'Converted' | 'Lost';
  assignedToAgentId: string;
  assignedToAgentName: string;
  message: string;
  timestamp: string;
  priority: 'Low' | 'Medium' | 'High';
  postedByUserId?: string; // Sponsoring or posting agent/broker
  postedByUserName?: string; // Sponsoring or posting agent/broker name
  leadSource?: 'Facebook' | 'Instagram' | 'Twitter (X)' | 'WhatsApp' | 'Website' | 'Outside Link';
  campaignName?: string;
  importedViaAPI?: boolean;
}

export interface ReferralNode {
  userId: string;
  name: string;
  role: UserRole;
  level: number; // 1 to 5
  earnedFrom: number;
  joinedDate: string;
  avatar: string;
  downlineCount: number;
}

export interface Transaction {
  id: string;
  propertyId: string;
  propertyName: string;
  amount: number;
  dealDate: string;
  agentId: string;
  agentName: string;
  brokerCommission: number; // Main Broker commission
  referralCommissions: { level: number; userId: string; name: string; amount: number }[];
  listingCategory?: 'Free' | 'Featured' | 'Verified' | 'Urgent Sale';
  smartCommissionRate?: number;
  isCalculatedBySmartRules?: boolean;
}

export interface RealtimeNotification {
  id: string;
  title: string;
  message: string;
  type: 'Inquiry' | 'Referral' | 'Appointment' | 'Commission' | 'System';
  timestamp: string;
  isRead: boolean;
  actionUrl?: string;
  meta?: any;
}

export interface HistoricalStat {
  month: string;
  deals: number;
  revenue: number;
  referralPayouts: number;
  leadsConverted: number;
}

export interface ProjectInvestmentPledge {
  id: string;
  investorId: string;
  investorName: string;
  amountPledged: number; // in INR (₹)
  timestamp: string;
}

export interface ProjectPool {
  id: string;
  title: string;
  projectType: 'Land holding' | 'plotting' | 'Hi rise' | 'Commercial' | 'medium term asset holding (2-3) years';
  description: string;
  location: string;
  roi: number; // annual ROI percentage
  returnsOption: 'Assured Returns' | 'Equity' | 'Both';
  isBackedByCollateral?: boolean; // whether investment is backed by collateral
  fundingRequirement: number; // default 50,000,000 (5 Crore)
  pledges: ProjectInvestmentPledge[];
}

export interface OngoingProject {
  id: string;
  postedByUserId: string;
  postedByUserName: string;
  postedByUserRole: string;
  title: string;
  projectType: 'plotting' | 'Hi rise' | 'Commercial' | 'Land holding' | 'medium term asset holding (2-3) years';
  description: string;
  location: string;
  isApproved: boolean;
  totalLandArea: string;
  totalOpenArea: string;
  inventoryCountForSale: number;
  inventorySqFtForSale: number;
  exclusivePrice: number;
  isOwner: boolean;
  createdAt: string;
}
