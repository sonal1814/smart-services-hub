// Cart functionality
let cart = [];

// Load cart from localStorage
if (localStorage.getItem('cart')) {
  cart = JSON.parse(localStorage.getItem('cart'));
  updateCartCount();
}

// Authentication
let users = JSON.parse(localStorage.getItem('users')) || [];
let loggedIn = localStorage.getItem('loggedIn') === 'true';
let userRole = localStorage.getItem('userRole') || 'user';

// Get stored user credentials for API calls
function getStoredCredentials() {
  const email = localStorage.getItem('userEmail');
  const password = localStorage.getItem('userPassword');
  return email && password ? { email, password } : null;
}

// Check if user is admin
function isAdmin() {
  return userRole === 'admin';
}

// Update navigation based on login status and role
function updateNav() {
  const authLink = document.getElementById('auth-link');
  const adminLink = document.getElementById('admin-link') || document.querySelector('a[href="admin.html"]');
  const userName = localStorage.getItem('userName') || '';
  
  // Refresh role from localStorage to ensure it's up to date
  userRole = localStorage.getItem('userRole') || 'user';
  
  if (authLink) {
    if (loggedIn && userName) {
      authLink.innerHTML = `<span style="color: #8b5cf6; font-weight: 600;">Welcome, ${userName}</span> | <span style="cursor: pointer;">Logout</span>`;
      authLink.href = '#';
      authLink.onclick = (e) => {
        e.preventDefault();
        logout();
        return false;
      };
    } else {
      authLink.textContent = 'Login';
      authLink.href = 'login.html';
      authLink.onclick = null;
    }
  }
  
  // Show/hide admin link based on user role
  if (adminLink) {
    if (loggedIn && isAdmin()) {
      adminLink.style.display = 'inline-block';
    } else {
      adminLink.style.display = 'none';
    }
  }
}


// Logout function
function logout() {
  loggedIn = false;
  userRole = 'user';
  localStorage.removeItem('loggedIn');
  localStorage.removeItem('userRole');
  localStorage.removeItem('userEmail');
  localStorage.removeItem('userPassword');
  localStorage.removeItem('userName');
  alert('Logged out successfully!');
  window.location.href = 'index.html';
}


// Add to cart functionality
function addToCart(serviceName, price) {
  if (!loggedIn) {
    alert('Please login to add services to cart!');
    window.location.href = 'login.html';
    return;
  }
  cart.push({
    service: serviceName,
    price: price,
    date: new Date().toLocaleDateString(),
    time: '09:00'
  });
  localStorage.setItem('cart', JSON.stringify(cart));
  updateCartCount();
  alert(`${serviceName} added to cart!`);
}

// Update cart count
function updateCartCount() {
  const cartCountEl = document.getElementById('cart-count');
  if (cartCountEl) {
    cartCountEl.textContent = cart.length;
  }
}

// Load and display cart items with billing calculation
function loadCart() {
  const cartItemsDiv = document.getElementById('cart-items');
  const subtotalSpan = document.getElementById('subtotal');
  const taxSpan = document.getElementById('tax');
  const totalSpan = document.getElementById('total');

  if (!cartItemsDiv) return;

  if (cart.length === 0) {
    cartItemsDiv.innerHTML = '<p style="text-align: center; padding: 2rem; color: var(--text-gray);">Your cart is empty.</p>';
    if (subtotalSpan) subtotalSpan.textContent = '0';
    if (taxSpan) taxSpan.textContent = '0';
    if (totalSpan) totalSpan.textContent = '0';
    return;
  }

  cartItemsDiv.innerHTML = '';
  let subtotal = 0;

  cart.forEach((item, index) => {
    subtotal += item.price;
    const cartItem = document.createElement('div');
    cartItem.className = 'cart-item';
    cartItem.innerHTML = `
      <div class="cart-item-details">
        <h4>${item.service}</h4>
        <p>Date: <input type="date" value="${item.date}" onchange="updateCartDate(${index}, this.value)"></p>
        <p>Time: <input type="time" value="${item.time || '09:00'}" onchange="updateCartTime(${index}, this.value)"></p>
      </div>
      <div class="cart-item-price">₹${item.price}</div>
      <button class="cart-item-remove" onclick="removeFromCart(${index})">
        <i class="ph ph-trash"></i>
      </button>
    `;
    cartItemsDiv.appendChild(cartItem);
  });

  const tax = Math.round(subtotal * 0.03);
  const total = subtotal + tax;

  if (subtotalSpan) subtotalSpan.textContent = subtotal;
  if (taxSpan) taxSpan.textContent = tax;
  if (totalSpan) totalSpan.textContent = total;
}

// Update cart date
function updateCartDate(index, value) {
  cart[index].date = value;
  localStorage.setItem('cart', JSON.stringify(cart));
}

// Update cart time
function updateCartTime(index, value) {
  cart[index].time = value;
  localStorage.setItem('cart', JSON.stringify(cart));
}

// Remove item from cart
function removeFromCart(index) {
  cart.splice(index, 1);
  localStorage.setItem('cart', JSON.stringify(cart));
  updateCartCount();
  loadCart();
}

// Generate order ID
function generateOrderId() {
  return 'ORD-' + Math.floor(1000 + Math.random() * 9000);
}

// Process checkout with payment method selection
async function processCheckout() {
  if (cart.length === 0) {
    alert('Your cart is empty!');
    return;
  }
  
  // Get the service address
  const addressInput = document.getElementById('service-address');
  const serviceAddress = addressInput ? addressInput.value.trim() : '';
  
  if (!serviceAddress) {
    alert('Please enter your service address!');
    addressInput.focus();
    return;
  }
  
  // Get the mobile number
  const mobileInput = document.getElementById('mobile-number');
  const mobileNumber = mobileInput ? mobileInput.value.trim() : '';
  
  // Validate mobile number (10 digits)
  const mobileRegex = /^\d{10}$/;
  if (!mobileNumber) {
    alert('Please enter your preferred mobile number!');
    mobileInput.focus();
    return;
  }
  if (!mobileRegex.test(mobileNumber)) {
    alert('Please enter a valid 10-digit mobile number!');
    mobileInput.focus();
    return;
  }
  
  const paymentMethod = document.querySelector('input[name="payment-method"]:checked').value;

  
  // Get existing orders from localStorage or initialize empty array
  const orders = JSON.parse(localStorage.getItem('orders')) || [];
  
  // Get user name from localStorage
  const userName = localStorage.getItem('userName') || 'Guest User';
  
  try {
    for (const item of cart) {
      const orderId = generateOrderId();
      
      // Create order object with address and mobile
      const orderData = {
        id: orderId,
        customer: userName,
        service: item.service,
        date: item.date,
        time: item.time,
        address: serviceAddress,
        mobile: mobileNumber,
        total: item.price,
        tax: Math.round(item.price * 0.03),
        grandTotal: item.price + Math.round(item.price * 0.03),
        paymentMethod: paymentMethod,
        paymentStatus: 'Pending',
        status: 'Pending'
      };

      
      // Save to backend via API
      console.log('App: Saving order to backend:', orderData.id);
      const result = await api.createOrder(orderData);
      
      if (result.error) {
        console.error('App: Failed to create order:', result.error);
        throw new Error('Failed to create order: ' + result.error);
      }
      
      console.log('App: Order saved successfully:', result);
      
      // Also save to localStorage for confirmation page
      orders.push(orderData);

    }
    
    // Save orders to localStorage
    localStorage.setItem('orders', JSON.stringify(orders));
    
    // Clear cart
    cart = [];
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    
    // Store recent order IDs for highlighting on history page
    const recentOrderIds = orders.map(o => o.id);
    localStorage.setItem('recentOrderIds', JSON.stringify(recentOrderIds));
    
    // Show success message with order IDs
    const orderIdList = recentOrderIds.join(', ');
    alert(`Booking confirmed successfully!\n\nOrder ID(s): ${orderIdList}`);
    
    // Redirect to history page
    window.location.href = 'history.html';
  } catch (err) {
    console.error('App: Checkout error:', err);
    alert('Failed to process booking. Please try again. Error: ' + err.message);
  }


}

// Checkout function
function checkout() {
  if (cart.length === 0) {
    alert('Your cart is empty!');
    return;
  }
  
  // Store orders in history (one order per item for admin tracking)
  const orders = JSON.parse(localStorage.getItem('orders')) || [];
  const orderDate = new Date().toLocaleDateString();
  
  cart.forEach(item => {
    orders.push({
      id: generateOrderId(),
      customer: 'Guest User',
      service: item.service,
      date: orderDate,
      total: item.price,
      status: 'Pending'
    });
  });
  
  localStorage.setItem('orders', JSON.stringify(orders));
  
  // Clear cart
  cart = [];
  localStorage.setItem('cart', JSON.stringify(cart));
  updateCartCount();
  
  // Redirect to confirmation
  window.location.href = 'confirmation.html';
}

// Search functionality
const searchInput = document.getElementById('search-input');
if (searchInput) {
  searchInput.addEventListener('input', function(e) {
    const searchTerm = e.target.value.toLowerCase();
    const serviceCards = document.querySelectorAll('.service-card');
    
    serviceCards.forEach(card => {
      const serviceName = card.querySelector('h3').textContent.toLowerCase();
      const category = card.dataset.category ? card.dataset.category.toLowerCase() : '';
      
      if (serviceName.includes(searchTerm) || category.includes(searchTerm)) {
        card.style.display = 'block';
      } else {
        card.style.display = 'none';
      }
    });
  });
}

// Filter functionality
const filterBtns = document.querySelectorAll('.filter-btn');
if (filterBtns.length > 0) {
  filterBtns.forEach(btn => {
    btn.addEventListener('click', function() {
      // Update active state
      filterBtns.forEach(b => b.classList.remove('active'));
      this.classList.add('active');
      
      const filter = this.dataset.filter;
      const serviceCards = document.querySelectorAll('.service-card');
      
      serviceCards.forEach(card => {
        const category = card.dataset.category;
        
        if (filter === 'All' || category === filter) {
          card.style.display = 'block';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });
}

// Category click in hero
const categories = document.querySelectorAll('.category');
if (categories.length > 0) {
  categories.forEach(cat => {
    cat.addEventListener('click', function() {
      const category = this.dataset.category;
      
      // Update filter buttons
      filterBtns.forEach(btn => {
        if (btn.dataset.filter === category) {
          btn.classList.add('active');
        } else {
          btn.classList.remove('active');
        }
      });
      
      // Filter services
      const serviceCards = document.querySelectorAll('.service-card');
      serviceCards.forEach(card => {
        const cardCategory = card.dataset.category;
        
        if (category === 'All' || cardCategory === category) {
          card.style.display = 'block';
        } else {
          card.style.display = 'none';
        }
      });
      
      // Scroll to services
      document.getElementById('services').scrollIntoView({ behavior: 'smooth' });
    });
  });
}

// Chat widget toggle
function toggleChat() {
  const chatWindow = document.getElementById('chat-window');
  if (chatWindow) {
    chatWindow.classList.toggle('show');
  }
}

// Send chat message (static - no AI)
function sendMessage() {
  const chatInput = document.getElementById('chat-input');
  const chatMessages = document.getElementById('chat-messages');
  
  if (!chatInput || !chatMessages) return;
  
  const message = chatInput.value.trim();
  if (!message) return;
  
  // Add user message
  const userMsg = document.createElement('div');
  userMsg.className = 'chat-msg user';
  userMsg.textContent = message;
  chatMessages.appendChild(userMsg);
  
  chatInput.value = '';
  
  // Scroll to bottom
  chatMessages.scrollTop = chatMessages.scrollHeight;
  
  // Simulate response after delay
  setTimeout(() => {
    const aiMsg = document.createElement('div');
    aiMsg.className = 'chat-msg ai';
    aiMsg.textContent = 'Thank you for your message! Our team will get back to you shortly. For urgent inquiries, please call our support line.';
    chatMessages.appendChild(aiMsg);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }, 1000);
}

// Custom service request (static - no AI)
function requestCustomService() {
  const input = document.getElementById('custom-service-input');
  if (!input) return;
  
  const requirement = input.value.trim();
  if (!requirement) {
    alert('Please describe your requirement');
    return;
  }
  
  alert('Thank you for your request! We will review your requirement and get back to you within 24 hours.');
  input.value = '';
}

// Load history
async function loadHistory() {
  const historyList = document.getElementById('history-list');
  const noHistory = document.getElementById('no-history');
  const orders = await api.getOrders();
  
  if (historyList && orders.length > 0) {
    historyList.innerHTML = '';
    if (noHistory) noHistory.style.display = 'none';
    
    orders.forEach(order => {
      const historyItem = document.createElement('div');
      historyItem.className = 'history-item';
      historyItem.innerHTML = `
        <div>
          <h4>Order on ${order.date}</h4>
<p>Order ID: ${order.id} | Date: ${order.date}</p>
<p>Status: <span class="status-pill pill-${order.status.toLowerCase()}">${order.status}</span></p>
        </div>
        <div class="price">₹${order.total}</div>
      `;
      historyList.appendChild(historyItem);
    });
  } else if (noHistory) {
    noHistory.style.display = 'block';
  }
}

// Hamburger menu toggle
const hamburger = document.querySelector('.hamburger');
if (hamburger) {
  hamburger.addEventListener('click', () => {
    const nav = document.querySelector('.nav');
    if (nav) {
      nav.classList.toggle('show');
    }
  });
}

// Login form validation
const loginForm = document.getElementById('login-form');
if (loginForm) {
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const errorDiv = document.getElementById('login-error');
    errorDiv.textContent = '';
    if (!email || !password) {
      errorDiv.textContent = 'Please fill in all fields.';
      return;
    }
    const user = await api.login({email, password});
    if (user.error) {
      errorDiv.textContent = user.error;
      return;
    }
    loggedIn = true;
    userRole = user.role || 'user';
    localStorage.setItem('loggedIn', 'true');
    localStorage.setItem('userRole', userRole);
    localStorage.setItem('userEmail', email);
    localStorage.setItem('userPassword', password);
    localStorage.setItem('userName', user.name || email.split('@')[0]);
    window.location.href = 'index.html';

  });
}

// Signup form validation
const signupForm = document.getElementById('signup-form');
if (signupForm) {
  signupForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirm-password').value;
    const errorDiv = document.getElementById('signup-error');
    errorDiv.textContent = '';
    if (!name || !email || !password || !confirmPassword) {
      errorDiv.textContent = 'Please fill in all fields.';
      return;
    }
    if (password !== confirmPassword) {
      errorDiv.textContent = 'Passwords do not match.';
      return;
    }
    const result = await api.register({name, email, password});
    if (result.error) {
      errorDiv.textContent = result.error;
      return;
    }
    alert('Signup successful! Please login.');
    window.location.href = 'login.html';
  });
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
  updateNav();
  
  // Load cart if on cart page
  if (window.location.pathname.includes('cart.html')) {
    loadCart();
  }
  
  // Load history if on history page
  if (window.location.pathname.includes('history.html')) {
    loadHistory();
  }
  
  // Add enter key support for chat
  const chatInput = document.getElementById('chat-input');
  if (chatInput) {
    chatInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        sendMessage();
      }
    });
  }
  
  // Add enter key support for custom service
  const customServiceInput = document.getElementById('custom-service-input');
  if (customServiceInput) {
    customServiceInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        requestCustomService();
      }
    });
  }
});
