const express = require('express');
const router = express.Router();
const db = require('../config/db');

// POST: Handle New Order Submission
router.post('/order', (req, res) => {
    const { name, email, address, cart, total } = req.body;

    if (!name || !email || !address || !cart || cart.length === 0) {
        return res.status(400).json({ message: 'Invalid order data.' });
    }

    const itemsJson = JSON.stringify(cart);
    const query = 'INSERT INTO orders (customer_name, customer_email, customer_address, total_amount, items) VALUES (?, ?, ?, ?, ?)';
    
    db.query(query, [name, email, address, total, itemsJson], (err, result) => {
        if (err) {
            console.error('Error saving order: ', err);
            return res.status(500).json({ message: 'Failed to place order.' });
        }
        res.status(201).json({ message: 'Order placed successfully!', orderId: result.insertId });
    });
});

// GET: Fetch all orders for the Dashboard
router.get('/orders', (req, res) => {
    const query = 'SELECT * FROM orders ORDER BY created_at DESC';
    
    db.query(query, (err, results) => {
        if (err) {
            console.error('Error fetching orders: ', err);
            return res.status(500).json({ message: 'Failed to fetch orders.' });
        }
        res.status(200).json(results);
    });
});

// GET: Fetch a single order for Customer Tracking (NEW ROUTE)
router.get('/order/:id', (req, res) => {
    const orderId = req.params.id;
    const query = 'SELECT * FROM orders WHERE id = ?';
    
    db.query(query, [orderId], (err, results) => {
        if (err) {
            console.error('Error fetching order: ', err);
            return res.status(500).json({ message: 'Failed to fetch order details.' });
        }
        if (results.length === 0) {
            return res.status(404).json({ message: 'Order not found.' });
        }
        res.status(200).json(results[0]);
    });
});

// PUT: Cancel an Order (NEW ROUTE)
router.put('/order/:id/cancel', (req, res) => {
    const orderId = req.params.id;
    
    // Update the status of the specific order to "Cancelled"
    const query = 'UPDATE orders SET status = "Cancelled" WHERE id = ?';
    
    db.query(query, [orderId], (err, result) => {
        if (err) {
            console.error('Error cancelling order: ', err);
            return res.status(500).json({ message: 'Failed to cancel order.' });
        }
        res.status(200).json({ message: 'Order cancelled successfully.' });
    });
});

module.exports = router;