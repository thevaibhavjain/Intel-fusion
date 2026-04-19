const express = require('express');
const router = express.Router();
const IntelligencePoint = require('../models/IntelligencePoint');
const validateCoordinates = require('../middleware/validateCoordinates');

// GET /api/intelligence - Get all points with optional filters
router.get('/', async (req, res, next) => {
  try {
    const { type, status, search, limit = 500 } = req.query;
    const filter = {};

    if (type) filter.type = type;
    if (status) filter.status = status;
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    const points = await IntelligencePoint.find(filter)
      .sort({ timestamp: -1 })
      .limit(parseInt(limit));

    res.json({ success: true, count: points.length, data: points });
  } catch (error) {
    next(error);
  }
});

// GET /api/intelligence/stats/summary - Get stats
router.get('/stats/summary', async (req, res, next) => {
  try {
    const [osint, humint, imint, total, active, archived, unverified] = await Promise.all([
      IntelligencePoint.countDocuments({ type: 'OSINT' }),
      IntelligencePoint.countDocuments({ type: 'HUMINT' }),
      IntelligencePoint.countDocuments({ type: 'IMINT' }),
      IntelligencePoint.countDocuments(),
      IntelligencePoint.countDocuments({ status: 'active' }),
      IntelligencePoint.countDocuments({ status: 'archived' }),
      IntelligencePoint.countDocuments({ status: 'unverified' }),
    ]);

    res.json({
      success: true,
      data: {
        total,
        OSINT: osint,
        HUMINT: humint,
        IMINT: imint,
        byStatus: { active, archived, unverified },
      },
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/intelligence/:id - Get single point
router.get('/:id', async (req, res, next) => {
  try {
    const point = await IntelligencePoint.findById(req.params.id);
    if (!point) {
      return res.status(404).json({ success: false, message: 'Intelligence point not found' });
    }
    res.json({ success: true, data: point });
  } catch (error) {
    next(error);
  }
});

// POST /api/intelligence - Create single point
router.post('/', validateCoordinates, async (req, res, next) => {
  try {
    const point = await IntelligencePoint.create(req.body);
    res.status(201).json({ success: true, data: point });
  } catch (error) {
    next(error);
  }
});

// POST /api/intelligence/bulk - Create multiple points
router.post('/bulk', async (req, res, next) => {
  try {
    const data = Array.isArray(req.body) ? req.body : req.body.data;
    if (!data || !Array.isArray(data) || data.length === 0) {
      return res.status(400).json({ success: false, message: 'Request body must be an array of intelligence points' });
    }

    // Validate and clean each point
    const cleanedData = data.map(point => ({
      type: point.type || 'OSINT',
      title: point.title || point.name || point.label || 'Untitled',
      description: point.description || '',
      latitude: parseFloat(point.latitude || point.lat),
      longitude: parseFloat(point.longitude || point.lng || point.lon || point.long),
      source: point.source || 'Bulk Import',
      category: point.category || '',
      confidence: parseInt(point.confidence) || 50,
      tags: point.tags || [],
      status: point.status || 'active',
      metadata: point.metadata || {},
    })).filter(p => !isNaN(p.latitude) && !isNaN(p.longitude));

    const points = await IntelligencePoint.insertMany(cleanedData, { ordered: false });
    res.status(201).json({ success: true, count: points.length, data: points });
  } catch (error) {
    next(error);
  }
});

// PUT /api/intelligence/:id - Update point
router.put('/:id', validateCoordinates, async (req, res, next) => {
  try {
    const point = await IntelligencePoint.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!point) {
      return res.status(404).json({ success: false, message: 'Intelligence point not found' });
    }
    res.json({ success: true, data: point });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/intelligence/:id - Delete point
router.delete('/:id', async (req, res, next) => {
  try {
    const point = await IntelligencePoint.findByIdAndDelete(req.params.id);
    if (!point) {
      return res.status(404).json({ success: false, message: 'Intelligence point not found' });
    }
    res.json({ success: true, message: 'Intelligence point deleted' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
