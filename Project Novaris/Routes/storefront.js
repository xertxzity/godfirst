const express = require('express');
const router = express.Router();

// Get storefront catalog
router.get('/fortnite/api/storefront/v2/catalog', (req, res) => {
    res.json({
        "refreshIntervalHrs": 1,
        "dailyPurchaseHrs": 24,
        "expiration": new Date(Date.now() + 86400000).toISOString(),
        "storefronts": [
            {
                "name": "BRDailyStorefront",
                "catalogEntries": []
            },
            {
                "name": "BRWeeklyStorefront",
                "catalogEntries": []
            }
        ]
    });
});

// Get keychain
router.get('/fortnite/api/storefront/v2/keychain', (req, res) => {
    res.json([]);
});

// Get gift info
router.get('/fortnite/api/storefront/v2/gift/check_eligibility/recipient/:recipientId/offer/:offerId', (req, res) => {
    res.json({
        "price": {
            "currencyType": "MtxCurrency",
            "currencySubType": "",
            "regularPrice": 0,
            "finalPrice": 0,
            "saleExpiration": "9999-12-31T23:59:59.999Z",
            "basePrice": 0
        },
        "items": []
    });
});

// Purchase catalog entry
router.post('/fortnite/api/game/v2/profile/:accountId/client/PurchaseCatalogEntry', (req, res) => {
    res.json({
        "profileRevision": Math.floor(Math.random() * 100) + 1,
        "profileId": "common_core",
        "profileChangesBaseRevision": 0,
        "profileChanges": [],
        "profileCommandRevision": Math.floor(Math.random() * 100) + 1,
        "serverTime": new Date().toISOString(),
        "responseVersion": 1
    });
});

// Verify purchase
router.post('/fortnite/api/game/v2/profile/:accountId/client/VerifyRealMoneyPurchase', (req, res) => {
    res.json({
        "profileRevision": Math.floor(Math.random() * 100) + 1,
        "profileId": "common_core",
        "profileChangesBaseRevision": 0,
        "profileChanges": [],
        "profileCommandRevision": Math.floor(Math.random() * 100) + 1,
        "serverTime": new Date().toISOString(),
        "responseVersion": 1
    });
});

// Get receipts
router.get('/fortnite/api/receipts/v1/account/:accountId/receipts', (req, res) => {
    res.json([]);
});

// Get entitlements
router.get('/fortnite/api/storefront/v2/entitlements/:accountId', (req, res) => {
    res.json([]);
});

// Get MTX balance
router.get('/fortnite/api/game/v2/profile/:accountId/client/QueryProfile', (req, res) => {
    // This would normally be handled by MCP, but including here for completeness
    if (req.query.profileId === 'common_core') {
        res.json({
            "profileRevision": 1,
            "profileId": "common_core",
            "profileChangesBaseRevision": 0,
            "profileChanges": [
                {
                    "changeType": "statModified",
                    "name": "currency",
                    "value": {
                        "mtx": {
                            "templateId": "Currency:MtxPurchased",
                            "quantity": 1000
                        }
                    }
                }
            ],
            "profileCommandRevision": 1,
            "serverTime": new Date().toISOString(),
            "responseVersion": 1
        });
    } else {
        res.json({
            "profileRevision": 1,
            "profileId": req.query.profileId || "athena",
            "profileChangesBaseRevision": 0,
            "profileChanges": [],
            "profileCommandRevision": 1,
            "serverTime": new Date().toISOString(),
            "responseVersion": 1
        });
    }
});

module.exports = router;
