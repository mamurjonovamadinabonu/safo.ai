const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const dir = path.join(__dirname, '..', 'uploads');
        if (!fs.existsSync(dir)) fs.mkdirSync(dir);
        cb(null, dir);
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});
const upload = multer({ storage });

// POST /api/upload
router.post('/', upload.single('image'), (req, res) => {
    if (!req.file) return res.status(400).json({ error: 'Rasm yuklanmadi' });
    res.json({ url: '/uploads/' + req.file.filename });
});

module.exports = router;
