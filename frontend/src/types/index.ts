// Product Types
export interface Product {
  _id: string;
  name: string;
  description: string;
  price: number;
  comparePrice?: number;
  category: Category;
  brand: 'Nouve Life' | 'KABOORA' | 'أخرى';
  images: ProductImage[];
  stock: number;
  sku: string;
  featured: boolean;
  active: boolean;
  tags: string[];
  attributes: ProductAttribute[];
  ratings: {
    average: number;
    count: number;
  };
  views: number;
  salesCount: number;
  discountPercentage?: number;
  inStock: boolean;
}

export interface ProductImage {
  url: string;
  alt?: string;
  isMain: boolean;
}

export interface ProductAttribute {
  name: string;
  value: string;
}

// Category Types
export interface Category {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  image?: string;
  icon?: string;
  order: number;
  active: boolean;
}

// Order Types
export interface Order {
  _id: string;
  orderNumber: string;
  customer: {
    name: string;
    phone: string;
    address: string;
    notes?: string;
  };
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
  paymentMethod: 'cash' | 'electronic';
  paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded';
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'returned';
  statusHistory: StatusHistoryItem[];
  trackingNumber?: string;
  createdAt: string;
  deliveredAt?: string;
}

export interface OrderItem {
  product: string | Product;
  name: string;
  price: number;
  quantity: number;
  image?: string;
}

export interface StatusHistoryItem {
  status: string;
  note: string;
  date: string;
  updatedBy: string;
}

// Cart Types
export interface CartItem {
  product: Product;
  quantity: number;
}

// Blog Types
export interface BlogPost {
  _id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  image?: string;
  category: string;
  author: string;
  tags: string[];
  featured: boolean;
  published: boolean;
  publishedAt?: string;
  views: number;
  likes: number;
  createdAt: string;
}

// Settings Types
export interface Settings {
  storeName: string;
  storeDescription: string;
  storePhone: string;
  storeEmail: string;
  storeAddress: string;
  workHours: string;
  deliveryFee: number;
  freeDeliveryThreshold: number;
  instagramUrl: string;
  facebookUrl?: string;
  whatsappNumber?: string;
  metaTitle: string;
  metaDescription: string;
  happyCustomers: number;
  customerRating: number;
  warrantyDays: number;
  deliveryTime: string;
}

// Admin Types
export interface Admin {
  _id: string;
  username: string;
  name: string;
  email?: string;
  role: 'admin' | 'manager' | 'editor';
  permissions: string[];
  lastLogin?: string;
}

// Auth Types
export interface LoginCredentials {
  username: string;
  password: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  data: {
    token: string;
    admin: Admin;
  };
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface PaginatedResponse<T> {
  products?: T[];
  orders?: T[];
  posts?: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

// Stats Types
export interface DashboardStats {
  orders: {
    total: number;
    today: number;
    thisMonth: number;
    lastMonth: number;
    growth: number;
    byStatus: Record<string, number>;
  };
  revenue: {
    total: number;
    thisMonth: number;
  };
  products: {
    total: number;
    active: number;
    lowStock: number;
  };
}
