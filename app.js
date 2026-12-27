// ==================== داده‌ها و دسته‌بندی‌ها ====================
const categories = [
  { id: 'resistor', name: 'مقاومت' },
  { id: 'capacitor', name: 'خازن' },
  { id: 'crystal', name: 'کریستال اسیلاتور' },
  { id: 'diode', name: 'دیود' },
  { id: 'transistor', name: 'ترانزیستور' },
  { id: 'relay', name: 'رله' },
  { id: 'fuse', name: 'فیوز' },
  { id: 'regulator', name: 'رگولاتور' },
  { id: 'inductor', name: 'سلف' },
  { id: 'ic', name: 'آی سی' },
  { id: 'sensor', name: 'سنسور' },
  { id: 'microphone', name: 'میکروفون' },
  { id: 'switch', name: 'انواع کلید' },
  { id: 'optocoupler', name: 'اپتوکوپلر' },
  { id: 'terminal', name: 'انواع ترمینال' },
  { id: 'usb', name: 'انواع USB' },
  { id: 'other', name: 'سایر قطعات' }
];

let currentCategory = null;
let editingId = null;
let currentImage = null;

// ==================== مدیریت صفحه ====================
function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
}

function goHome() {
  showScreen('home-screen');
  currentCategory = null;
  editingId = null;
}

// ==================== LocalStorage ====================
function getData() {
  return JSON.parse(localStorage.getItem('electronic_inventory') || '{}');
}

function saveData(data) {
  localStorage.setItem('electronic_inventory', JSON.stringify(data));
}

// ==================== ساخت صفحه اصلی ====================
function renderCategories() {
  const grid = document.getElementById('categories-grid');
