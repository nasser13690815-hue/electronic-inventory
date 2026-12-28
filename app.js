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

function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
}

function goHome() {
  showScreen('home-screen');
}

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

function openCategory(id, name) {
  currentCategory = id;
  document.getElementById('category-title').textContent = name;
  document.getElementById('search-input').value = '';
  renderComponents();
  showScreen('category-screen');
}

function getComponents() {
  return JSON.parse(localStorage.getItem('components') || '[]');
}

function saveComponents(data) {
  localStorage.setItem('components', JSON.stringify(data));
}

function renderComponents(filter = '') {
  const list = document.getElementById('components-list');
  list.innerHTML = '';

  let components = getComponents().filter(c => c.category === currentCategory);

  if (filter) {
    const q = normalizeText(filter);
    components = components.filter(c => 
      normalizeText(c.name).includes(q) ||
      normalizeText(c.value).includes(q) ||
      normalizeText(c.power).includes(q)
    );
  }

  if (components.length === 0) {
    list.innerHTML = '<p style="text-align:center;color:#888;margin-top:50px;">هیچ قطعه‌ای ثبت نشده</p>';
    return;
  }

  components.forEach(comp => {
    const card = document.createElement('div');
    card.className = 'component-card';
    card.innerHTML = `
      <div class="card-top">
        <div class="card-info">
          <div class="name">نام قطعه: ${comp.name || '-'}</div>
          <div class="value">مقدار قطعه: ${comp.value || '-'}</div>
        </div>
        <div class="card-image">
          \( {comp.image ? `<img src=" \){comp.image}">` : '<span>بدون عکس</span>'}
        </div>
      </div>
      <div class="card-buttons">
        <button class="btn-delete" onclick="deleteComponent('${comp.id}')">حذف</button>
        <button class="btn-edit" onclick="editComponent('${comp.id}')">ویرایش</button>
        <button class="btn-details" onclick="showDetails('${comp.id}')">جزئیات بیشتر</button>
      </div>
    `;
    list.appendChild(card);
  });
}

function normalizeText(text) {
  if (!text) return '';
  const p = ['۰','۱','۲','۳','۴','۵','۶','۷','۸','۹'];
  const e = ['0','1','2','3','4','5','6','7','8','9'];
  let r = text.toString().toLowerCase();
  p.forEach((d, i) => r = r.replaceAll(d, e[i]));
  return r;
}

function searchComponents() {
  renderComponents(document.getElementById('search-input').value);
}

function openForm() {
  editingId = null;
  currentImage = null;
  document.getElementById('form-title').textContent = 'افزودن قطعه';
  clearForm();
  showScreen('form-screen');
}

function clearForm() {
  ['f-name','f-value','f-type','f-power','f-voltage','f-tolerance','f-package','f-temp','f-stock','f-current','f-location','f-description'].forEach(id => {
    document.getElementById(id).value = '';
  });
  document.getElementById('image-preview').innerHTML = 'بدون عکس';
  document.getElementById('image-input').value = '';
}

function closeForm() {
  showScreen('category-screen');
  renderComponents();
}

function previewImage(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = ev => {
    currentImage = ev.target.result;
    document.getElementById('image-preview').innerHTML = `<img src="${currentImage}">`;
  };
  reader.readAsDataURL(file);
}

function saveComponent() {
  const name = document.getElementById('f-name').value.trim();
  if (!name) return alert('نام قطعه الزامی است');

  const components = getComponents();
  const data = {
    id: editingId || Date.now().toString(),
    category: currentCategory,
    name,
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
    const i = components.findIndex(c => c.id === editingId);
    if (i > -1) {
      if (!currentImage) data.image = components[i].image;
      components[i] = data;
    }
  } else {
    components.push(data);
  }

  saveComponents(components);
  closeForm();
}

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

  document.getElementById('image-preview').innerHTML = comp.image ? `<img src="${comp.image}">` : 'بدون عکس';
  showScreen('form-screen');
}

function deleteComponent(id) {
  if (!confirm('آیا مطمئن هستید؟')) return;
  saveComponents(getComponents().filter(c => c.id !== id));
  renderComponents(document.getElementById('search-input').value);
}

function showDetails(id) {
  const comp = getComponents().find(c => c.id === id);
  if (!comp) return;

  document.getElementById('details-image').innerHTML = comp.image ? `<img src="${comp.image}">` : 'بدون عکس';

  const fields = [
    ['نام قطعه', comp.name],
    ['مقدار / ظرفیت', comp.value],
    ['نوع قطعه', comp.type],
    ['توان', comp.power],
    ['ولتاژ', comp.voltage],
    ['تلورانس', comp.tolerance],
    ['نوع پکیج', comp.package],
    ['دمای کاری', comp.temp],
    ['موجودی', comp.stock],
    ['جریان', comp.current],
    ['محل نگهداری', comp.location],
    ['توضیحات', comp.description]
  ];

  const list = document.getElementById('details-list');
  list.innerHTML = fields.map(([label, value]) => `
    <div class="detail-item">
      <span class="label">${label}:</span>
      <span class="value">${value || '-'}</span>
    </div>
  `).join('');

  showScreen('details-screen');
}

function closeDetails() {
  showScreen('category-screen');
}

function showLowStock() {
  const list = document.getElementById('lowstock-list');
  const low = getComponents().filter(c => c.stock < 4);

  if (low.length === 0) {
    list.innerHTML = '<p style="text-align:center;color:#27ae60;margin-top:50px;">همه قطعات موجودی کافی دارند ✓</p>';
  } else {
    list.innerHTML = low.map(comp => {
      const cat = categories.find(c => c.id === comp.category);
      return `
        <div class="low-stock-card">
          <h3>⚠️ ${comp.name}</h3>
          <p>دسته: ${cat ? cat.name : '-'}</p>
          <p>مقدار: ${comp.value || '-'}</p>
          <p>توان: ${comp.power || '-'}</p>
          <p style="color:#c0392b;font-weight:bold">موجودی: ${comp.stock}</p>
        </div>
      `;
    }).join('');
  }
  showScreen('lowstock-screen');
}

// شروع
renderCategories();
