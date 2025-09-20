const express = require('express');
const { v4: uuidv4 } = require('uuid');
const router = express.Router();

// ===== AUTH =====
router.post('/account/api/oauth/token', (req, res) => {
    res.json({
        access_token: "fn_token_" + Date.now(),
        expires_in: 28800,
        expires_at: "2099-12-31T23:59:59.999Z",
        token_type: "bearer",
        refresh_token: "fn_refresh_" + Date.now(),
        refresh_expires: 28800,
        refresh_expires_at: "2099-12-31T23:59:59.999Z",
        account_id: "PhoenixPlayer",
        client_id: "FortnitePCGameClient",
        internal_client: true,
        client_service: "fortnite",
        displayName: "PhoenixFN_Player",
        app: "fortnite",
        in_app_id: "PhoenixPlayer",
        platform: "Windows",
        platform_play_allowed: true,
        allowed_platforms: ["Windows"]
    });
});

router.get('/account/api/oauth/verify', (req, res) => {
    res.json({
        token: "fn_access_token",
        session_id: uuidv4(),
        token_type: "bearer",
        client_id: "FortnitePCGameClient",
        internal_client: true,
        client_service: "fortnite",
        account_id: "PhoenixPlayer",
        expires_in: 28800,
        expires_at: "2099-12-31T23:59:59.999Z",
        auth_method: "password",
        display_name: "PhoenixFN_Player",
        app: "fortnite",
        in_app_id: "PhoenixPlayer",
        device_id: uuidv4()
    });
});

// ===== Kill Sessions =====
router.delete('/account/api/oauth/sessions/kill', (req, res) => {
    res.json({ success: true });
});

// ===== Account Info =====
router.get('/account/api/public/account', (req, res) => {
    const accountId = req.query.accountId || "PhoenixPlayer";
    console.log(`👤 Account info for ${accountId}`);
    res.json({
        id: accountId,
        displayName: "PhoenixFN_Player",
        email: "player@phoenixfn.com",
        failedLoginAttempts: 0,
        lastLogin: new Date().toISOString(),
        numberOfDisplayNameChanges: 0,
        ageGroup: "UNKNOWN",
        headless: false,
        country: "US",
        preferredLanguage: "en",
        canUpdateDisplayName: false,
        tfaEnabled: false,
        emailVerified: true,
        minorVerified: false
    });
});

router.get('/account/api/public/account/:accountId', (req, res) => {
    console.log(`👤 Account info for ${req.params.accountId}`);
    res.json({
        id: req.params.accountId,
        displayName: "PhoenixFN_Player",
        email: "player@phoenixfn.com",
        failedLoginAttempts: 0,
        lastLogin: new Date().toISOString(),
        numberOfDisplayNameChanges: 0,
        ageGroup: "UNKNOWN",
        headless: false,
        country: "US",
        preferredLanguage: "en",
        canUpdateDisplayName: false,
        tfaEnabled: false,
        emailVerified: true,
        minorVerified: false
    });
});

// ===== External Auths =====
router.get('/account/api/public/account/:accountId/externalAuths', (req, res) => {
    console.log(`🔗 External auths for ${req.params.accountId}`);
    res.json([]); // no linked accounts
});

// ===== User Settings (stop 404 spam) =====
router.post('/api/v1/user/setting', (req, res) => res.json({ settings: {} }));
router.get('/api/v1/user/setting', (req, res) => res.json({ settings: {} }));

// ===== Event Telemetry =====
router.post('/datarouter/api/v1/public/data', (req, res) => res.status(204).end());

// ===== Social Ban Probe =====
router.get('/socialban/api/public/v1/:accountId/ban', (req, res) => {
  res.json({ bans: [] }); // empty = not banned
});

// ===== Version Check (fixes "NeedUpdate" popup) =====
router.get('/fortnite/api/v2/versioncheck/:platform', (req, res) => res.status(204).end());
router.get('/fortnite/api/v2/versioncheck/*', (req, res) => res.status(204).end());

// ===== Presence System =====
router.post('/presence/api/v1/_/user/:accountId/presence', (req, res) => res.status(204).end());
router.get('/presence/api/v1/_/user/:accountId/presence', (req, res) => res.json({ status: "online" }));

// ===== Platform Check =====
router.get('/account/api/epicdomains/ssodomains', (req, res) => {
    res.json([]);
});

// ===== Entitlements =====
router.get('/entitlement/api/account/:accountId/entitlements', (req, res) => {
    res.json([]);
});

// ===== Platform Entitlements =====
router.get('/entitlement/api/account/:accountId/entitlements/platforms', (req, res) => {
    res.json({
        platforms: ["Windows"]
    });
});

// ===== XMPP (Real-time Communication) =====
// XMPP login endpoint
router.post('/xmpp/login', (req, res) => {
    console.log('XMPP login attempt');
    res.json({
        jid: `PhoenixPlayer@${req.hostname}`,
        password: "xmpp_token_" + Date.now(),
        server: req.hostname,
        port: 5222
    });
});

// XMPP status endpoint
router.get('/xmpp/status', (req, res) => {
    res.json({ status: "online", connections: 1 });
});

// Presence update endpoint
router.post('/presence/api/v1/_/:accountId/presence', (req, res) => {
    console.log(`Presence update for ${req.params.accountId}`);
    res.status(204).send();
});

module.exports = router;
