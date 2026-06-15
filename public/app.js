const state = {
  products: [],
  cart: JSON.parse(localStorage.getItem('cart') || '[]'),
  token: localStorage.getItem('token'),
  user: JSON.parse(localStorage.getItem('user') || 'null'),
  authMode: 'login'
};

const els = {
  message: document.querySelector('#message'),
  userLabel: document.querySelector('#userLabel'),
  authButton: document.querySelector('#authButton'),
  authPanel: document.querySelector('#authPanel'),
  authForm: document.querySelector('#authForm'),
  authName: document.querySelector('#authName'),
  authEmail: document.querySelector('#authEmail'),
  authPassword: document.querySelector('#authPassword'),
  closeAuth: document.querySelector('#closeAuth'),
  tabs: document.querySelectorAll('.tab'),
  modeButtons: document.querySelectorAll('.mode'),
  views: {
    shop: document.querySelector('#shopView'),
    orders: document.querySelector('#ordersView'),
    admin: document.querySelector('#adminView')
  },
  productGrid: document.querySelector('#productGrid'),
  categoryFilter: document.querySelector('#categoryFilter'),
  searchInput: document.querySelector('#searchInput'),
  cartItems: document.querySelector('#cartItems'),
  cartCount: document.querySelector('#cartCount'),
  cartTotal: document.querySelector('#cartTotal'),
  checkoutButton: document.querySelector('#checkoutButton'),
  shippingAddress: document.querySelector('#shippingAddress'),
  ordersList: document.querySelector('#ordersList'),
  refreshOrders: document.querySelector('#refreshOrders'),
  productForm: document.querySelector('#productForm'),
  productId: document.querySelector('#productId'),
  productName: document.querySelector('#productName'),
  productCategory: document.querySelector('#productCategory'),
  productImage: document.querySelector('#productImage'),
  productPrice: document.querySelector('#productPrice'),
  productStock: document.querySelector('#productStock'),
  productDescription: document.querySelector('#productDescription'),
  clearProduct: document.querySelector('#clearProduct'),
  adminProducts: document.querySelector('#adminProducts')
};

function money(value) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
}

function showMessage(text) {
  els.message.textContent = text;
  els.message.classList.remove('hidden');
  window.setTimeout(() => els.message.classList.add('hidden'), 3600);
}

async function api(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };

  if (state.token) {
    headers.Authorization = `Bearer ${state.token}`;
  }

  const response = await fetch(path, { ...options, headers });
  const text = await response.text();
  const data = text ? JSON.parse(text) : null;

  if (!response.ok) {
    throw new Error(data?.message || 'Request failed.');
  }

  return data;
}

function persistSession(data) {
  state.token = data.token;
  state.user = data.user;
  localStorage.setItem('token', data.token);
  localStorage.setItem('user', JSON.stringify(data.user));
  renderShell();
}

function logout() {
  state.token = null;
  state.user = null;
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  renderShell();
  showView('shop');
}

function renderShell() {
  els.userLabel.textContent = state.user ? `${state.user.name} (${state.user.role})` : 'Guest';
  els.authButton.textContent = state.user ? 'Logout' : 'Login';
  document.querySelectorAll('.admin-only').forEach((item) => {
    item.classList.toggle('hidden', state.user?.role !== 'admin');
  });
}

function showView(name) {
  Object.entries(els.views).forEach(([key, view]) => view.classList.toggle('hidden', key !== name));
  els.tabs.forEach((tab) => tab.classList.toggle('active', tab.dataset.view === name));

  if (name === 'orders') {
    loadOrders();
  }
}

async function loadProducts() {
  const params = new URLSearchParams({
    search: els.searchInput.value,
    category: els.categoryFilter.value
  });
  state.products = await api(`/api/products?${params.toString()}`);
  renderProducts();
  renderCart();
  renderAdminProducts();
  renderCategoryOptions();
}

function renderCategoryOptions() {
  const current = els.categoryFilter.value;
  const categories = [...new Set(state.products.map((product) => product.category))].sort();
  els.categoryFilter.innerHTML = '<option value="">All categories</option>';

  for (const category of categories) {
    const option = document.createElement('option');
    option.value = category;
    option.textContent = category;
    option.selected = category === current;
    els.categoryFilter.append(option);
  }
}

function renderProducts() {
  if (!state.products.length) {
    els.productGrid.innerHTML = '<p>No products found.</p>';
    return;
  }

  els.productGrid.innerHTML = state.products
    .map((product) => `
      <article class="product-card">
        <img src="${product.imageUrl}" alt="${product.name}">
        <div class="product-body">
          <span class="badge">${product.category}</span>
          <h2>${product.name}</h2>
          <p>${product.description}</p>
          <div class="price-row">
            <span class="price">${money(product.price)}</span>
            <span>${product.stock} in stock</span>
          </div>
          <button class="primary" data-add="${product._id}" ${product.stock < 1 ? 'disabled' : ''}>Add to cart</button>
        </div>
      </article>
    `)
    .join('');
}

function saveCart() {
  localStorage.setItem('cart', JSON.stringify(state.cart));
}

function addToCart(productId) {
  const product = state.products.find((item) => item._id === productId);
  const line = state.cart.find((item) => item.productId === productId);

  if (!product) {
    return;
  }

  if (line) {
    line.quantity += 1;
  } else {
    state.cart.push({ productId, quantity: 1 });
  }

  saveCart();
  renderCart();
}

function updateCart(productId, change) {
  const line = state.cart.find((item) => item.productId === productId);

  if (!line) {
    return;
  }

  line.quantity += change;
  state.cart = state.cart.filter((item) => item.quantity > 0);
  saveCart();
  renderCart();
}

function cartDetails() {
  return state.cart
    .map((line) => {
      const product = state.products.find((item) => item._id === line.productId);
      return product ? { ...line, product } : null;
    })
    .filter(Boolean);
}

function renderCart() {
  const lines = cartDetails();
  const totalQuantity = lines.reduce((sum, line) => sum + line.quantity, 0);
  const total = lines.reduce((sum, line) => sum + line.product.price * line.quantity, 0);

  els.cartCount.textContent = `${totalQuantity} item${totalQuantity === 1 ? '' : 's'}`;
  els.cartTotal.textContent = money(total);

  if (!lines.length) {
    els.cartItems.innerHTML = '<p>Your cart is empty.</p>';
    return;
  }

  els.cartItems.innerHTML = lines
    .map((line) => `
      <div class="cart-row">
        <div>
          <strong>${line.product.name}</strong>
          <p>${money(line.product.price)}</p>
        </div>
        <div class="qty">
          <button data-dec="${line.productId}">−</button>
          <span>${line.quantity}</span>
          <button data-inc="${line.productId}">+</button>
        </div>
      </div>
    `)
    .join('');
}

async function checkout() {
  if (!state.user) {
    els.authPanel.classList.remove('hidden');
    return;
  }

  const lines = cartDetails();
  if (!lines.length) {
    showMessage('Add at least one product before checkout.');
    return;
  }

  const order = await api('/api/orders', {
    method: 'POST',
    body: JSON.stringify({
      shippingAddress: els.shippingAddress.value,
      items: lines.map((line) => ({ productId: line.productId, quantity: line.quantity }))
    })
  });

  state.cart = [];
  saveCart();
  els.shippingAddress.value = '';
  await loadProducts();
  showMessage(`Order ${order._id.slice(-6)} placed successfully.`);
  showView('orders');
}

async function loadOrders() {
  if (!state.user) {
    els.ordersList.innerHTML = '<p>Please log in to track orders.</p>';
    return;
  }

  const orders = await api('/api/orders');
  if (!orders.length) {
    els.ordersList.innerHTML = '<p>No orders yet.</p>';
    return;
  }

  els.ordersList.innerHTML = orders
    .map((order) => `
      <article class="order-card">
        <header>
          <div>
            <strong>Order #${order._id.slice(-6)}</strong>
            <p>${new Date(order.createdAt).toLocaleString()}</p>
          </div>
          <span class="badge">${order.status}</span>
        </header>
        <p>${order.items.map((item) => `${item.quantity} × ${item.name}`).join(', ')}</p>
        <p>Total: <strong>${money(order.total)}</strong></p>
        ${state.user.role === 'admin' ? statusControl(order) : ''}
      </article>
    `)
    .join('');
}

function statusControl(order) {
  const statuses = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
  return `
    <select data-status="${order._id}">
      ${statuses.map((status) => `<option value="${status}" ${status === order.status ? 'selected' : ''}>${status}</option>`).join('')}
    </select>
  `;
}

function fillProductForm(product) {
  els.productId.value = product?._id || '';
  els.productName.value = product?.name || '';
  els.productCategory.value = product?.category || '';
  els.productImage.value = product?.imageUrl || '';
  els.productPrice.value = product?.price || '';
  els.productStock.value = product?.stock || '';
  els.productDescription.value = product?.description || '';
}

function renderAdminProducts() {
  if (state.user?.role !== 'admin') {
    return;
  }

  els.adminProducts.innerHTML = state.products
    .map((product) => `
      <div class="admin-item">
        <div>
          <strong>${product.name}</strong>
          <p>${money(product.price)} · ${product.stock} units</p>
        </div>
        <div class="admin-actions">
          <button data-edit="${product._id}">Edit</button>
          <button data-delete="${product._id}">Delete</button>
        </div>
      </div>
    `)
    .join('');
}

async function saveProduct(event) {
  event.preventDefault();

  const body = {
    name: els.productName.value,
    category: els.productCategory.value,
    imageUrl: els.productImage.value,
    price: Number(els.productPrice.value),
    stock: Number(els.productStock.value),
    description: els.productDescription.value
  };
  const id = els.productId.value;

  await api(id ? `/api/products/${id}` : '/api/products', {
    method: id ? 'PUT' : 'POST',
    body: JSON.stringify(body)
  });

  fillProductForm();
  await loadProducts();
  showMessage('Product saved.');
}

async function deleteProduct(id) {
  await api(`/api/products/${id}`, { method: 'DELETE' });
  await loadProducts();
  showMessage('Product deleted.');
}

els.authButton.addEventListener('click', () => {
  if (state.user) {
    logout();
  } else {
    els.authPanel.classList.remove('hidden');
  }
});

els.closeAuth.addEventListener('click', () => els.authPanel.classList.add('hidden'));
els.tabs.forEach((tab) => tab.addEventListener('click', () => showView(tab.dataset.view)));
els.modeButtons.forEach((button) => {
  button.addEventListener('click', () => {
    state.authMode = button.dataset.mode;
    els.modeButtons.forEach((item) => item.classList.toggle('active', item === button));
    els.authForm.querySelector('h2').textContent = state.authMode === 'login' ? 'Sign in' : 'Create account';
    els.authName.parentElement.classList.toggle('hidden', state.authMode === 'login');
  });
});

els.authForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const payload = {
    name: els.authName.value,
    email: els.authEmail.value,
    password: els.authPassword.value
  };
  const data = await api(`/api/auth/${state.authMode}`, {
    method: 'POST',
    body: JSON.stringify(payload)
  });

  persistSession(data);
  els.authPanel.classList.add('hidden');
  await loadProducts();
});

els.searchInput.addEventListener('input', () => loadProducts().catch((error) => showMessage(error.message)));
els.categoryFilter.addEventListener('change', () => loadProducts().catch((error) => showMessage(error.message)));
els.productGrid.addEventListener('click', (event) => {
  const productId = event.target.dataset.add;
  if (productId) {
    addToCart(productId);
  }
});

els.cartItems.addEventListener('click', (event) => {
  if (event.target.dataset.inc) {
    updateCart(event.target.dataset.inc, 1);
  }

  if (event.target.dataset.dec) {
    updateCart(event.target.dataset.dec, -1);
  }
});

els.checkoutButton.addEventListener('click', () => checkout().catch((error) => showMessage(error.message)));
els.refreshOrders.addEventListener('click', () => loadOrders().catch((error) => showMessage(error.message)));
els.ordersList.addEventListener('change', async (event) => {
  const id = event.target.dataset.status;

  if (id) {
    await api(`/api/orders/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status: event.target.value })
    });
    await loadOrders();
  }
});

els.productForm.addEventListener('submit', (event) => saveProduct(event).catch((error) => showMessage(error.message)));
els.clearProduct.addEventListener('click', () => fillProductForm());
els.adminProducts.addEventListener('click', (event) => {
  const editId = event.target.dataset.edit;
  const deleteId = event.target.dataset.delete;

  if (editId) {
    fillProductForm(state.products.find((product) => product._id === editId));
  }

  if (deleteId) {
    deleteProduct(deleteId).catch((error) => showMessage(error.message));
  }
});

els.authName.parentElement.classList.add('hidden');
renderShell();
loadProducts().catch((error) => showMessage(error.message));
