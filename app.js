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

function renderCategories() {
  const grid = document.getElementById('categories-grid');
  if (!grid) {
    alert('مشکل: عنصر categories-grid پیدا نشد');
    return;
  }

  grid.innerHTML = '';

  categories.forEach(cat => {
    const card = document.createElement('div');
    card.className = 'category-card';
    card.innerHTML = `<span>${cat.name}</span>`;
    card.onclick = function() {
      alert('روی ' + cat.name + ' کلیک شد');
    };
    grid.appendChild(card);
  });
}

// اجرا
renderCategories();
