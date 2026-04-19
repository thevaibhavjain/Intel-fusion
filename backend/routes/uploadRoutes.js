const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const csvParser = require('csv-parser');
const xlsx = require('xlsx');

// Multer storage config for images
const imageStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, '..', 'uploads', 'images');
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1E9)}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  },
});

// Multer storage config for data files
const dataStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, '..', 'uploads', 'temp');
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${file.originalname}`;
    cb(null, uniqueName);
  },
});

// File filters
const imageFilter = (req, file, cb) => {
  const allowed = /jpeg|jpg|png/;
  const extValid = allowed.test(path.extname(file.originalname).toLowerCase());
  const mimeValid = allowed.test(file.mimetype);
  if (extValid && mimeValid) {
    cb(null, true);
  } else {
    cb(new Error('INVALID_FILE_TYPE'), false);
  }
};

const dataFilter = (req, file, cb) => {
  const allowedExts = /csv|json|xlsx|xls/;
  const ext = path.extname(file.originalname).toLowerCase();
  if (allowedExts.test(ext)) {
    cb(null, true);
  } else {
    cb(new Error('INVALID_FILE_TYPE'), false);
  }
};

const uploadImage = multer({ storage: imageStorage, fileFilter: imageFilter, limits: { fileSize: 10 * 1024 * 1024 } });
const uploadData = multer({ storage: dataStorage, fileFilter: dataFilter, limits: { fileSize: 10 * 1024 * 1024 } });

// POST /api/upload/image - Upload an image
router.post('/image', uploadImage.single('file'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No image file provided' });
    }
    const imageUrl = `/uploads/images/${req.file.filename}`;
    res.json({
      success: true,
      imageUrl,
      filename: req.file.filename,
      originalName: req.file.originalname,
      size: req.file.size,
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/upload/csv - Upload and parse CSV
router.post('/csv', uploadData.single('file'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No CSV file provided' });
    }

    const results = [];
    const filePath = req.file.path;

    await new Promise((resolve, reject) => {
      fs.createReadStream(filePath)
        .pipe(csvParser())
        .on('data', (row) => {
          const normalized = normalizeRow(row);
          if (normalized) results.push(normalized);
        })
        .on('end', resolve)
        .on('error', reject);
    });

    // Clean up temp file
    fs.unlink(filePath, () => {});

    res.json({
      success: true,
      count: results.length,
      filename: req.file.originalname,
      data: results,
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/upload/json - Upload and parse JSON
router.post('/json', uploadData.single('file'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No JSON file provided' });
    }

    const content = fs.readFileSync(req.file.path, 'utf-8');
    let parsed = JSON.parse(content);

    if (!Array.isArray(parsed)) {
      parsed = parsed.data || parsed.points || parsed.features || [parsed];
    }

    const results = parsed.map(normalizeRow).filter(Boolean);

    // Clean up temp file
    fs.unlink(req.file.path, () => {});

    res.json({
      success: true,
      count: results.length,
      filename: req.file.originalname,
      data: results,
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/upload/excel - Upload and parse Excel
router.post('/excel', uploadData.single('file'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No Excel file provided' });
    }

    const workbook = xlsx.readFile(req.file.path);
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const raw = xlsx.utils.sheet_to_json(sheet);

    const results = raw.map(normalizeRow).filter(Boolean);

    // Clean up temp file
    fs.unlink(req.file.path, () => {});

    res.json({
      success: true,
      count: results.length,
      filename: req.file.originalname,
      sheetName,
      data: results,
    });
  } catch (error) {
    next(error);
  }
});

// Helper: normalize a row to standard schema
function normalizeRow(row) {
  const keys = Object.keys(row);
  const get = (names) => {
    for (const name of names) {
      const key = keys.find(k => k.toLowerCase().trim() === name.toLowerCase());
      if (key && row[key] !== undefined && row[key] !== '') return row[key];
    }
    return undefined;
  };

  const lat = parseFloat(get(['latitude', 'lat', 'lat_coord', 'y']));
  const lng = parseFloat(get(['longitude', 'lng', 'lon', 'long', 'lng_coord', 'x']));
  const title = get(['title', 'name', 'label', 'subject', 'heading']) || 'Untitled';
  const type = get(['type', 'intel_type', 'category_type']) || 'OSINT';

  if (isNaN(lat) || isNaN(lng)) return null;
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return null;

  return {
    type: ['OSINT', 'HUMINT', 'IMINT'].includes(type.toUpperCase()) ? type.toUpperCase() : 'OSINT',
    title,
    description: get(['description', 'desc', 'details', 'notes', 'content']) || '',
    latitude: lat,
    longitude: lng,
    source: get(['source', 'src', 'origin']) || 'File Import',
    category: get(['category', 'cat', 'class']) || '',
    confidence: parseInt(get(['confidence', 'conf', 'reliability'])) || 50,
    tags: (() => {
      const t = get(['tags', 'keywords', 'labels']);
      if (Array.isArray(t)) return t;
      if (typeof t === 'string') return t.split(',').map(s => s.trim()).filter(Boolean);
      return [];
    })(),
    status: get(['status']) || 'active',
  };
}

module.exports = router;
