export interface Room {
  id: string;
  number: string;
  type: 'Phòng Deluxe Suite' | 'Phòng Tiêu chuẩn' | 'Phòng Tiêu chuẩn 2 Giường' | 'Phòng Deluxe Giường Đôi' | 'Phòng Gia đình' | 'Phòng Tổng thống' | 'Phòng Deluxe Đơn' | 'Phòng Deluxe Đôi';
  status: 'Trống' | 'Đang ở' | 'Đã đặt' | 'Bảo trì' | 'VIP';
  price: number;
  floor: number;
}

export interface Booking {
  id: string;
  guestName: string;
  guestId: string;
  guestPhoto?: string;
  roomNumber: string;
  roomType: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  guests: number;
  status: 'Thành công' | 'Chờ thanh toán' | 'Đã hủy';
  source: 'Booking.com' | 'Direct' | 'Agoda' | 'Expedia' | 'Walk-in';
  isGroup?: boolean;
  total: number;
  specialRequests?: string;
}

export interface Guest {
  id: string;
  name: string;
  phone: string;
  idCard: string;
  email: string;
  type: 'Regular' | 'VIP' | 'VVIP';
  lastVisit: string;
  lastRoom: string;
  totalSpent: number;
}

export interface Staff {
  id: string;
  name: string;
  role: string;
  shift: string;
  checkIn: string;
  checkOut: string;
  status: 'Hoàn thành' | 'Đang trực' | 'Muộn';
}

export interface Service {
  id: string;
  name: string;
  description: string;
  price: number;
  unit: string;
  category: 'Dịch vụ' | 'Tiêu hao' | 'Phụ thu' | 'Bảo trì' | 'Ẩm thực' | 'Giặt ủi' | 'Spa';
  isPopular?: boolean;
  status: 'Đang hoạt động' | 'Tạm ngưng';
  inventory?: number;
  image?: string;
  salesCount?: number;
}

export interface InvoiceItem {
  id: string;
  name: string;
  description?: string;
  quantity: number;
  price: number;
  amount: number;
  category: 'Room' | 'Service' | 'F&B' | 'Extra' | 'Discount';
  timestamp: string;
}

export interface Payment {
  id: string;
  amount: number;
  method: 'Cash' | 'Card' | 'Transfer' | 'Deposit';
  timestamp: string;
  reference?: string;
}

export interface AuditLog {
  id: string;
  action: string;
  user: string;
  timestamp: string;
  details?: string;
}

export interface Invoice {
  id: string;
  bookingId: string;
  guestId: string;
  guestName: string;
  roomNumber: string;
  status: 'Pending' | 'Paid' | 'Partially Paid' | 'Cancelled';
  items: InvoiceItem[];
  payments: Payment[];
  auditLogs: AuditLog[];
  subtotal: number;
  tax: number;
  serviceCharge: number;
  discount: number;
  total: number;
  remainingAmount: number;
  createdAt: string;
  paidAt?: string;
}
