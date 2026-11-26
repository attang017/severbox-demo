export type District = 'Все' | 'Центр' | 'Ягры' | 'Квартал' | 'Заозёрный' | 'Старый город';

export type BoxCategory = 'Все' | 'Выпечка' | 'Кофейня' | 'Кулинария' | 'Десерты';

export interface UserAccount {
  id: string;
  name: string;
  phone: string;
  avatarInitials: string;
  isVkDemo?: boolean;
  createdAt: string;
}

export interface CityInfo {
  id: string;
  name: string;
  region: string;
  available: boolean;
}

export interface FoodBoxItem {
  id: string;
  venueName: string;
  venueType: string;
  category: Exclude<BoxCategory, 'Все'>;
  district: Exclude<District, 'Все'>;
  address: string;
  walkTime: string;
  rating: number;
  reviewsCount: number;
  boxTitle: string;
  description: string;
  possibleItems: string[];
  originalPrice: number;
  discountPrice: number;
  emergencyDiscountActive?: boolean;
  emergencyDiscountNote?: string;
  remaining: number;
  pickupWindow: string;
  accentGradient: string;
  bannerImage: string;
  logoImage: string;
  coords: [number, number]; // [lat, lng] in Severodvinsk
  weightKg: number;
}

export interface Order {
  id: string;
  boxId: string;
  venueName: string;
  address: string;
  boxTitle: string;
  logoImage: string;
  quantity: number;
  totalPrice: number;
  originalTotalPrice: number;
  pickupWindow: string;
  pickupCode: string;
  qrPayload: string;
  status: 'active' | 'completed';
  createdAt: string;
  weightKg: number;
}
