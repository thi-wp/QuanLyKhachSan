import axios from 'axios';
import MockAdapter from 'axios-mock-adapter';
import { MOCK_ROOMS, MOCK_BOOKINGS, MOCK_GUESTS, MOCK_STAFF, MOCK_SERVICES, MOCK_INVOICES } from '../constants';

const api = axios.create({
  baseURL: '/',
  headers: {
    'Content-Type': 'application/json',
  },
});

const mock = new MockAdapter(api, { delayResponse: 500 });

// Auth
mock.onPost('/api/auth/login').reply((config) => {
  const { email, password } = JSON.parse(config.data);
  if (email === 'admin@hotel.vn' && password === '123456') {
    return [200, { token: 'mock-jwt-token', user: { name: 'Admin User', role: 'Quản lý trưởng' } }];
  }
  return [401, { message: 'Email hoặc mật khẩu không đúng' }];
});

// Rooms
mock.onGet('/api/rooms').reply(200, MOCK_ROOMS);
mock.onPost('/api/rooms').reply((config) => {
  const newRoom = JSON.parse(config.data);
  return [201, { ...newRoom, id: Math.random().toString(36).substr(2, 9) }];
});
mock.onPut(/\/api\/rooms\/.+/).reply(200, { message: 'Cập nhật phòng thành công' });
mock.onPost(/\/api\/rooms\/.+/).reply(200, { message: 'Cập nhật phòng thành công' });
mock.onDelete(/\/api\/rooms\/.+/).reply(200, { message: 'Xóa phòng thành công' });

// Bookings
mock.onGet('/api/bookings').reply(200, MOCK_BOOKINGS);
mock.onPost('/api/bookings').reply((config) => {
  const newBooking = JSON.parse(config.data);
  return [201, { ...newBooking, id: `BK-${Math.floor(Math.random() * 10000)}` }];
});
mock.onPut(/\/api\/bookings\/.+/).reply(200, { message: 'Cập nhật đặt phòng thành công' });
mock.onDelete(/\/api\/bookings\/.+/).reply(200, { message: 'Hủy đặt phòng thành công' });

// Guests
mock.onGet('/api/guests').reply(200, MOCK_GUESTS);
mock.onPost('/api/guests').reply((config) => {
  const newGuest = JSON.parse(config.data);
  return [201, { ...newGuest, id: `KH-${Math.floor(Math.random() * 10000)}` }];
});
mock.onPut(/\/api\/guests\/.+/).reply(200, { message: 'Cập nhật thông tin khách hàng thành công' });
mock.onDelete(/\/api\/guests\/.+/).reply(200, { message: 'Xóa khách hàng thành công' });

// Staff
mock.onGet('/api/staff').reply(200, MOCK_STAFF);
mock.onPost('/api/staff').reply((config) => {
  const newStaff = JSON.parse(config.data);
  return [201, { ...newStaff, id: `NV-${Math.floor(Math.random() * 10000)}` }];
});
mock.onPut(/\/api\/staff\/.+/).reply(200, { message: 'Cập nhật nhân viên thành công' });
mock.onDelete(/\/api\/staff\/.+/).reply(200, { message: 'Xóa nhân viên thành công' });
mock.onPost('/api/staff/checkin').reply(200, { message: 'Check-in thành công' });
mock.onPost('/api/staff/checkout').reply(200, { message: 'Check-out thành công' });

// Services
mock.onGet('/api/services').reply(200, MOCK_SERVICES);
mock.onPost('/api/services').reply((config) => {
  const newService = JSON.parse(config.data);
  return [201, { ...newService, id: Math.random().toString(36).substr(2, 9) }];
});
mock.onPut(/\/api\/services\/.+/).reply(200, { message: 'Cập nhật dịch vụ thành công' });
mock.onDelete(/\/api\/services\/.+/).reply(200, { message: 'Xóa dịch vụ thành công' });
mock.onPost(/\/api\/services\/.+\/assign/).reply(200, { message: 'Gán dịch vụ thành công' });

// Invoices
mock.onGet('/api/invoices').reply(200, MOCK_INVOICES);
mock.onGet(/\/api\/invoices\/.+/).reply((config) => {
  const id = config.url?.split('/').pop();
  const invoice = MOCK_INVOICES.find(inv => inv.id === id);
  return invoice ? [200, invoice] : [404, { message: 'Không tìm thấy hóa đơn' }];
});
mock.onPost(/\/api\/invoices\/.+\/payments/).reply(200, { message: 'Ghi nhận thanh toán thành công' });

// Stats
mock.onGet('/api/stats/summary').reply(200, {
  vacantRooms: 45,
  totalRooms: 80,
  occupancy: 28,
  monthlyRevenue: 156200000,
  capacity: 92,
  revenueTrend: [40, 65, 50, 85, 70, 95, 45]
});

// Handover Notes (Dashboard)
let notes = [
  { id: '1', content: 'Phòng 301 khách yêu cầu thêm gối lúc chiều.', time: '10:30 AM', author: 'Lễ tân Ca Sáng' },
  { id: '2', content: 'Khách đoàn 10 người dự kiến đến lúc 18h.', time: '11:15 AM', author: 'Bảo vệ' }
];
mock.onGet('/api/notes').reply(200, notes);
mock.onPost('/api/notes').reply((config) => {
  const newNote = JSON.parse(config.data);
  const note = { ...newNote, id: Date.now().toString() };
  notes = [note, ...notes];
  return [201, note];
});
mock.onDelete(/\/api\/notes\/.+/).reply((config) => {
  const id = config.url?.split('/').pop();
  notes = notes.filter(n => n.id !== id);
  return [200, { message: 'Xóa ghi chú thành công' }];
});

mock.onGet('/api/stats/financial').reply(200, {
  totalRevenue: 1280000000,
  totalExpenses: 450000000,
  netProfit: 830000000,
  revenueGrowth: 12.5,
  expenseGrowth: -3.2,
  monthlyTrend: [48, 56, 64, 72, 80, 88]
});

// Settings
mock.onGet('/api/settings/profile').reply(200, {
  name: 'Nguyễn Văn An',
  role: 'Giám đốc điều hành - Marriott Westlake',
  email: 'an.nguyen@hotelmanager.vn',
  avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCY1lA8SoKoczYRHqpXs0remeRIjpFlW_49_L08zwAbuLyOB8HOOhaQ6k_VJo5tpaVjoFgeyLELUrAVcsA1_ZHw4VJzyoiKaO-qLD3VseXfrQGrys3ZLpTAYBz-BAFcs1YEgJCNuqUUQiiC1X_P3oCkm0egz5H8DtqX4Lss1Mqjo61pbyYPiUscnyHtUlsGAYD0RojHfakVDS82paJMXKlWIEmdfoDykcZhznWk8fV-On5QMrAhXDEofHOPwGf4dsnyzf2MF2up9F6r'
});

mock.onGet('/api/settings/logs').reply(200, [
  { user: 'Admin Lê An', action: 'Thay đổi giá phòng Deluxe', time: '10:24 AM', date: 'Hôm nay', icon: 'Tag', status: 'Cập nhật' },
  { user: 'Lễ tân Trần', action: 'Đăng nhập hệ thống', time: '07:45 AM', date: 'Hôm nay', icon: 'Lock', status: 'Success' },
  { user: 'Hệ thống AI', action: 'Tự động khóa phòng bảo trì', time: '11:15 PM', date: 'Hôm qua', icon: 'Cpu', status: 'Auto' },
  { user: 'Quản lý Minh', action: 'Cấu hình khung giờ Check-in', time: '04:20 PM', date: 'Hôm qua', icon: 'AppWindow', status: 'Config' },
  { user: 'Hệ thống', action: 'Sao lưu dữ liệu tự động', time: '02:00 AM', date: 'Hôm qua', icon: 'History', status: 'System' },
]);

mock.onPost('/api/settings/profile').reply(200, { message: 'Cập nhật hồ sơ thành công' });
mock.onPost('/api/settings/2fa').reply(200, { message: 'Cấu hình bảo mật 2 lớp thành công' });
mock.onPost('/api/settings/notifications').reply(200, { message: 'Cập nhật thông báo thành công' });

// Inventory / Stock-in
mock.onPost('/api/inventory/stock-in').reply((config) => {
  const data = JSON.parse(config.data);
  return [200, { message: `Đã lập phiếu nhập kho cho ${data.items?.length || 0} mặt hàng` }];
});

export default api;
