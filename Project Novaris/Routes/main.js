const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');

// Wait for version endpoint
router.get('/waitingroom/api/waitingroom', (req, res) => {
    res.json({
        "enabled": false,
        "entries": []
    });
});


// Fortnite status endpoint
router.get('/fortnite/api/game/v2/enabled_features', (req, res) => {
    res.json([]);
});

// Game configuration endpoint
router.get('/fortnite/api/game/v2/twitch', (req, res) => {
    res.json({
        "isLiveStreamEnabled": false
    });
});

// Fortnite config endpoint
router.get('/fortnite/api/cloudstorage/system/config', (req, res) => {
    res.json({
        "lastUpdated": "2018-01-01T00:00:00.000Z",
        "disableV2": false,
        "isAuthenticated": true,
        "enumerateFilesPath": "/api/cloudstorage/system",
        "streamerMode": false,
        "cacheExpirationSeconds": 0
    });
});

// Fortnite game config
router.get('/fortnite/api/cloudstorage/system', (req, res) => {
    res.json([
        {
            "uniqueFilename": "DefaultGame.ini",
            "filename": "DefaultGame.ini",
            "hash": "603e9d7e3a9b6b8c9d2f1e4a7b8c9d2f",
            "hash256": "603e9d7e3a9b6b8c9d2f1e4a7b8c9d2f1e4a7b8c9d2f1e4a7b8c9d2f",
            "length": 0,
            "contentType": "application/octet-stream",
            "uploaded": "2018-01-01T00:00:00.000Z",
            "storageType": "S3",
            "doNotCache": false
        },
        {
            "uniqueFilename": "DefaultEngine.ini",
            "filename": "DefaultEngine.ini",
            "hash": "603e9d7e3a9b6b8c9d2f1e4a7b8c9d2f",
            "hash256": "603e9d7e3a9b6b8c9d2f1e4a7b8c9d2f1e4a7b8c9d2f1e4a7b8c9d2f",
            "length": 0,
            "contentType": "application/octet-stream",
            "uploaded": "2018-01-01T00:00:00.000Z",
            "storageType": "S3",
            "doNotCache": false
        },
        {
            "uniqueFilename": "DefaultInput.ini",
            "filename": "DefaultInput.ini",
            "hash": "603e9d7e3a9b6b8c9d2f1e4a7b8c9d2f",
            "hash256": "603e9d7e3a9b6b8c9d2f1e4a7b8c9d2f1e4a7b8c9d2f1e4a7b8c9d2f",
            "length": 0,
            "contentType": "application/octet-stream",
            "uploaded": "2018-01-01T00:00:00.000Z",
            "storageType": "S3",
            "doNotCache": false
        }
    ]);
});

// Platform validation endpoint - bypass "account cannot play on this platform" error
router.all('/fortnite/api/game/v2/tryPlayOnPlatform/account/:accountId', (req, res) => {
    res.set('Content-Type', 'text/plain');
    res.send("true");
});

// ===== Keychain =====
// Season 11 - Basic keychain configuration
router.get('/fortnite/api/storefront/v2/keychain', (req, res) => {
    console.log('Keychain requested with params:', req.query);  // Log numKeysDownloaded, etc.

    // Array of strings in "keyName:hexValue" format (no 0x prefix) - Season 11
    const keychain = [
        "mainKey:060309B7EA3DB4D87849A4DCD118B0FCD1671B335EFBF115ADA26EAD22C8AC0C",
        "pakchunk1000-WindowsClient:2CEE3C1783B9E41EB66238BAD32EFF23",
        "pakchunk1001-WindowsClient:4C546A04EB0E91B7EB4449B672B63900",
        "pakchunk1002-WindowsClient:504BC0A80EE72DFEEF9CB7EE3FFCE163",
        "pakchunk1003-WindowsClient:558C4703445945BA01B8A4A7F5AEEC5E",
        "pakchunk1004-WindowsClient:65000C27C3BC5B9B904A0D20050D6B36",
        "pakchunk1005-WindowsClient:80FC6D214CD513415CB0A54044683293",
        "pakchunk1006-WindowsClient:B8F307A56B6EEFACD6250B2E60A24A4C",
        "pakchunk1007-WindowsClient:B9E5ABB4D4F783F13E7A32B971597F03",
        "pakchunk1008-WindowsClient:E04FBD38CB934DB1363EF57C85E48F9F"
        // Add more keys for Season 11 if needed
    ];

    console.log(`Sent ${keychain.length} keys for Season 11`); // Additional log for verification
    res.json(keychain);
});

module.exports = router;
