const express = require('express');
const path = require('path');

// Import Routes
const apiRoutes = require('./routes/api');
const authRoutes = require('./routes/auth');

const app = express();
const PORT = 3000;

// Middleware to parse JSON bodies
app.use(express.json());

// Serve static assets (CSS, JS, Images) from the 'public' directory
app.use(express.static(path.join(__dirname, 'public')));

// Register API and Auth Routes
app.use('/api', apiRoutes);
app.use('/auth', authRoutes);

// Page Routing (Serving separate HTML files)
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'html', 'index.html'));
});

app.get('/dashboard', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'html', 'dashboard.html'));
});

// Start the server
app.listen(PORT, () => {
    console.log(`Server is running!`);
    console.log(`- Storefront: http://localhost:${PORT}/`);
    console.log(`- Dashboard:  http://localhost:${PORT}/dashboard`);
});