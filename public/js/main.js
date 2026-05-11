// 1. Using random placeholder images for now. Replace these with your own /images/... paths later!
const products = [
   { id: 1, name: "Fresh Apples (1kg)", price: 120, category: "fruit", image: "/images/apple.jpg" },
    { id: 2, name: "Bananas (1 Dozen)", price: 60, category: "fruit", image: "/images/banana.jpg" },
    { id: 3, name: "Oranges (1kg)", price: 90, category: "fruit", image: "/images/orange.jpg" },
    { id: 4, name: "Grapes (500g)", price: 80, category: "fruit", image: "/images/grapes.jpg" },
    { id: 5, name: "Ruled Notebook (Pack of 6)", price: 250, category: "stationery", image: "/images/notebook.jpg" },
    { id: 6, name: "Blue Ballpoint Pen", price: 10, category: "stationery", image: "/images/pen.jpg" },
    { id: 7, name: "Pencil Set (Pack of 10)", price: 40, category: "stationery", image: "/images/pencil.jpg" },
    { id: 8, name: "Wings Of Fire", price: 185, category: "stationery", image: "/images/Wings Of Fire.jpg" },
    { id: 8, name: "geometry", price: 115, category: "stationery", image: "/images/geometry.jpg" },
    { id: 9, name: "strawberry(400g)", price: 120, category: "fruit", image: "/images/strawberry.jpg" },
    { id: 10, name: "Guava(6 pcs)", price: 50, category: "fruit", image: "/images/Guava.jpg" },
    { id: 11, name: "scissors", price: 40, category: "stationery", image: "/images/scissors.jpg" }
];

let cart = [];
let currentCategory = 'all'; 

function renderProducts() {
    const grid = document.getElementById('product-grid');
    const title = document.getElementById('category-title');
    const searchQuery = document.getElementById('search-input').value.toLowerCase();
    
    grid.innerHTML = '';

    let filteredProducts = currentCategory !== 'all' 
        ? products.filter(p => p.category === currentCategory) 
        : products;

    if (searchQuery) {
        filteredProducts = filteredProducts.filter(p => p.name.toLowerCase().includes(searchQuery));
        title.innerText = `Search Results for "${searchQuery}"`;
    } else {
        title.innerText = currentCategory === 'all' ? 'All Products' : currentCategory.charAt(0).toUpperCase() + currentCategory.slice(1) + 's';
    }

    if (filteredProducts.length === 0) {
        grid.innerHTML = '<p style="grid-column: 1 / -1; color: #777; font-size: 18px;">No products found matching your search.</p>';
        return;
    }

    filteredProducts.forEach(product => {
        const card = document.createElement('div');
        card.className = 'product-card';
        // 2. Change how the card is built to show an HTML <img> tag
        card.innerHTML = `
            <img src="${product.image}" alt="${product.name}" class="product-image" onerror="this.src='https://via.placeholder.com/200?text=No+Image'">
            <div class="product-title">${product.name}</div>
            <div class="product-price">₹${product.price}</div>
            <button class="btn-add" onclick="addToCart(${product.id})">Add to Cart</button>
        `;
        grid.appendChild(card);
    });
}

function filterProducts(category) { 
    currentCategory = category;
    document.getElementById('search-input').value = ''; 
    renderProducts(); 
}

function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    const existingItem = cart.find(item => item.id === productId);

    if (existingItem) existingItem.quantity += 1;
    else cart.push({ ...product, quantity: 1 });
    
    updateCartUI();
}

function updateCartUI() {
    const container = document.getElementById('cart-items-container');
    container.innerHTML = '';
    let total = 0, count = 0;

    if (cart.length === 0) {
        container.innerHTML = '<p style="color: #777;">Your cart is empty.</p>';
    } else {
        cart.forEach((item, index) => {
            total += item.price * item.quantity;
            count += item.quantity;
            container.innerHTML += `
                <div class="cart-item">
                    <div><strong>${item.name}</strong><br><small>₹${item.price} x ${item.quantity}</small></div>
                    <strong style="color:red; cursor:pointer; padding: 5px;" onclick="removeFromCart(${index})">X</strong>
                </div>`;
        });
    }
    document.getElementById('cart-count').innerText = count;
    document.getElementById('cart-total-price').innerText = `₹${total}`;
}

function removeFromCart(index) {
    cart.splice(index, 1);
    updateCartUI();
}

async function handleCheckout(event) {
    event.preventDefault();
    if (cart.length === 0) return showModal('Error', 'Your cart is empty!');

    const name = document.getElementById('customer-name').value;
    const email = document.getElementById('customer-email').value;
    const address = document.getElementById('customer-address').value;
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    try {
        const response = await fetch('/api/order', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, address, cart, total })
        });
        const result = await response.json();
        if (response.ok) {
            showModal('Success!', 'Order Placed! Order ID: ' + result.orderId);
            cart = []; updateCartUI(); document.getElementById('checkout-form').reset();
        } else {
            showModal('Error', result.message);
        }
    } catch (error) {
        showModal('Error', 'Failed to connect to the server.');
    }
}

// --- Custom Modal Logic ---
function showModal(title, text) {
    document.getElementById('modal-title').innerText = title;
    document.getElementById('modal-text').innerText = text;
    document.getElementById('message-modal').style.display = 'flex';
}

function closeModal() { document.getElementById('message-modal').style.display = 'none'; }

function showConfirmModal(title, text, onConfirm) {
    document.getElementById('confirm-title').innerText = title;
    document.getElementById('confirm-text').innerText = text;
    document.getElementById('confirm-modal').style.display = 'flex';

    const yesBtn = document.getElementById('btn-confirm-yes');
    const newYesBtn = yesBtn.cloneNode(true);
    yesBtn.parentNode.replaceChild(newYesBtn, yesBtn);

    newYesBtn.addEventListener('click', () => {
        closeConfirmModal();
        onConfirm();
    });
}

function closeConfirmModal() { document.getElementById('confirm-modal').style.display = 'none'; }


// --- Track & Cancel Order Logic ---
function openTrackModal() {
    document.getElementById('track-modal').style.display = 'flex';
    document.getElementById('track-result').style.display = 'none';
    document.getElementById('track-form').reset();
}

function closeTrackModal() { document.getElementById('track-modal').style.display = 'none'; }

async function handleTrackOrder(event) {
    event.preventDefault();
    const orderId = document.getElementById('track-order-id').value;
    const resultDiv = document.getElementById('track-result');
    
    try {
        const response = await fetch(`/api/order/${orderId}`);
        const result = await response.json();
        
        if (response.ok) {
            const status = result.status || 'Pending';
            const badgeClass = status === 'Cancelled' ? 'badge-cancelled' : 'badge-pending';
            
            let html = `
                <p><strong>Name:</strong> ${result.customer_name}</p>
                <p><strong>Address:</strong> ${result.customer_address || 'Not Provided'}</p>
                <p><strong>Total Amount:</strong> ₹${result.total_amount}</p>
                <p><strong>Current Status:</strong> <span class="status-badge ${badgeClass}">${status}</span></p>
            `;
            
            if (status === 'Pending') {
                html += `<button class="btn-cancel-sm" onclick="cancelMyOrder(${result.id})">Cancel My Order</button>`;
            }
            
            resultDiv.innerHTML = html;
            resultDiv.style.display = 'block';
        } else {
            resultDiv.innerHTML = `<p style="color: red; font-weight: bold;">${result.message}</p>`;
            resultDiv.style.display = 'block';
        }
    } catch (error) {
        resultDiv.innerHTML = `<p style="color: red;">Failed to connect to server.</p>`;
        resultDiv.style.display = 'block';
    }
}

function cancelMyOrder(orderId) {
    showConfirmModal('Cancel Order', 'Are you sure you want to permanently cancel your order?', async () => {
        try {
            const response = await fetch(`/api/order/${orderId}/cancel`, { method: 'PUT' });
            if (response.ok) {
                showModal('Success', 'Your order was cancelled successfully.');
                closeTrackModal();
            } else {
                showModal('Error', 'Failed to cancel order.');
            }
        } catch (error) {
            showModal('Error', 'An error occurred.');
        }
    });
}

// Initialize
renderProducts();