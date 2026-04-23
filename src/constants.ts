import { Room, Booking, Guest, Staff, Service, Invoice } from './types';

export const MOCK_ROOMS: Room[] = [
  { id: '1', number: '301', type: 'Phòng Deluxe Suite', status: 'Trống', price: 1250000, floor: 3 },
  { id: '2', number: '302', type: 'Phòng Deluxe Suite', status: 'Đang ở', price: 1250000, floor: 3 },
  { id: '3', number: '303', type: 'Phòng Deluxe Suite', status: 'VIP', price: 1500000, floor: 3 },
  { id: '4', number: '304', type: 'Phòng Deluxe Suite', status: 'Đã đặt', price: 1250000, floor: 3 },
  { id: '5', number: '305', type: 'Phòng Deluxe Suite', status: 'Bảo trì', price: 1250000, floor: 3 },
  { id: '6', number: '306', type: 'Phòng Deluxe Suite', status: 'Trống', price: 1250000, floor: 3 },
  { id: '7', number: '307', type: 'Phòng Deluxe Suite', status: 'Đang ở', price: 1250000, floor: 3 },
  { id: '8', number: '308', type: 'Phòng Deluxe Suite', status: 'Trống', price: 1250000, floor: 3 },
  { id: '9', number: '201', type: 'Phòng Tiêu chuẩn', status: 'Đang ở', price: 750000, floor: 2 },
  { id: '10', number: '202', type: 'Phòng Tiêu chuẩn', status: 'Trống', price: 750000, floor: 2 },
  { id: '11', number: '203', type: 'Phòng Tiêu chuẩn', status: 'Đã đặt', price: 750000, floor: 2 },
  { id: '12', number: '204', type: 'Phòng Tiêu chuẩn', status: 'Đã đặt', price: 750000, floor: 2 },
  { id: '13', number: '205', type: 'Phòng Tiêu chuẩn', status: 'Trống', price: 750000, floor: 2 },
  { id: '14', number: '206', type: 'Phòng Tiêu chuẩn', status: 'Trống', price: 750000, floor: 2 },
  { id: '15', number: '207', type: 'Phòng Tiêu chuẩn', status: 'Đang ở', price: 750000, floor: 2 },
  { id: '16', number: '208', type: 'Phòng Tiêu chuẩn', status: 'Trống', price: 750000, floor: 2 },
];

export const MOCK_BOOKINGS: Booking[] = [
  {
    id: 'BK-8821',
    guestName: 'Lê Văn Mạnh',
    guestId: 'LM',
    guestPhoto: 'https://picsum.photos/seed/m1/100/100',
    roomNumber: '101',
    roomType: 'Phòng Tiêu chuẩn 2 Giường',
    checkIn: '24/11/2025',
    checkOut: '26/11/2025',
    nights: 2,
    guests: 2,
    status: 'Thành công',
    source: 'Booking.com',
    total: 2400000,
    specialRequests: 'Tầng cao, phòng yên tĩnh',
  },
  {
    id: 'BK-8822',
    guestName: 'Hoàng Phương',
    guestId: 'HP',
    guestPhoto: 'https://picsum.photos/seed/w2/100/100',
    roomNumber: '201',
    roomType: 'Phòng Deluxe Giường Đôi',
    checkIn: '15/01/2026',
    checkOut: '18/01/2026',
    nights: 3,
    guests: 1,
    status: 'Chờ thanh toán',
    source: 'Direct',
    total: 4200000,
    isGroup: true,
  },
  {
    id: 'BK-8823',
    guestName: 'Trương Ngọc',
    guestId: 'TN',
    guestPhoto: 'https://picsum.photos/seed/w1/100/100',
    roomNumber: '102',
    roomType: 'Phòng Gia đình',
    checkIn: '16/01/2026',
    checkOut: '17/01/2026',
    nights: 1,
    guests: 4,
    status: 'Thành công',
    source: 'Agoda',
    total: 3800000,
  },
  {
    id: 'BK-8824',
    guestName: 'David Miller',
    guestId: 'DM',
    guestPhoto: 'https://picsum.photos/seed/m2/100/100',
    roomNumber: '301',
    roomType: 'Phòng Deluxe Suite',
    checkIn: '17/01/2026',
    checkOut: '20/01/2026',
    nights: 3,
    guests: 2,
    status: 'Thành công',
    source: 'Expedia',
    total: 7500000,
    specialRequests: 'Late check-out request',
  },
  {
    id: 'BK-8825',
    guestName: 'Phạm Hồng Quân',
    guestId: 'PQ',
    guestPhoto: 'https://picsum.photos/seed/m3/100/100',
    roomNumber: '202',
    roomType: 'Phòng Tiêu chuẩn',
    checkIn: '18/01/2026',
    checkOut: '19/01/2026',
    nights: 1,
    guests: 1,
    status: 'Chờ thanh toán',
    source: 'Walk-in',
    total: 850000,
  }
];

export const MOCK_GUESTS: Guest[] = [
  {
    id: 'KH-8821',
    name: 'Lê Minh Tuấn',
    phone: '090 982 7712',
    idCard: '079192004512',
    email: 'tuan.le@gmail.com',
    type: 'VVIP',
    lastVisit: '12/05/2024',
    lastRoom: 'P.402 • Deluxe',
    totalSpent: 24500000,
  },
  {
    id: 'KH-8822',
    name: 'Phan Thị Mai',
    phone: '091 556 1234',
    idCard: '036201008812',
    email: 'mai.phan@gmail.com',
    type: 'VIP',
    lastVisit: '08/05/2024',
    lastRoom: 'P.101 • Standard',
    totalSpent: 12800000,
  },
  {
    id: 'KH-8823',
    name: 'Trần Hoàng Long',
    phone: '094 222 5678',
    idCard: '012304009981',
    email: 'long.tran@gmail.com',
    type: 'Regular',
    lastVisit: '01/05/2024',
    lastRoom: 'P.505 • Suite',
    totalSpent: 5400000,
  },
];

export const MOCK_STAFF: Staff[] = [
  { id: '1', name: 'Trần Hoàng', role: 'Lễ tân trưởng', shift: 'Ca Sáng', checkIn: '06:02 AM', checkOut: '14:05 PM', status: 'Hoàn thành' },
  { id: '2', name: 'Lê Minh Anh', role: 'Nhân viên Buồng phòng', shift: 'Ca Chiều', checkIn: '13:55 PM', checkOut: '--:--', status: 'Đang trực' },
  { id: '3', name: 'Nguyễn Quốc Tuấn', role: 'Đội trưởng Bảo vệ', shift: 'Ca Chiều', checkIn: '14:15 PM', checkOut: '--:--', status: 'Muộn' },
  { id: '4', name: 'Phạm Thanh Thảo', role: 'Quản lý Nhà hàng', shift: 'Ca Sáng', checkIn: '07:30 AM', checkOut: '15:30 PM', status: 'Hoàn thành' },
  { id: '5', name: 'Vũ Đức Huy', role: 'Kỹ thuật viên', shift: 'Ca Đêm', checkIn: '22:00 PM', checkOut: '--:--', status: 'Đang trực' },
  { id: '6', name: 'Đặng Thu Hà', role: 'Nhân viên Spa', shift: 'Ca Sáng', checkIn: '08:45 AM', checkOut: '17:00 PM', status: 'Hoàn thành' },
  { id: '7', name: 'Trương Gia Bình', role: 'Bếp trưởng', shift: 'Ca Chiều', checkIn: '14:00 PM', checkOut: '--:--', status: 'Đang trực' },
  { id: '8', name: 'Lý Tiểu Long', role: 'Nhân viên Hành lý', shift: 'Ca Sáng', checkIn: '06:00 AM', checkOut: '14:00 PM', status: 'Hoàn thành' },
];

export const MOCK_SERVICES: Service[] = [
  // Dịch vụ tổng hợp
  { id: '18', name: 'Dọn phòng theo yêu cầu', description: 'Thay ga trải giường, dọn dẹp vệ sinh và khử khuẩn chuyên sâu', price: 150000, unit: 'Lượt', category: 'Dịch vụ', status: 'Đang hoạt động', isPopular: true, salesCount: 300 },
  { id: '19', name: 'Đưa đón sân bay (4 chỗ)', description: 'Xe đưa đón tận nơi từ sân bay về khách sạn và ngược lại', price: 350000, unit: 'Chuyến', category: 'Dịch vụ', status: 'Đang hoạt động', salesCount: 150 },
  { id: '20', name: 'Thuê xe máy', description: 'Xe tay ga hoặc xe số đời mới, bao gồm mũ bảo hiểm', price: 150000, unit: 'Ngày', category: 'Dịch vụ', status: 'Đang hoạt động', salesCount: 220 },
  { id: '21', name: 'Tour tham quan thành phố', description: 'Khám phá các điểm du lịch nổi tiếng với hướng dẫn viên', price: 850000, unit: 'Người', category: 'Dịch vụ', status: 'Tạm ngưng', salesCount: 45 },

  // Ẩm thực
  { id: '1', name: 'Phở bò Wagyu', description: 'Phở bò thượng hạng với thịt bò Wagyu, nước dùng hầm 24h', price: 250000, unit: 'Tô', category: 'Ẩm thực', status: 'Đang hoạt động', isPopular: true, salesCount: 85 },
  { id: '2', name: 'Bánh mì kẹp thịt', description: 'Bánh mì giòn tan với nhân thịt nướng, pate và rau củ', price: 65000, unit: 'Cái', category: 'Ẩm thực', status: 'Đang hoạt động', salesCount: 120 },
  { id: '3', name: 'Cà phê muối', description: 'Cà phê đặc sản với lớp kem muối béo ngậy', price: 45000, unit: 'Ly', category: 'Ẩm thực', status: 'Đang hoạt động', isPopular: true, salesCount: 200 },
  { id: '4', name: 'Combo Ăn sáng Việt', description: 'Gồm phở/bún, trà đá và trái cây tráng miệng', price: 120000, unit: 'Set', category: 'Ẩm thực', status: 'Đang hoạt động', salesCount: 65 },
  
  // Tiêu hao
  { id: '5', name: 'Bàn chải & Kem đánh răng', description: 'Bộ vệ sinh cá nhân cao cấp', price: 15000, unit: 'Bộ', category: 'Tiêu hao', status: 'Đang hoạt động', inventory: 150 },
  { id: '6', name: 'Dầu gội & Sữa tắm (Mini)', description: 'Chai 30ml chiết xuất thảo mộc', price: 25000, unit: 'Cặp', category: 'Tiêu hao', status: 'Đang hoạt động', inventory: 8 },
  { id: '7', name: 'Dép đi trong phòng', description: 'Dép vải dùng một lần, mềm mại', price: 30000, unit: 'Đôi', category: 'Tiêu hao', status: 'Đang hoạt động', inventory: 45 },
  { id: '8', name: 'Nước suối Aquafina 500ml', description: 'Nước uống đóng chai', price: 20000, unit: 'Chai', category: 'Tiêu hao', status: 'Đang hoạt động', inventory: 300 },

  // Spa
  { id: '9', name: 'Massage toàn thân đá nóng', description: 'Thư giãn sâu với đá nóng núi lửa trong 60 phút', price: 550000, unit: 'Gói', category: 'Spa', status: 'Đang hoạt động', isPopular: true, salesCount: 45 },
  { id: '10', name: 'Xông hơi thảo dược', description: 'Giải độc cơ thể với các loại lá xông truyền thống', price: 200000, unit: 'Lượt', category: 'Spa', status: 'Đang hoạt động', salesCount: 30 },
  { id: '11', name: 'Chăm sóc da mặt cơ bản', description: 'Làm sạch và dưỡng ẩm sâu cho da', price: 350000, unit: 'Gói', category: 'Spa', status: 'Tạm ngưng', salesCount: 15 },

  // Giặt ủi
  { id: '12', name: 'Giặt sấy (Quần/Áo)', description: 'Giặt sạch và sấy khô, gấp gọn', price: 35000, unit: 'Cái', category: 'Giặt ủi', status: 'Đang hoạt động', salesCount: 90 },
  { id: '13', name: 'Ủi hơi nước', description: 'Ủi phẳng bằng bàn là hơi nước chuyên dụng', price: 20000, unit: 'Cái', category: 'Giặt ủi', status: 'Đang hoạt động', salesCount: 40 },
  { id: '14', name: 'Giặt hấp Vest/Váy cưới', description: 'Quy trình giặt khô chuyên nghiệp cho đồ cao cấp', price: 150000, unit: 'Bộ', category: 'Giặt ủi', status: 'Đang hoạt động', salesCount: 12 },

  // Phụ thu
  { id: '15', name: 'Check-in sớm (Trước 10:00)', description: 'Phụ phí nhận phòng trước giờ quy định', price: 300000, unit: 'Lần', category: 'Phụ thu', status: 'Đang hoạt động', salesCount: 25 },
  { id: '16', name: 'Thêm người lớn', description: 'Phụ phí cho người lớn thứ 3 trong phòng', price: 200000, unit: 'Người', category: 'Phụ thu', status: 'Đang hoạt động', salesCount: 50 },
  { id: '17', name: 'Hỏng hóc/Mất mát đồ dùng', description: 'Phụ phí đền bù dựa trên giá trị tài sản', price: 0, unit: 'Tùy chỉnh', category: 'Phụ thu', status: 'Đang hoạt động', salesCount: 5 },
];

export const MOCK_INVOICES: Invoice[] = [
  {
    id: 'INV-1001',
    bookingId: 'BK-8821',
    guestId: 'KH-8821',
    guestName: 'Lê Minh Tuấn',
    roomNumber: 'P.402',
    status: 'Pending',
    createdAt: '2025-11-20T10:00:00Z',
    items: [
      { id: '1', name: 'Phòng Deluxe Suite (2 đêm)', quantity: 2, price: 1250000, amount: 2500000, category: 'Room', timestamp: '2025-11-20T10:00:00Z' },
      { id: '2', name: 'Ăn tối tại phòng', quantity: 1, price: 450000, amount: 450000, category: 'F&B', timestamp: '2025-11-21T19:00:00Z' },
      { id: '3', name: 'Giặt sấy', quantity: 3, price: 35000, amount: 105000, category: 'Service', timestamp: '2025-11-21T09:00:00Z' },
      { id: '4', name: 'Phụ thu Check-in sớm', quantity: 1, price: 300000, amount: 300000, category: 'Extra', timestamp: '2025-11-20T08:00:00Z' },
    ],
    payments: [
      { id: 'p1', amount: 500000, method: 'Deposit', timestamp: '2025-11-15T10:00:00Z', reference: 'Cọc trước' }
    ],
    auditLogs: [
      { id: 'a1', action: 'Tạo hóa đơn', user: 'Lễ tân Trần Hoàng', timestamp: '2025-11-20T10:00:00Z' },
      { id: 'a2', action: 'Ghi nhận đặt cọc', user: 'Hệ thống', timestamp: '2025-11-15T10:00:00Z' }
    ],
    subtotal: 3355000,
    tax: 335500,
    serviceCharge: 167750,
    discount: 200000,
    total: 3658250,
    remainingAmount: 3158250,
  },
  {
    id: 'INV-1002',
    bookingId: 'BK-8822',
    guestId: 'KH-8822',
    guestName: 'Phan Thị Mai',
    roomNumber: 'P.101',
    status: 'Paid',
    createdAt: '2025-11-18T14:00:00Z',
    paidAt: '2025-11-19T10:00:00Z',
    items: [
      { id: '1', name: 'Phòng Tiêu chuẩn (1 đêm)', quantity: 1, price: 750000, amount: 750000, category: 'Room', timestamp: '2025-11-18T14:00:00Z' },
    ],
    payments: [
      { id: 'p1', amount: 825000, method: 'Card', timestamp: '2025-11-19T10:00:00Z' }
    ],
    auditLogs: [
       { id: 'a1', action: 'Đã thanh toán tất toán', user: 'Lễ tân Lê Minh Anh', timestamp: '2025-11-19T10:00:00Z' }
    ],
    subtotal: 750000,
    tax: 75000,
    serviceCharge: 0,
    discount: 0,
    total: 825000,
    remainingAmount: 0,
  }
];
