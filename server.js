const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

const DATA_DIR = path.join(__dirname, 'data');
const LISTINGS_FILE = path.join(DATA_DIR, 'listings.json');
const LEADS_FILE = path.join(DATA_DIR, 'leads.json');

// Ensure data directory and leads file exist
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}
if (!fs.existsSync(LEADS_FILE)) {
  fs.writeFileSync(LEADS_FILE, JSON.stringify([], null, 2), 'utf8');
}

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Helper to safely read JSON files
function readJsonFile(filePath, fallback = []) {
  try {
    const raw = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    return fallback;
  }
}

// API: Project summary & HCMC connectivity
app.get('/api/project-info', (_req, res) => {
  res.json({
    name: 'The Saigon Lumière',
    tagline: 'Tuyệt tác ven sông giữa lòng Thủ Thiêm, TP. Hồ Chí Minh',
    location: 'Đại lộ Vòng Cung, Khu đô thị mới Thủ Thiêm, TP. Thủ Đức, TP.HCM',
    hotline: '0909 888 668',
    email: 'tuvan@saigonlumiere.vn',
    handover: 'Quý IV / 2027',
    legal: 'Sổ hồng riêng • Sở hữu lâu dài (Việt Nam) / 50 năm (Nước ngoài)',
    connectivity: [
      { place: 'Cầu Ba Son (Thủ Thiêm 2)', time: '2 phút', distance: '800 m' },
      { place: 'Phố đi bộ Nguyễn Huệ & Quận 1', time: '5 phút', distance: '2,2 km' },
      { place: 'Ga Metro số 1 (Ba Son)', time: '4 phút', distance: '1,5 km' },
      { place: 'Landmark 81 & Vinhomes Central Park', time: '7 phút', distance: '3,4 km' },
      { place: 'Khu đô thị Phú Mỹ Hưng (Quận 7)', time: '15 phút', distance: '8,5 km' },
      { place: 'Sân bay Quốc tế Tân Sơn Nhất', time: '20 phút', distance: '10,5 km' }
    ]
  });
});

// API: Get real estate listings with optional category filter
app.get('/api/listings', (req, res) => {
  const { category } = req.query;
  const listings = readJsonFile(LISTINGS_FILE, []);

  if (category && category !== 'ALL') {
    const filtered = listings.filter(
      (item) => item.category.toLowerCase() === String(category).toLowerCase()
    );
    return res.json({ total: filtered.length, items: filtered });
  }

  return res.json({ total: listings.length, items: listings });
});

// API: Submit consultation / site-visit lead
app.post('/api/leads', (req, res) => {
  const { fullName, phone, email, interest, unitCode, note } = req.body || {};

  const trimmedName = String(fullName || '').trim();
  const trimmedPhone = String(phone || '').trim();
  const trimmedEmail = String(email || '').trim();

  if (!trimmedName || trimmedName.length < 2) {
    return res.status(400).json({
      success: false,
      message: 'Vui lòng nhập họ và tên hợp lệ.'
    });
  }

  const vnPhoneRegex = /^(0|\+84)[3|5|7|8|9][0-9]{8}$/;
  const cleanedPhone = trimmedPhone.replace(/[\s.-]/g, '');
  if (!vnPhoneRegex.test(cleanedPhone)) {
    return res.status(400).json({
      success: false,
      message: 'Vui lòng nhập số điện thoại Việt Nam hợp lệ (VD: 0909123456).'
    });
  }

  const leads = readJsonFile(LEADS_FILE, []);
  const newLead = {
    id: `LEAD-${Date.now()}`,
    fullName: trimmedName,
    phone: cleanedPhone,
    email: trimmedEmail || null,
    interest: String(interest || 'Nhận bảng giá & Mặt bằng').trim(),
    unitCode: unitCode ? String(unitCode).trim() : null,
    note: note ? String(note).trim() : null,
    createdAt: new Date().toISOString()
  };

  leads.unshift(newLead);
  fs.writeFileSync(LEADS_FILE, JSON.stringify(leads, null, 2), 'utf8');

  return res.status(201).json({
    success: true,
    message:
      'Đăng ký thành công! Chuyên viên tư vấn The Saigon Lumière sẽ liên hệ quý khách trong vòng 15 phút.',
    lead: newLead
  });
});

// API: List submitted leads (for admin/demo check)
app.get('/api/leads', (_req, res) => {
  const leads = readJsonFile(LEADS_FILE, []);
  res.json({ total: leads.length, items: leads });
});

// Fallback to landing page
app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`The Saigon Lumière landing page running at http://localhost:${PORT}`);
});
