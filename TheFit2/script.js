// -----------------------------
// GLOBAL VARIABLES
// -----------------------------
let products = JSON.parse(localStorage.getItem("products")) || [
  // Initial sample products
  { id: 1, name: "Oversized Graphic Tee", price: 79, category: "men", image: "https://via.placeholder.com/300x400?text=Men+Tee" },
  { id: 2, name: "Utility Cargo Pants", price: 99, category: "men", image: "https://via.placeholder.com/300x400?text=Men+Cargo" },
  { id: 3, name: "Denim Shacket", price: 129, category: "men", image: "https://via.placeholder.com/300x400?text=Men+Shacket" },
  { id: 4, name: "Ribbed Crop Top", price: 69, category: "women", image: "https://via.placeholder.com/300x400?text=Women+Crop+Top" },
  { id: 5, name: "Parachute Cargo Skirt", price: 89, category: "women", image: "https://via.placeholder.com/300x400?text=Women+Skirt" },
  { id: 6, name: "Metallic Puffer Jacket", price: 149, category: "women", image: "https://via.placeholder.com/300x400?text=Women+Jacket" },
  { id: 7, name: "Mini Hoodie Set", price: 79, category: "kids", image: "https://via.placeholder.com/300x400?text=Kids+Hoodie" },
  { id: 8, name: "Denim Co-ord Set", price: 89, category: "kids", image: "https://via.placeholder.com/300x400?text=Kids+Denim" },
  { id: 9, name: "Street Graphic Tee", price: 59, category: "kids", image: "https://via.placeholder.com/300x400?text=Kids+Tee" }
];
localStorage.setItem("products", JSON.stringify(products));

let cart = JSON.parse(localStorage.getItem("cart")) || [];

// -----------------------------
// ADMIN DASHBOARD FUNCTIONS
// -----------------------------
function initAdmin() {
  const form = document.getElementById("add-product-form");
  const adminList = document.getElementById("admin-product-list");
  if (!form || !adminList) return;

  renderAdminProducts();

  form.addEventListener("submit", e => {
    e.preventDefault();
    const newProduct = {
      id: Date.now(),
      name: document.getElementById("product-name").value,
      category: document.getElementById("product-category").value.toLowerCase(),
      price: parseFloat(document.getElementById("product-price").value),
      image: document.getElementById("product-image").value
    };
    products.push(newProduct);
    saveProducts();
    renderAdminProducts();
    renderProductsPage();
    form.reset();
  });

  function renderAdminProducts() {
    adminList.innerHTML = "";
    products.forEach(prod => {
      const card = document.createElement("div");
      card.classList.add("admin-product-card");
      card.innerHTML = `
        <img src="${prod.image}" alt="${prod.name}">
        <div class="product-info">
          <h4>${prod.name}</h4>
          <p>₹${prod.price}</p>
          <p>Category: ${prod.category}</p>
          <div class="admin-actions">
            <button class="edit-btn">Edit</button>
            <button class="remove-btn">Remove</button>
          </div>
        </div>
      `;

      card.querySelector(".remove-btn").addEventListener("click", () => {
        products = products.filter(p => p.id !== prod.id);
        saveProducts();
        renderAdminProducts();
        renderProductsPage();
      });

      card.querySelector(".edit-btn").addEventListener("click", () => {
        document.getElementById("product-name").value = prod.name;
        document.getElementById("product-price").value = prod.price;
        document.getElementById("product-image").value = prod.image;
        document.getElementById("product-category").value = prod.category;
        products = products.filter(p => p.id !== prod.id);
        saveProducts();
        renderAdminProducts();
        renderProductsPage();
      });

      adminList.appendChild(card);
    });
  }

  function saveProducts() {
    localStorage.setItem("products", JSON.stringify(products));
  }
}

// -----------------------------
// PRODUCTS PAGE FUNCTIONS
// -----------------------------
function initProductsPage() {
  renderProductsPage();

  // FILTER BUTTONS
  const filterBtns = document.querySelectorAll(".filter-btn");
  filterBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelector(".filter-btn.active")?.classList.remove("active");
      btn.classList.add("active");
      renderProductsPage(btn.dataset.category);
    });
  });
}

function renderProductsPage(filterCategory = "all") {
  const productGrid = document.getElementById("product-grid");
  if (!productGrid) return;

  let filtered = filterCategory === "all" ? products : products.filter(p => p.category === filterCategory);

  productGrid.innerHTML = "";
  filtered.forEach(prod => {
    const card = document.createElement("div");
    card.classList.add("product-card");
    card.innerHTML = `
      <img src="${prod.image}" alt="${prod.name}">
      <div class="product-info">
        <h4>${prod.name}</h4>
        <p>₹${prod.price}</p>
        <div class="product-actions">
          <button class="product-btn add-cart">Add to Cart</button>
          <button class="product-btn buy-now">Buy Now</button>
        </div>
      </div>
    `;

    card.querySelector(".add-cart").addEventListener("click", () => addToCart(prod.id));
    card.querySelector(".buy-now").addEventListener("click", () => {
      addToCart(prod.id);
      window.location.href = "cart.html";
    });

    productGrid.appendChild(card);
  });
}

// -----------------------------
// CART FUNCTIONS
// -----------------------------
function addToCart(productId) {
  const prod = products.find(p => p.id === productId);
  if (!prod) return;

  const existing = cart.find(p => p.id === productId);
  if (existing) existing.qty += 1;
  else cart.push({ ...prod, qty: 1 });

  localStorage.setItem("cart", JSON.stringify(cart));
  showToast(`${prod.name} added to cart!`);
}

function initCartPage() {
  const cartItemsDiv = document.getElementById("cart-items");
  const totalPriceEl = document.getElementById("total-price");
  if (!cartItemsDiv || !totalPriceEl) return;

  renderCart();

  function renderCart() {
    cartItemsDiv.innerHTML = "";
    let total = 0;

    if (cart.length === 0) {
      cartItemsDiv.innerHTML = "<p>Your cart is empty.</p>";
      totalPriceEl.textContent = "Total: ₹0";
      return;
    }

    cart.forEach(item => {
      total += item.price * item.qty;

      const card = document.createElement("div");
      card.classList.add("product-card");
      card.innerHTML = `
        <img src="${item.image}" alt="${item.name}">
        <div class="product-info">
          <h4>${item.name}</h4>
          <p>₹${item.price} × ${item.qty}</p>
          <div class="product-actions">
            <button class="product-btn remove-item">Remove</button>
          </div>
        </div>
      `;
      card.querySelector(".remove-item").addEventListener("click", () => removeFromCart(item.id));
      cartItemsDiv.appendChild(card);
    });

    totalPriceEl.textContent = `Total: ₹${total}`;
  }

  function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    localStorage.setItem("cart", JSON.stringify(cart));
    renderCart();
  }
}

// -----------------------------
// TOAST
// -----------------------------
function showToast(message) {
  let toast = document.getElementById("toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "toast";
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.className = "toast show";
  setTimeout(() => (toast.className = toast.className.replace("show", "")), 2000);
}
// Toggle between login and register forms
const loginCard = document.getElementById('login-card');
const registerCard = document.getElementById('register-card');
const toggleForms = document.querySelectorAll('.toggle-form');

toggleForms.forEach(toggle => {
  toggle.addEventListener('click', () => {
    loginCard.style.display = loginCard.style.display === 'none' ? 'block' : 'none';
    registerCard.style.display = registerCard.style.display === 'none' ? 'block' : 'none';
  });
});

// ----- Registration -----
const registerForm = document.getElementById('register-form');

registerForm.addEventListener('submit', (e) => {
  e.preventDefault();
  
  const name = registerForm.name.value.trim();
  const email = registerForm.email.value.trim().toLowerCase();
  const password = registerForm.password.value;
  const confirmPassword = registerForm.confirmPassword.value;

  if (password !== confirmPassword) {
    alert('Passwords do not match!');
    return;
  }

  let users = JSON.parse(localStorage.getItem('users')) || [];

  // Check if user already exists
  if (users.find(u => u.email === email)) {
    alert('User already registered with this email.');
    return;
  }

  // Save user
  users.push({ name, email, password });
  localStorage.setItem('users', JSON.stringify(users));
  alert('Registration successful! You can now login.');

  // Switch to login form
  loginCard.style.display = 'block';
  registerCard.style.display = 'none';
  registerForm.reset();
});

// ----- Login -----
const loginForm = document.getElementById('login-form');

loginForm.addEventListener('submit', (e) => {
  e.preventDefault();

  const email = loginForm.email.value.trim().toLowerCase();
  const password = loginForm.password.value;

  let users = JSON.parse(localStorage.getItem('users')) || [];
  const user = users.find(u => u.email === email && u.password === password);

  if (user) {
    // Save logged-in user to localStorage
    localStorage.setItem('loggedInUser', JSON.stringify(user));
    alert(`Welcome back, ${user.name}!`);
    // Redirect to index.html
    window.location.href = 'index.html';
  } else {
    alert('Invalid email or password.');
  }
});
