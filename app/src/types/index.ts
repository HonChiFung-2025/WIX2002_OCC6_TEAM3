export type UserRole = 'student' | 'stall_owner' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  stallId?: string;
  matricNo?: string;
  phone?: string;
}

export interface Stall {
  id: string;
  ownerId: string;
  name: string;
  location: string;
  building: string;
  closingTime: string; // e.g. "20:30"
  pickupInstructions: string;
  approved: boolean;
  avatar: string;
  category: string;
  rating: number;
  reviewCount: number;
  contactNumber: string;
}

export type ListingStatus = 'active' | 'sold_out' | 'expired' | 'cancelled';

export interface Listing {
  id: string;
  stallId: string;
  stallName: string;
  stallLocation: string;
  item: string;
  description: string;
  category: 'Rice & Noodle' | 'Bakery & Pastry' | 'Western & Snacks' | 'Beverages & Desserts';
  dietaryTags: ('Halal' | 'Vegetarian' | 'Vegan' | 'No Beef')[];
  originalPrice: number;
  discountedPrice: number;
  quantityTotal: number;
  quantityLeft: number;
  pickupWindowStart: string; // ISO string
  pickupWindowEnd: string;   // ISO string
  status: ListingStatus;
  photo: string;
  createdAt: string;
}

export type ReservationStatus = 'reserved' | 'picked_up' | 'cancelled' | 'expired';

export interface ReservationFeedback {
  rating: number; // 1-5
  comment: string;
  createdAt: string;
}

export interface Reservation {
  id: string;
  listingId: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  stallId: string;
  stallName: string;
  stallLocation: string;
  item: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  code: string; // e.g. "CB-4892"
  status: ReservationStatus;
  pickupDeadline: string; // ISO string
  createdAt: string;
  pickedUpAt?: string;
  feedback?: ReservationFeedback;
}

export interface ImpactStats {
  mealsRescued: number;
  totalMoneySaved: number;
  totalOriginalValue: number;
  foodWasteKg: number;
  carbonSavedKg: number;
  claimRate: number; // percentage, e.g. 84.5%
  activeStallsCount: number;
}
