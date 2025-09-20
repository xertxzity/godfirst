const express = require('express');
const router = express.Router();

// Get session endpoint
router.get('/matchmaking/api/matchmaking/session/:sessionId', (req, res) => {
    res.json({
        "id": req.params.sessionId,
        "ownerId": "test_owner_id",
        "ownerName": "TestOwner",
        "serverName": "TestServer",
        "serverAddress": "127.0.0.1",
        "serverPort": 7777,
        "maxPublicPlayers": 100,
        "openPublicPlayers": 99,
        "maxPrivatePlayers": 0,
        "openPrivatePlayers": 0,
        "attributes": {
            "REGION_s": "NAE",
            "GAMEMODE_s": "playlist_defaultsolo",
            "ALLOWBROADCASTING_b": true,
            "SUBREGION_s": "NAE",
            "DCID_s": "NA-LasVegas",
            "tenant_s": "Fortnite",
            "MATCHMAKINGPOOL_s": "Any",
            "STORMSHIELDDEFENSETYPE_i": 0,
            "HOTFIXVERSION_i": 0,
            "PLAYLISTNAME_s": "Playlist_DefaultSolo",
            "SESSIONKEY_s": req.params.sessionId,
            "TENANT_s": "Fortnite",
            "BEACONPORT_i": 15000
        },
        "publicPlayers": [],
        "privatePlayers": [],
        "totalPlayers": 1,
        "allowJoinInProgress": true,
        "shouldAdvertise": true,
        "isDedicated": true,
        "usesStats": true,
        "allowInvites": true,
        "usesPresence": true,
        "allowJoinViaPresence": true,
        "allowJoinViaPresenceFriendsOnly": false,
        "buildUniqueId": "12345678",
        "lastUpdated": new Date().toISOString(),
        "started": false
    });
});

// Matchmaking ticket endpoint
router.post('/matchmaking/api/matchmaking/session/:sessionId/join', (req, res) => {
    res.json({
        "status": "success",
        "sessionId": req.params.sessionId
    });
});

// Matchmaking ticket endpoint (alternative)
router.post('/matchmaking/api/matchmaking/session/matchMakingRequest', (req, res) => {
    res.json({
        "ticketId": "test_ticket_" + Date.now(),
        "queuedPlayers": 1,
        "estimatedWaitSec": 0,
        "status": "QUEUED"
    });
});

// Cancel matchmaking
router.delete('/matchmaking/api/matchmaking/session/:sessionId', (req, res) => {
    res.status(204).send();
});

// Get party endpoint
router.get('/matchmaking/api/matchmaking/party/:partyId', (req, res) => {
    res.json({
        "id": req.params.partyId,
        "members": [
            {
                "accountId": "test_account_id",
                "meta": {
                    "urn:epic:conn:platform_s": "WIN",
                    "urn:epic:conn:type_s": "game",
                    "urn:epic:member:dn_s": "TestUser",
                    "urn:epic:member:type_s": "individual"
                },
                "connections": [],
                "revision": 1
            }
        ],
        "applicant": {
            "id": "test_account_id",
            "displayName": "TestUser",
            "platform": "WIN",
            "revision": 1
        },
        "meta": {
            "urn:epic:cfg:party-type-id_s": "default",
            "urn:epic:cfg:join-request-action_s": "Manual",
            "urn:epic:cfg:build-id_s": "1:1:",
            "urn:epic:cfg:chat-enabled_b": "true",
            "urn:epic:cfg:invite-perm_s": "Anyone",
            "urn:epic:cfg:not-accepting-members-reason_i": "0",
            "urn:epic:cfg:presence-perm_s": "Anyone"
        },
        "invites": [],
        "revision": 1,
        "intentions": []
    });
});

// Create party endpoint
router.post('/matchmaking/api/matchmaking/party', (req, res) => {
    res.json({
        "id": "test_party_" + Date.now(),
        "members": [],
        "applicant": {
            "id": "test_account_id",
            "displayName": "TestUser",
            "platform": "WIN",
            "revision": 1
        },
        "meta": {
            "urn:epic:cfg:party-type-id_s": "default",
            "urn:epic:cfg:join-request-action_s": "Manual",
            "urn:epic:cfg:build-id_s": "1:1:",
            "urn:epic:cfg:chat-enabled_b": "true",
            "urn:epic:cfg:invite-perm_s": "Anyone",
            "urn:epic:cfg:not-accepting-members-reason_i": "0",
            "urn:epic:cfg:presence-perm_s": "Anyone"
        },
        "invites": [],
        "revision": 1,
        "intentions": []
    });
});

// Join party endpoint
router.post('/matchmaking/api/matchmaking/party/:partyId/members/:accountId/join', (req, res) => {
    res.status(204).send();
});

// Leave party endpoint
router.post('/matchmaking/api/matchmaking/party/:partyId/members/:accountId/leave', (req, res) => {
    res.status(204).send();
});

module.exports = router;
