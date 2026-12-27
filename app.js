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

// ==================== مدیریت صفحات ====================
function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
}

function goHome() {
  showScreen('home-screen');
}

// ==================== صفحه اصلی ====================
function renderCategories() {
  const grid = document.getElementById('categories-grid');
  grid.innerHTML = '';

  categories.forEach(cat => {
    const card = document.createElement('div');
    card.className = 'category-card';
    card.innerHTML = `<span>${cat.name}</span>`;
    card.onclick = () => openCategory(cat.id, cat.name);
    grid.appendChild(card);
  });
}

// ==================== باز کردن دسته ====================
function openCategory(id, name) {
  currentCategory = id;
  document.getElementById('category-title').textContent = name;
  document.getElementById('search-input').value = '';
  renderComponents();
  showScreen('category-screen');
}

// ==================== دریافت قطعات از LocalStorage ====================
function getComponents() {
  return JSON.parse(localStorage.getItem('components') || '[]');
}

function saveComponents(data) {
  localStorage.setItem('components', JSON.stringify(data));
}

// ==================== نمایش کارت‌های یک دسته ====================
function renderComponents(filter = '') {
  const list = document.getElementById('components-list');
  list.innerHTML = '';

  let components = getComponents().filter(c => c.category === currentCategory);

  // جستجو
  if (filter) {
    const normalizedFilter = normalizeText(filter);
    components = components.filter(c => {
      return normalizeText(c.name).includes(normalizedFilter) ||
             normalizeText(c.value).includes(normalizedFilter) ||
             normalizeText(c.power).includes(normalizedFilter);
    });
  }

  if (components.length === 0) {
    list.innerHTML = '<p style="text-align:center;color:#888;margin-top:40px;">هیچ قطعه‌ای ثبت نشده</p>';
    return;
  }

  components.forEach(comp => {
    const card = document.createElement('div');
    card.className = 'component-card';

    const imgHtml = comp.image 
      ? `<img src="${comp.image}" alt="عکس">` 
      : 'بدون عکس';

    card.innerHTML = `
      <div class="card-top">
        <div class="card-info">
          <div class="name">نام قطعه: ${comp.name || '-'}</div>
          <div class="value">مقدار/ظرفیت: ${comp.value || '-'}</div>
        </div>
        <div class="card-image">${imgHtml}</div>
      </div>
      <div class="card-buttons">
        <button class="btn-details" onclick="showDetails('${comp.id}')">جزییات بیشتر</button>
        <button class="btn-edit" onclick="editComponent('${comp.id}')">ویرایش</button>
        <button class="btn-delete" onclick="deleteComponent('${comp.id}')">حذف</button>
      </div>
    `;
    list.appendChild(card);
  });
}

// ==================== نرمال کردن متن برای جستجو (فارسی/انگلیسی) ====================
function normalizeText(text) {
  if (!text) return '';
  const persianDigits = ['۰','۱','۲','۳','۴','۵','۶','۷','۸','۹'];
  const englishDigits = ['0','1','2','3','4','5','6','7','8','9'];
  
  let result = text.toString().toLowerCase();
  persianDigits.forEach((p, i) => {
    result = result.replaceAll(p, englishDigits[i]);
  });
  return result;
}

function searchComponents() {
  const q = document.getElementById('search-input').value;
  renderComponents(q);
}

// ==================== فرم افزودن / ویرایش ====================
function openForm() {
  editingId = null;
  currentImage = null;
  document.getElementById('form-title').textContent = 'افزودن قطعه';
  clearForm();
  showScreen('form-screen');
}

function clearForm() {
  document.getElementById('f-name').value = '';
  document.getElementById('f-value').value = '';
  document.getElementById('f-type').value = '';
  document.getElementById('f-power').value = '';
  document.getElementById('f-voltage').value = '';
  document.getElementById('f-tolerance').value = '';
  document.getElementById('f-package').value = '';
  document.getElementById('f-temp').value = '';
  document.getElementById('f-stock').value = '';
  document.getElementById('f-current').value = '';
  document.getElementById('f-location').value = '';
  document.getElementById('f-description').value = '';
  document.getElementById('image-preview').innerHTML = 'بدون عکس';
  document.getElementById('image-input').value = '';
}

function closeForm() {
  showScreen('category-screen');
  renderComponents();
}

function previewImage(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function(e) {
    currentImage = e.target.result;
    document.getElementById('image-preview').innerHTML = `<img src="${currentImage}">`;
  };
  reader.readAsDataURL(file);
}

function saveComponent() {
  const name = document.getElementById('f-name').value.trim();
  if (!name) {
    alert('نام قطعه الزامی است');
    return;
  }

  const components = getComponents();

  const data = {
    id: editingId || Date.now().toString(),
    category: currentCategory,
    name: name,
    value: document.getElementById('f-value').value.trim(),
    type: document.getElementById('f-type').value.trim(),
    power: document.getElementById('f-power').value.trim(),
    voltage: document.getElementById('f-voltage').value.trim(),
    tolerance: document.getElementById('f-tolerance').value.trim(),
    package: document.getElementById('f-package').value.trim(),
    temp: document.getElementById('f-temp').value.trim(),
    stock: parseInt(document.getElementById('f-stock').value) || 0,
    current: document.getElementById('f-current').value.trim(),
    location: document.getElementById('f-location').value.trim(),
    description: document.getElementById('f-description').value.trim(),
    image: currentImage
  };

  if (editingId) {
    const index = components.findIndex(c => c.id === editingId);
    if (index !== -1) {
      // اگر عکس جدید انتخاب نشده، عکس قبلی رو نگه دار
      if (!currentImage) data.image = components[index].image;
      components[index] = data;
    }
  } else {
    components.push(data);
  }

  saveComponents(components);
  closeForm();
}

// ==================== ویرایش ====================
function editComponent(id) {
  const comp = getComponents().find(c => c.id === id);
  if (!comp) return;

  editingId = id;
  currentImage = comp.image || null;

  document.getElementById('form-title').textContent = 'ویرایش قطعه';
  document.getElementById('f-name').value = comp.name || '';
  document.getElementById('f-value').value = comp.value || '';
  document.getElementById('f-type').value = comp.type || '';
  document.getElementById('f-power').value = comp.power || '';
  document.getElementById('f-voltage').value = comp.voltage || '';
  document.getElementById('f-tolerance').value = comp.tolerance || '';
  document.getElementById('f-package').value = comp.package || '';
  document.getElementById('f-temp').value = comp.temp || '';
  document.getElementById('f-stock').value = comp.stock || '';
  document.getElementById('f-current').value = comp.current || '';
  document.getElementById('f-location').value = comp.location || '';
  document.getElementById('f-description').value = comp.description || '';

  const preview = document.getElementById('image-preview');
  if (comp.image) {
    preview.innerHTML = `<img src="${comp.image}">`;
  } else {
    preview.innerHTML = 'بدون عکس';
  }

  showScreen('form-screen');
}

// ==================== حذف ====================
function deleteComponent(id) {
  if (!confirm('آیا مطمئن هستید که می‌خواهید این قطعه را حذف کنید؟')) return;

  let components = getComponents().filter(c => c.id !== id);
  saveComponents(components);
  renderComponents(document.getElementById('search-input').value);
}

// ==================== جزییات ====================
function showDetails(id) {
  const comp = getComponents().find(c => c.id === id);
  if (!comp) return;

  const imgDiv = document.getElementById('details-image');
  if (comp.image) {
    imgDiv.innerHTML = `<img src="${comp.image}">`;
  } else {
    imgDiv.innerHTML = 'بدون عکس';
  }

  const fields = [
    { label: 'نام قطعه', value: comp.name },
    { label: 'مقدار / ظرفیت', value: comp.value },
    { label: 'نوع قطعه', value: comp.type },
    { label: 'توان', value: comp.power },
    { label: 'ولتاژ', value: comp.voltage },
    { label: 'تلورانس', value: comp.tolerance },
    { label: 'نوع پکیج', value: comp.package },
    { label: 'دمای کاری', value: comp.temp },
    { label: 'موجودی', value: comp.stock },
    { label: 'جریان', value: comp.current },
    { label: 'محل نگهداری', value: comp.location },
    { label: 'توضیحات', value: comp.description }
  ];

  const list = document.getElementById('details-list');
  list.innerHTML = '';

  fields.forEach(f => {
    const item = document.createElement('div');
    item.className = 'detail-item';
    item.innerHTML = `
      <span class="label">${f.label}:</span>
      <span class="value">${f.value || '-'}</span>
    `;
    list.appendChild(item);
  });

  showScreen('details-screen');
}

function closeDetails() {
  showScreen('category-screen');
}

// ==================== هشدار موجودی کم ====================
function showLowStock() {
  const list = document.getElementById('lowstock-list');
  list.innerHTML = '';

  const lowItems = getComponents().filter(c => c.stock < 4);

  if (lowItems.length === 0) {
    list.innerHTML = '<p style="text-align:center;color:#27ae60;margin-top:40px;font-size:16px;">همه قطعات موجودی کافی دارند ✓</p>';
  } else {
    lowItems.forEach(comp => {
      const cat = categories.find(c => c.id === comp.category);
      const card = document.createElement('div');
      card.className = 'low-stock-card';
      card.innerHTML = `
        <h3>⚠️ ${comp.name}</h3>
        <p>دسته: ${cat ? cat.name : '-'}</p>
        <p>مقدار/ظرفیت: ${comp.value || '-'}</p>
        <p>توان: ${comp.power || '-'}</p>
        <p style="color:#c0392b;font-weight:bold;">موجودی: ${comp.stock}</p>
      `;
      list.appendChild(card);
    });
  }

  showScreen('lowstock-screen');
}

// ==================== شروع برنامه ====================
renderCategories();
