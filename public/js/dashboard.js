document.addEventListener("DOMContentLoaded", fetchOrders);

async function fetchOrders() {
    const tbody = document.getElementById('orders-tbody');
    
    try {
        const response = await fetch('/api/orders');
        const orders = await response.json();
        
        tbody.innerHTML = ''; 

        if (orders.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" style="text-align: center;">No orders found.</td></tr>';
            return;
        }

        orders.forEach(order => {
            const items = typeof order.items === 'string' ? JSON.parse(order.items) : order.items;
            const itemsListHTML = items.map(item => `<li>${item.name} (x${item.quantity})</li>`).join('');
            const date = new Date(order.created_at).toLocaleString();

            const status = order.status || 'Pending';
            const statusClass = status === 'Cancelled' ? 'status-cancelled' : 'status-pending';
            
            const actionHTML = status === 'Pending' 
                ? `<button class="btn-cancel" onclick="cancelOrder(${order.id})">Cancel Order</button>` 
                : `<span style="color: #999;">-</span>`;

            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>#${order.id}</td>
                <td>${order.customer_name}<br><small style="color:gray">${order.customer_email}</small><br><small style="color:#2874f0">📍 ${order.customer_address || 'No Address'}</small></td>
                <td><ul class="item-list ${statusClass}">${itemsListHTML}</ul></td>
                <td style="font-weight:bold; color: #388e3c;">₹${order.total_amount}</td>
                <td>${date}</td>
                <td class="${statusClass}">${status}</td>
                <td>${actionHTML}</td>
            `;
            tbody.appendChild(tr);
        });
        
    } catch (error) {
        console.error("Error fetching orders:", error);
        tbody.innerHTML = '<tr><td colspan="7" style="color: red; text-align: center;">Error loading orders. Is the server running?</td></tr>';
    }
}

// --- Custom Modal Logic (Replaces the ugly browser alerts) ---
function showModal(title, text) {
    document.getElementById('modal-title').innerText = title;
    document.getElementById('modal-text').innerText = text;
    document.getElementById('message-modal').style.display = 'flex';
}

function closeModal() { document.getElementById('message-modal').style.display = 'none'; }

// NEW: Function to show our beautiful confirmation popup
function showConfirmModal(title, text, onConfirm) {
    document.getElementById('confirm-title').innerText = title;
    document.getElementById('confirm-text').innerText = text;
    document.getElementById('confirm-modal').style.display = 'flex';

    const yesBtn = document.getElementById('btn-confirm-yes');
    
    // Clean up old click events
    const newYesBtn = yesBtn.cloneNode(true);
    yesBtn.parentNode.replaceChild(newYesBtn, yesBtn);

    // Add new click event to trigger the cancellation
    newYesBtn.addEventListener('click', () => {
        closeConfirmModal();
        onConfirm(); // Run the cancellation function
    });
}

function closeConfirmModal() { document.getElementById('confirm-modal').style.display = 'none'; }

// UPDATED: Now uses our beautiful popup instead of the default browser window!
function cancelOrder(orderId) {
    showConfirmModal('Cancel Order', `Are you absolutely sure you want to cancel Order #${orderId}? This cannot be undone.`, async () => {
        try {
            const response = await fetch(`/api/order/${orderId}/cancel`, {
                method: 'PUT'
            });

            if (response.ok) {
                showModal('Success', 'The order was cancelled successfully.');
                fetchOrders(); // Refresh table
            } else {
                showModal('Error', 'Failed to cancel order.');
            }
        } catch (error) {
            console.error("Error cancelling order:", error);
            showModal('Error', 'An error occurred while trying to cancel the order.');
        }
    });
}