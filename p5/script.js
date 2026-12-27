// Product information is stored in JavaScript objects.
// The product cards are created dynamically from this array.
const products = [
  {id:1,name:'Wireless Headphones',category:'Tech',price:1499,emoji:'🎧',tag:'BESTSELLER',color:'#e6e9f5',description:'Comfortable sound for every day.'},
  {id:2,name:'Insulated Bottle',category:'Lifestyle',price:599,emoji:'🧴',tag:'EVERYDAY PICK',color:'#e4eee7',description:'Keep your drink close and fresh.'},
  {id:3,name:'Classic Watch',category:'Accessories',price:1899,emoji:'⌚',tag:'NEW ARRIVAL',color:'#f1e8dc',description:'A clean look that goes anywhere.'},
  {id:4,name:'Desk Lamp',category:'Lifestyle',price:899,emoji:'💡',tag:'SMART BUY',color:'#f5edd5',description:'A warm glow for your workspace.'},
  {id:5,name:'Bluetooth Speaker',category:'Tech',price:1199,emoji:'🔊',tag:'POPULAR',color:'#e8e2f1',description:'Bring your favourite sounds along.'},
  {id:6,name:'Everyday Backpack',category:'Accessories',price:1299,emoji:'🎒',tag:'TOP RATED',color:'#e9e6df',description:'Room for the things that matter.'},
  {id:7,name:'Coffee Mug',category:'Lifestyle',price:349,emoji:'☕',tag:'UNDER ₹500',color:'#f1e3df',description:'Make your coffee break better.'},
  {id:8,name:'Smart Band',category:'Tech',price:999,emoji:'⌁',tag:'GOOD VALUE',color:'#e0ebef',description:'A simple companion for active days.'}
];

let cart = JSON.parse(localStorage.getItem('shopnest-cart') || '{}');

const productGrid = document.getElementById('productGrid');
const searchInput = document.getElementById('searchInput');
const categoryFilter = document.getElementById('categoryFilter');
const cartCount = document.getElementById('cartCount');
const cartDrawer = document.getElementById('cartDrawer');
const cartOverlay = document.getElementById('cartOverlay');
const cartItems = document.getElementById('cartItems');
const cartTotal = document.getElementById('cartTotal');
const checkoutButton = document.getElementById('checkoutButton');
const checkoutModal = document.getElementById('checkoutModal');

function formatPrice(amount) {
  return new Intl.NumberFormat('en-IN', {style:'currency',currency:'INR',maximumFractionDigits:0}).format(amount);
}

function renderProducts() {
  const searchText = searchInput.value.trim().toLowerCase();
  const category = categoryFilter.value;
  const filtered = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchText) ||
      product.category.toLowerCase().includes(searchText);
    const matchesCategory = category === 'All' || product.category === category;
    return matchesSearch && matchesCategory;
  });

  productGrid.innerHTML = '';
  document.getElementById('emptyState').classList.toggle('hidden', filtered.length !== 0);

  filtered.forEach(product => {
    const card = document.createElement('article');
    card.className = 'product-card';
    card.innerHTML = `
      <div class="product-visual" style="background:${product.color}">
        <span aria-hidden="true">${product.emoji}</span>
        <small class="product-tag">${product.tag}</small>
      </div>
      <div class="product-info">
        <span class="category">${product.category}</span>
        <h3>${product.name}</h3>
        <div class="product-bottom">
          <span class="price">${formatPrice(product.price)}</span>
          <button class="add-button" data-product-id="${product.id}">+ Add to bag</button>
        </div>
      </div>`;
    productGrid.appendChild(card);
  });
}

function saveCart() {
  localStorage.setItem('shopnest-cart', JSON.stringify(cart));
}

function addToCart(productId) {
  cart[productId] = (cart[productId] || 0) + 1;
  saveCart();
  renderCart();
}

function changeQuantity(productId, change) {
  cart[productId] = (cart[productId] || 0) + change;
  if (cart[productId] <= 0) delete cart[productId];
  saveCart();
  renderCart();
}

function getCartSummary() {
  let count = 0;
  let total = 0;
  Object.entries(cart).forEach(([id, quantity]) => {
    const product = products.find(item => item.id === Number(id));
    if (product) {
      count += quantity;
      total += product.price * quantity;
    }
  });
  return {count,total};
}

function renderCart() {
  const {count,total} = getCartSummary();
  cartCount.textContent = count;
  cartTotal.textContent = formatPrice(total);
  checkoutButton.disabled = count === 0;
  cartItems.innerHTML = '';

  const entries = Object.entries(cart);
  if (entries.length === 0) {
    cartItems.innerHTML = '<div class="empty-cart"><p>Your bag is empty.</p><small>Add a product to get started.</small></div>';
  }

  entries.forEach(([id,quantity]) => {
    const product = products.find(item => item.id === Number(id));
    if (!product) return;
    const row = document.createElement('div');
    row.className = 'cart-row';
    row.innerHTML = `
      <div class="cart-thumb" style="background:${product.color}">${product.emoji}</div>
      <div>
        <h4>${product.name}</h4><small>${formatPrice(product.price)} each</small>
        <div class="quantity">
          <button data-change="-1" data-id="${product.id}" aria-label="Decrease quantity">−</button>
          <span>${quantity}</span>
          <button data-change="1" data-id="${product.id}" aria-label="Increase quantity">+</button>
        </div>
      </div>
      <span class="line-price">${formatPrice(product.price * quantity)}</span>`;
    cartItems.appendChild(row);
  });
}

function openCart() {
  cartDrawer.classList.add('open');
  cartDrawer.setAttribute('aria-hidden','false');
  cartOverlay.classList.remove('hidden');
}
function closeCart() {
  cartDrawer.classList.remove('open');
  cartDrawer.setAttribute('aria-hidden','true');
  cartOverlay.classList.add('hidden');
}

function openCheckoutPreview() {
  const {total} = getCartSummary();
  const previewItems = document.getElementById('previewItems');
  previewItems.innerHTML = '';
  Object.entries(cart).forEach(([id,quantity]) => {
    const product = products.find(item => item.id === Number(id));
    if (!product) return;
    const row = document.createElement('div');
    row.className = 'preview-row';
    row.innerHTML = `<span>${product.name} × ${quantity}</span><strong>${formatPrice(product.price * quantity)}</strong>`;
    previewItems.appendChild(row);
  });
  document.getElementById('previewTotal').textContent = formatPrice(total);
  checkoutModal.classList.remove('hidden');
}

productGrid.addEventListener('click', event => {
  const button = event.target.closest('[data-product-id]');
  if (button) addToCart(Number(button.dataset.productId));
});
cartItems.addEventListener('click', event => {
  const button = event.target.closest('[data-change]');
  if (button) changeQuantity(Number(button.dataset.id), Number(button.dataset.change));
});
searchInput.addEventListener('input', renderProducts);
categoryFilter.addEventListener('change', renderProducts);
document.getElementById('cartButton').addEventListener('click', openCart);
document.getElementById('closeCart').addEventListener('click', closeCart);
cartOverlay.addEventListener('click', closeCart);
checkoutButton.addEventListener('click', openCheckoutPreview);
document.getElementById('closeModal').addEventListener('click', () => checkoutModal.classList.add('hidden'));
document.getElementById('finishButton').addEventListener('click', () => checkoutModal.classList.add('hidden'));
checkoutModal.addEventListener('click', event => {
  if (event.target === checkoutModal) checkoutModal.classList.add('hidden');
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    closeCart();
    checkoutModal.classList.add('hidden');
  }
});

renderProducts();
renderCart();
