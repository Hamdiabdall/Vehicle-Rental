// User roles
export enum UserRole {
  CLIENT = 'CLIENT',
  EMPLOYEE = 'EMPLOYEE',
  ADMIN = 'ADMIN'
}

// Reservation status
export enum ReservationStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  CANCELLED = 'CANCELLED',
  COMPLETED = 'COMPLETED'
}

export enum VehicleStatus {
  AVAILABLE = 'AVAILABLE',
  RESERVED = 'RESERVED',
  IN_USE = 'IN_USE',
  MAINTENANCE = 'MAINTENANCE'
}

export enum VehicleStatus {
  AVAILABLE = 'AVAILABLE',
  RESERVED = 'RESERVED',
  IN_USE = 'IN_USE',
  MAINTENANCE = 'MAINTENANCE'
}

// User types
export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  role: UserRole;
  isActive: boolean;
  emailVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

// Vehicle types
export interface VehicleImage {
  id: string;
  url: string;
  altText?: string;
  isPrimary: boolean;
  createdAt: string;
}

export interface Vehicle {
  id: string;
  brand: string;
  model: string;
  year: number;
  color: string;
  licensePlate: string;
  vin: string;
  pricePerDay: number;
  status: VehicleStatus;
  mileage: number;
  fuelType: string;
  transmission: string;
  seats: number;
  description?: string;
  features?: string[];
  createdAt: string;
  updatedAt: string;
  images?: VehicleImage[];
}

// Reservation types
export interface Reservation {
  id: string;
  startDate: string;
  endDate: string;
  totalPrice: number;
  status: ReservationStatus;
  notes?: string;
  pickupLocation?: string;
  returnLocation?: string;
  createdAt: string;
  updatedAt: string;
  userId: string;
  vehicleId: string;
  validatedById?: string;
  user?: User;
  vehicle?: Vehicle;
  validatedBy?: User;
  payment?: Payment;
}

// Payment types
export interface Payment {
  id: string;
  amount: number;
  method: string;
  transactionId?: string;
  status: string;
  paidAt?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  reservationId: string;
  processedById?: string;
  reservation?: Reservation;
  processedBy?: User;
}

// Statistics types
export interface Statistics {
  users: {
    total: number;
    clients: number;
    employees: number;
    admins: number;
  };
  vehicles: {
    total: number;
    available: number;
  };
  reservations: {
    total: number;
    pending: number;
    confirmed: number;
    cancelled: number;
    completed: number;
  };
  payments: {
    total: number;
    completed: number;
    revenue: number;
  };
}

// Auth types
export interface LoginDto {
  email: string;
  password: string;
}

export interface RegisterDto {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
}

export interface VerifyOtpDto {
  email: string;
  otpCode: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}

// API Response types
export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

// Filter types
export interface VehicleFilterDto {
  page?: number;
  limit?: number;
  brand?: string;
  model?: string;
  color?: string;
  fuelType?: string;
  transmission?: string;
  minSeats?: number;
  maxSeats?: number;
  minPrice?: number;
  maxPrice?: number;
  status?: VehicleStatus | string;
}

export interface ReservationFilterDto {
  page?: number;
  limit?: number;
  status?: ReservationStatus;
  vehicleId?: string;
  userId?: string;
  startDate?: string;
  endDate?: string;
}
