const express = require('express');
const router = express.Router();

// ===== Lightswitch =====
router.get('/lightswitch/api/service/bulk/status', (req, res) => {
    res.json([{
        serviceInstanceId: "fortnite",
        status: "UP",
        message: "Fortnite is online",
        allowedActions: ["PLAY"],
        banned: false
    }]);
});

module.exports = router;
