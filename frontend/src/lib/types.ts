export interface User {
  _id: string;
  name: string;
  email: string;
  role: 'student' | 'advertiser' | 'admin';
  phone?: string;
  avatar?: string;
  bio?: string;
  plan: 'basic' | 'standard' | 'premium';
  planExpiresAt?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Listing {
  _id: string;
  title: string;
  description: string;
  price: number;
  location: {
    address: string;
    city: string;
    state?: string;
    country: string;
    coordinates?: { lat: number; lng: number };
  };
  images: { url: string; publicId?: string }[];
  amenities: string[];
  propertyType: string;
  capacity: number;
  advertiser: User | string;
  status: 'pending' | 'approved' | 'rejected';
  rejectionReason?: string;
  plan: 'basic' | 'standard' | 'premium';
  isFeatured: boolean;
  planExpiresAt?: string;
  views: number;
  inquiries: number;
  isAvailable: boolean;
  averageRating?: number;
  numReviews?: number;
  reviews?: Review[];
  isFavorited?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Review {
  _id: string;
  user: User | string;
  listing: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Message {
  _id: string;
  sender: User | string;
  receiver: User | string;
  listing?: Listing | string;
  content: string;
  isRead: boolean;
  createdAt: string;
}

export interface Conversation {
  user: User;
  lastMessage: Message;
  unreadCount: number;
}

export interface Transaction {
  _id: string;
  user: User | string;
  listing?: Listing | string;
  plan: string;
  amount: number;
  currency: string;
  paymentStatus: 'pending' | 'succeeded' | 'failed' | 'refunded';
  stripeSessionId?: string;
  transactionDate: string;
  expiresAt?: string;
  createdAt: string;
}

export interface Plan {
  id: string;
  name: string;
  price: number;
  maxListings: number;
  featured: boolean;
  priority: number;
  duration: number | null;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export interface DashboardStats {
  users: { total: number; students: number; advertisers: number };
  listings: { total: number; pending: number; approved: number; rejected: number };
  revenue: {
    total: number;
    transactions: number;
    byPlan: { _id: string; revenue: number; count: number }[];
  };
  engagement: { reviews: number; messages: number };
  recentUsers: User[];
}
