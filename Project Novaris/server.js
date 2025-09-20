const express = require('express');
const cors = require('cors');
const path = require('path');

// Import route modules
const authRoutes = require('./Routes/auth');
const lightswitchRoutes = require('./Routes/lightswitch');
const mainRoutes = require('./Routes/main');
const cloudstorageRoutes = require('./Routes/cloudstorage');
const contentpagesRoutes = require('./Routes/contentpages');
const friendsRoutes = require('./Routes/friends');
const matchmakingRoutes = require('./Routes/matchmaking');
const mcpRoutes = require('./Routes/mcp');
const storefrontRoutes = require('./Routes/storefront');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors({
    origin: true,
    credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from Cloudstorage
app.use('/api/cloudstorage/system', express.static(path.join(__dirname, 'Cloudstorage')));

// Use route modules
app.use('/', authRoutes);
app.use('/', lightswitchRoutes);
app.use('/', mainRoutes);
app.use('/', cloudstorageRoutes);
app.use('/', contentpagesRoutes);
app.use('/', friendsRoutes);
app.use('/', matchmakingRoutes);
app.use('/', mcpRoutes);
app.use('/', storefrontRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({ status: 'OK', message: 'Project Novaris Server is running' });
});

// 404 handler
app.use('*', (req, res) => {
    res.status(404).json({
        error: 'Not Found',
        message: `Endpoint ${req.originalUrl} not found`
    });
});

// Error handler
app.use((err, req, res, next) => {
    console.error('Error:', err);
    res.status(500).json({
        error: 'Internal Server Error',
        message: err.message
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`🎮 Project Novaris Fortnite Emulator Server running on port ${PORT}`);
    console.log(`🚀 Ready to accept Fortnite connections!`);
});

module.exports = app;
