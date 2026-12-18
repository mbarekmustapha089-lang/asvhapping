export interface ProductColor {
  id: string;
  name: string;
  hex: string;
  borderHex: string;
  textColor: string;
  accentHex: string;
}

export interface ProductSize {
  size: string;
  available: boolean;
  stockNote?: string;
  price?: number;
  isKids?: boolean;
}

export interface CustomizationOptions {
  includeClubLogo: boolean;
  includeBackClubName: boolean;
  playerName: string;
  playerNumber: string;
  initials: string;
}

export interface Product {
  id: string;
  name: string;
  tagline: string;
  sku: string;
  brand: string;
  imageUrl?: string;
  fallbackImageUrl?: string;
  imageFilename?: string;
  productType?: 'tshirt' | 'polo' | 'hoodie' | 'sweatshirt' | 'bag' | 'pants' | 'shorts' | 'quarterzip' | 'tanktop' | 'jacket' | 'backpack' | 'baselayer' | 'socks';
  clubName: string;
  clubAbbr: string;
  clubCity: string;
  price: number;
  originalPrice?: number;
  adultPrice?: number;
  kidsPrice?: number;
  initialsInclusive?: boolean;
  colors: ProductColor[];
  sizes: ProductSize[];
  category: string;
  gender: string;
  description: string;
  bulletPoints: string[];
  specs: {
    material: string;
    fit: string;
    weight: string;
    origin: string;
    care: string[];
  };
  deliveryInfo: {
    estimatedDays: string;
    pickupAvailable: boolean;
    pickupLocation: string;
    pickupTimes: string;
  };
}

export interface CartItem {
  id: string;
  productId: string;
  productName: string;
  productImageUrl?: string;
  selectedColor: ProductColor;
  selectedSize: string;
  customization: CustomizationOptions;
  unitPrice: number;
  quantity: number;
  customizationFee: number;
}

export type OrderStatus = 'neu' | 'in_bearbeitung' | 'bereit' | 'abgeschlossen' | 'storniert';

export interface OrderRecord {
  orderId: string;
  timestamp: string;
  items: CartItem[];
  grandTotal: number;
  deliveryMethod: 'pickup' | 'shipping';
  paymentMethod: string;
  cardLast4?: string;
  cardHolder?: string;
  status?: OrderStatus;
  notes?: string;
  customerEmail?: string;
  settlementAccount?: {
    accountHolder: string;
    iban: string;
    notificationEmail: string;
    status: string;
  };
}

export interface StoreSettings {
  clubName: string;
  shortName: string;
  city: string;
  homeGround: string;
  currentBatchDeadline: string;
  pickupPoint: string;
  pickupTimes: string;
  partnerBrand: string;
  notificationEmail: string;
  accountHolder: string;
  iban: string;
  adminPin: string;
  announcementText: string;
  showAnnouncement: boolean;
}

