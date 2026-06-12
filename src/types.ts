export interface Product {
  id: string;
  title: string;
  category: string;
  price: number;
  originalPrice: number;
  condition: "Excellent" | "Good" | "Fair";
  location: string;
  brand: string;
  exchangeAvailable: boolean;
  rewardPoints: number;
  sellerName: string;
  sellerRating: number;
  isVerified: boolean;
  image: string;
  description: string;
  dateAdded: string;
  status: "active" | "sold" | "exchanged";
  size?: string;
  material?: string;
  gender?: string;
  authenticityVerified?: boolean;
  serialNumber?: string;
  isValidated?: boolean;
  validationScore?: number;
  passportToken?: string;
  validationReport?: any;
}

export interface UserProfile {
  name: string;
  email: string;
  rewardPoints: number;
  walletBalance: number;
  claimedDaily: boolean;
  lastDailyClaim: string;
  tier: "Bronze" | "Silver" | "Gold" | "Platinum" | "Diamond";
  referrals: number;
}

export interface ExchangeRequest {
  id: string;
  senderProductId: string;
  senderProductName: string;
  senderProductImage: string;
  receiverProductId: string;
  receiverProductName: string;
  receiverProductImage: string;
  receiverSellerName: string;
  offeredCashOffset: number;
  status: "Pending" | "Accepted" | "Countered" | "Declined" | "Completed";
  dateCreated: string;
  messages: Array<{
    sender: string;
    text: string;
    timestamp: string;
  }>;
}

export interface ChatMessage {
  id: string;
  productId: string;
  productTitle: string;
  sellerName: string;
  messages: Array<{
    sender: "You" | "Seller" | "Buyer";
    text: string;
    timestamp: string;
  }>;
  lastMessageAt: string;
}

export interface ActivityItem {
  id: string;
  user: string;
  action: string;
  product: string;
  timestamp: string;
  pointsEarned?: number;
}

export interface AdminStats {
  totalProducts: number;
  activeProducts: number;
  exchangedProducts: number;
  totalExchanges: number;
  currentUserPoints: number;
  walletValue: number;
  categoriesCount: Record<string, number>;
}

export interface AdminUser {
  name: string;
  email: string;
  role: string;
  points: number;
  tier: string;
  trustScore: string;
}

export interface AdminLog {
  id: string;
  type: string;
  message: string;
  time: string;
}
