const express = require('express');
const router = express.Router();

// Get user cloud storage files
router.get('/fortnite/api/cloudstorage/user/:accountId', (req, res) => {
    // Return empty array to prevent crashes from invalid ClientSettings.Sav
    res.json([]);
});

// Get specific user cloud storage file
router.get('/fortnite/api/cloudstorage/user/:accountId/:uniqueFilename', (req, res) => {
    // Return empty content for cloud storage files
    res.setHeader('Content-Type', 'application/octet-stream');
    res.send('');
});

// Put user cloud storage file
router.put('/fortnite/api/cloudstorage/user/:accountId/:uniqueFilename', (req, res) => {
    res.status(204).send();
});

// Get system cloud storage files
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

// Get specific system cloud storage file
router.get('/fortnite/api/cloudstorage/system/:uniqueFilename', (req, res) => {
    const filename = req.params.uniqueFilename;

    // Set content type based on file extension
    if (filename.endsWith('.ini')) {
        res.setHeader('Content-Type', 'text/plain');
    } else {
        res.setHeader('Content-Type', 'application/octet-stream');
    }

    // Return empty content for all cloud storage files
    res.send('');
});

module.exports = router;
