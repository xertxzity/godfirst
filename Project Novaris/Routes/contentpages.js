const express = require('express');
const router = express.Router();

// Content pages endpoint
router.get('/content/api/pages/fortnite-game', (req, res) => {
    res.json({
        "_title": "Fortnite Game",
        "_activeDate": "2018-01-01T00:00:00.000Z",
        "emergencynotice": {
            "_type": "CommonUI Simple Message",
            "title": "Welcome to Fortnite",
            "body": "Welcome to Fortnite Season 11!"
        },
        "battleroyalenews": {
            "_type": "Battle Royale News",
            "news": {
                "motds": [
                    {
                        "entryType": "Text",
                        "image": "",
                        "tileImage": "",
                        "videoAutoplay": false,
                        "videoLoop": false,
                        "videoMute": false,
                        "videoStreamingEnabled": false,
                        "hidden": false,
                        "tabTitleOverride": "News",
                        "_title": "Welcome to Fortnite",
                        "title": "Welcome to PROJECTNovaris",
                        "body": "Welcome to Fortnite Season 11! Enjoy the game.",
                        "video": "",
                        "sortingPriority": 0,
                        "id": "battleroyalenews"
                    }
                ]
            }
        },
        "playlistinformation": {
            "_type": "Playlist Information",
            "playlist_info": {
                "playlists": []
            }
        }
    });
});

// Content pages with locale
router.get('/content/api/pages/fortnite-game/:locale', (req, res) => {
    res.json({
        "_title": "Fortnite Game",
        "_activeDate": "2018-01-01T00:00:00.000Z",
        "emergencynotice": {
            "_type": "CommonUI Simple Message",
            "title": "Welcome to Project Novaris",
            "body": "Welcome to Project Novaris"
        },
        "battleroyalenews": {
            "_type": "Battle Royale News",
            "news": {
                "motds": [
                    {
                        "entryType": "Text",
                        "image": "",
                        "tileImage": "",
                        "videoAutoplay": false,
                        "videoLoop": false,
                        "videoMute": false,
                        "videoStreamingEnabled": false,
                        "hidden": false,
                        "tabTitleOverride": "News",
                        "_title": "Welcome to Project Novaris",
                        "title": "Welcome to Project Novaris",
                        "body": "Welcome to Project Novaris. Enjoy the game.",
                        "video": "",
                        "sortingPriority": 0,
                        "id": "battleroyalenews"
                    }
                ]
            }
        },
        "playlistinformation": {
            "_type": "Playlist Information",
            "playlist_info": {
                "playlists": []
            }
        }
    });
});

// Dynamic background endpoint
router.get('/content/api/pages/fortnite-game/dynamicbackgrounds/:locale', (req, res) => {
    res.json({
        "backgrounds": {
            "backgrounds": [
                {
                    "stage": "season11",
                    "key": "lobby",
                    "_type": "DynamicBackground",
                    "backgroundimage": "https://cdn2.unrealengine.com/Fortnite/11BR_Background_In-Game_Lobby_1920x1080-1920x1080-3b5a8c7c7a9e.jpg"
                }
            ],
            "_type": "DynamicBackgroundList"
        }
    });
});

// Creative content endpoint
router.get('/content/api/pages/fortnite-game/creative', (req, res) => {
    res.json({
        "_title": "Creative",
        "_activeDate": "2018-01-01T00:00:00.000Z",
        "islanddescription": {
            "_type": "Creative Discovery Surface",
            "panels": []
        }
    });
});

module.exports = router;
