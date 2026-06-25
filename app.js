// =============================================
// PawHaven – app.js (CLEAN FINAL VERSION)
// =============================================

/* ======= PRODUCTS DATA (fallback if API fails) ======= */
const productsData = [
  { id: 1, name: "Premium Dog Kibble",        category: "food",        emoji: "🥩", price: 4500 },
  { id: 2, name: "Kitten Wet Food (12-pack)", category: "food",        emoji: "🐟", price: 3200 },
  { id: 3, name: "Budgie Seed Mix",           category: "food",        emoji: "🌾", price: 1800 },
  { id: 4, name: "Rabbit Pellets 2kg",        category: "food",        emoji: "🥕", price: 2400 },
  { id: 5, name: "Squeaky Plush Toy",         category: "toys",        emoji: "🧸", price: 1500 },
  { id: 6, name: "Feather Wand Cat Toy",      category: "toys",        emoji: "🪶", price: 900  },
  { id: 7, name: "Rope Tug Toy",              category: "toys",        emoji: "🪢", price: 1200 },
  { id: 8, name: "Laser Pointer Set",         category: "toys",        emoji: "🔴", price: 750  },
  { id: 9, name: "Adjustable Dog Collar",     category: "accessories", emoji: "🦮", price: 2200 },
  { id:10, name: "Retractable Leash 5m",      category: "accessories", emoji: "🔗", price: 3500 },
  { id:11, name: "Pet Carrier Bag",           category: "accessories", emoji: "👜", price: 7800 },
  { id:12, name: "Stainless Steel Bowl Set",  category: "accessories", emoji: "🥣", price: 2100 },
  { id:13, name: "Dog Shampoo 500ml",         category: "grooming",    emoji: "🧴", price: 1900 },
  { id:14, name: "Cat Brush & Comb Set",      category: "grooming",    emoji: "💅", price: 2600 },
  { id:15, name: "Pet Nail Clippers",         category: "grooming",    emoji: "✂️", price: 1400 },
  { id:16, name: "Ear Cleaning Solution",     category: "grooming",    emoji: "🫧", price: 1100 },
];

let cart = [];
let allProducts = [];

/* ======= LOAD PRODUCTS FROM API ======= */
function loadProducts(filter = 'all') {
  const url = filter === 'all'
    ? 'api/get-products.php'
    : `api/get-products.php?category=${filter}`;

  fetch(url)
    .then(res => res.json())
    .then(data => {
      if (data.success && data.products.length > 0) {
        allProducts = data.products;
        renderProducts(data.products);
      } else {
        // fallback to hardcoded data
        const filtered = filter === 'all' ? productsData : productsData.filter(p => p.category === filter);
        allProducts = filtered;
        renderProducts(filtered);
      }
    })
    .catch(() => {
      const filtered = filter === 'all' ? productsData : productsData.filter(p => p.category === filter);
      allProducts = filtered;
      renderProducts(filtered);
    });
}

/* ======= RENDER PRODUCTS ======= */
function renderProducts(products) {
  const grid = document.getElementById('products-grid');
  if (!grid) return;
  if (products.length === 0) {
    grid.innerHTML = '<p style="text-align:center;color:#6b7280;grid-column:1/-1;padding:2rem;">No products found.</p>';
    return;
  }
  grid.innerHTML = products.map(p => `
    <div class="product-card" data-category="${p.category}">
      <div class="product-emoji">${p.emoji}</div>
      <div class="product-category">${p.category}</div>
      <div class="product-name">${p.name}</div>
      <div class="product-price">₦${Number(p.price).toLocaleString()}</div>
      <button class="add-to-cart" onclick="addToCart(${p.id})">+ Add to Cart</button>
    </div>
  `).join('');
}

/* ======= FILTER PRODUCTS ======= */
function filterProducts(category, btn) {
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  loadProducts(category);
}

/* ======= CART ======= */
function addToCart(productId) {
  const product = allProducts.find(p => p.id == productId) || productsData.find(p => p.id == productId);
  if (!product) return;
  const existing = cart.find(c => c.id == productId);
  if (existing) existing.qty += 1;
  else cart.push({ ...product, qty: 1 });
  updateCartUI();
  animateCartBar();
}

function removeFromCart(productId) {
  cart = cart.filter(c => c.id != productId);
  updateCartUI();
  renderCartItems();
}

function updateCartUI() {
  const totalItems = cart.reduce((sum, c) => sum + c.qty, 0);
  const totalPrice = cart.reduce((sum, c) => sum + c.price * c.qty, 0);
  document.getElementById('cart-count').textContent = totalItems;
  document.getElementById('cart-total').textContent = totalPrice.toLocaleString();
  document.getElementById('cart-total-modal').textContent = totalPrice.toLocaleString();
  const cartBar = document.getElementById('cart-bar');
  if (totalItems > 0) cartBar.classList.add('visible');
  else cartBar.classList.remove('visible');
}

function animateCartBar() {
  const bar = document.getElementById('cart-bar');
  bar.style.transform = 'translateX(-50%) scale(1.05)';
  setTimeout(() => bar.style.transform = 'translateX(-50%) scale(1)', 200);
}

function renderCartItems() {
  const container = document.getElementById('cart-items');
  if (cart.length === 0) {
    container.innerHTML = '<p style="text-align:center;color:#6b7280;padding:1rem 0;">Your cart is empty.</p>';
    return;
  }
  container.innerHTML = cart.map(item => `
    <div class="cart-item">
      <div>
        <div class="cart-item-name">${item.emoji} ${item.name}</div>
        <small style="color:#6b7280">Qty: ${item.qty}</small>
      </div>
      <div style="display:flex;align-items:center;gap:0.75rem;">
        <span class="cart-item-price">₦${(item.price * item.qty).toLocaleString()}</span>
        <button class="remove-btn" onclick="removeFromCart(${item.id})" title="Remove">🗑️</button>
      </div>
    </div>
  `).join('');
}

function openCart() { renderCartItems(); document.getElementById('cart-modal').classList.add('open'); }
function closeCart() { document.getElementById('cart-modal').classList.remove('open'); }

/* ======= CHECKOUT ======= */
function checkout() {
  if (cart.length === 0) return;

  const items = cart.map(c => ({ id: c.id, qty: c.qty }));

  fetch('api/place-order.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ items })
  })
  .then(res => res.json())
  .then(data => {
    if (data.success) {
      alert(`✅ Order placed!\nReference: ${data.order_ref}\nTotal: ₦${Number(data.total).toLocaleString()}\n\nThank you for shopping at PawHaven! 🐾`);
      cart = [];
      updateCartUI();
      closeCart();
      loadOrders();
      // scroll to My Orders
      document.getElementById('my-orders').scrollIntoView({ behavior: 'smooth' });
    } else {
      alert('❌ ' + (data.message || 'Order failed. Please try again.'));
    }
  })
  .catch(err => {
    alert('❌ Could not connect to server. Make sure XAMPP is running.\n\nError: ' + err.message);
  });
}

/* ======= BOOK APPOINTMENT ======= */
function bookAppointment() {
  const owner_name   = document.getElementById('owner_name').value.trim();
  const phone        = document.getElementById('phone').value.trim();
  const email        = document.getElementById('email').value.trim();
  const pet_name     = document.getElementById('pet_name').value.trim();
  const pet_type     = document.getElementById('pet_type').value;
  const service_type = document.getElementById('service_type').value;
  const appt_date    = document.getElementById('appt_date').value;
  const appt_time    = document.getElementById('appt_time').value;
  const notes        = document.getElementById('notes').value.trim();
  const msgEl        = document.getElementById('appt-message');

  if (!owner_name || !phone || !email || !pet_name || !pet_type || !service_type || !appt_date || !appt_time) {
    showMessage(msgEl, 'error', '⚠️ Please fill in all required fields.');
    return;
  }

  const today = new Date().toISOString().split('T')[0];
  if (appt_date < today) {
    showMessage(msgEl, 'error', '⚠️ Please select a future date.');
    return;
  }

  showMessage(msgEl, 'info', '⏳ Booking your appointment...');

  fetch('api/book-appointment.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ owner_name, phone, email, pet_name, pet_type, service_type, appt_date, appt_time, notes })
  })
  .then(res => res.json())
  .then(data => {
    if (data.success) {
      showMessage(msgEl, 'success', `✅ Appointment booked! Reference: ${data.reference}. We'll contact you at ${email}.`);
      document.getElementById('appt-form').reset();
      loadAppointments();
    } else {
      showMessage(msgEl, 'error', '❌ ' + (data.message || 'Booking failed.'));
    }
  })
  .catch(() => {
    showMessage(msgEl, 'error', '❌ Could not connect to server. Make sure XAMPP is running.');
  });
}

/* ======= LOAD APPOINTMENTS ======= */
function loadAppointments() {
  const wrap = document.getElementById('appointments-table-wrap');
  if (!wrap) return;

  fetch('api/get-appointments.php')
  .then(res => res.json())
  .then(data => {
    if (data.success && data.appointments.length > 0) {
      renderAppointmentsTable(data.appointments);
    } else {
      wrap.innerHTML = '<p style="text-align:center;color:#6b7280;padding:2rem;">No appointments found. Book your first appointment above!</p>';
    }
  })
  .catch(() => {
    wrap.innerHTML = '<p style="text-align:center;color:#e76f51;padding:2rem;">❌ Could not load appointments.</p>';
  });
}

// Keep searchAppointments working from the button too
function searchAppointments() { loadAppointments(); }

function renderAppointmentsTable(appts) {
  const wrap = document.getElementById('appointments-table-wrap');
  wrap.innerHTML = `
    <table class="appt-table">
      <thead>
        <tr>
          <th>Reference</th>
          <th>Pet</th>
          <th>Service</th>
          <th>Date & Time</th>
          <th>Status</th>
          <th>Action</th>
        </tr>
      </thead>
      <tbody>
        ${appts.map(a => `
          <tr>
            <td><strong>${a.reference}</strong><br/><small style="color:#6b7280">${a.owner_name}</small></td>
            <td>${getPetEmoji(a.pet_type)} ${a.pet_name}<br/><small style="color:#6b7280">${a.pet_type}</small></td>
            <td>${a.service_type}</td>
            <td>${formatDate(a.appt_date)}<br/><small>${a.appt_time}</small></td>
            <td><span class="status-badge status-${a.status}">${a.status}</span></td>
            <td>${a.status !== 'cancelled'
              ? `<button class="cancel-appt" onclick="cancelAppointment('${a.reference}')">Cancel</button>`
              : '<small style="color:#6b7280">Cancelled</small>'
            }</td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  `;
}

/* ======= CANCEL APPOINTMENT ======= */
function cancelAppointment(ref) {
  if (!confirm('Are you sure you want to cancel this appointment?')) return;
  fetch('api/cancel-appointment.php', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ reference: ref })
  })
  .then(res => res.json())
  .then(data => { if (data.success) loadAppointments(); })
  .catch(() => alert('❌ Could not cancel. Please try again.'));
}

/* ======= LOAD ORDERS ======= */
function loadOrders() {
  const wrap = document.getElementById('orders-wrap');
  if (!wrap) return;
  wrap.innerHTML = '<p style="text-align:center;color:#6b7280;padding:1rem;">Loading your orders...</p>';

  fetch('api/get-orders.php')
  .then(res => res.json())
  .then(data => {
    if (data.success && data.orders.length > 0) {
      renderOrdersTable(data.orders);
    } else {
      wrap.innerHTML = '<p style="text-align:center;color:#6b7280;padding:2rem;">You have no orders yet. Start shopping! 🛒</p>';
    }
  })
  .catch(() => {
    wrap.innerHTML = '<p style="text-align:center;color:#e76f51;padding:2rem;">❌ Could not load orders. Make sure you are logged in.</p>';
  });
}

function renderOrdersTable(orders) {
  const wrap = document.getElementById('orders-wrap');
  wrap.innerHTML = orders.map(order => `
    <div class="order-card">
      <div class="order-header">
        <div>
          <strong>📦 ${order.order_ref}</strong>
          <span class="order-date">${formatDate(order.created_at)}</span>
        </div>
        <div style="text-align:right;">
          <span class="status-badge status-${order.status}">${order.status}</span>
          <div class="order-total">₦${parseFloat(order.total_amount).toLocaleString()}</div>
        </div>
      </div>
      <div class="order-items-list">
        ${order.items && order.items.length > 0 ? order.items.map(item => `
          <div class="order-item-row">
            <span>${item.emoji || '📦'} ${item.name}</span>
            <span>x${item.quantity}</span>
            <span>₦${parseFloat(item.line_total).toLocaleString()}</span>
          </div>
        `).join('') : '<p style="color:#6b7280;font-size:0.85rem;">No item details available.</p>'}
      </div>
    </div>
  `).join('');
}

/* ======= HELPERS ======= */
function showMessage(el, type, text) {
  el.className = `message ${type}`;
  el.textContent = text;
  el.classList.remove('hidden');
  if (type !== 'info') setTimeout(() => el.classList.add('hidden'), 6000);
}

function getPetEmoji(type) {
  const map = { dog:'🐕', cat:'🐈', bird:'🦜', rabbit:'🐇', fish:'🐠', other:'🐾' };
  return map[type] || '🐾';
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-NG', { weekday:'short', year:'numeric', month:'short', day:'numeric' });
}

/* ======= INIT ======= */
document.addEventListener('DOMContentLoaded', () => {
  loadProducts();
  loadOrders();
  loadAppointments();
  const dateInput = document.getElementById('appt_date');
  if (dateInput) dateInput.min = new Date().toISOString().split('T')[0];
});

// Close modal on overlay click
document.addEventListener('DOMContentLoaded', () => {
  const modal = document.getElementById('cart-modal');
  if (modal) modal.addEventListener('click', function(e) {
    if (e.target === this) closeCart();
  });
});
