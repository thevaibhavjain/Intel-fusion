const validateCoordinates = (req, res, next) => {
  const { latitude, longitude } = req.body;

  if (latitude !== undefined) {
    const lat = parseFloat(latitude);
    if (isNaN(lat) || lat < -90 || lat > 90) {
      return res.status(400).json({
        success: false,
        message: 'Invalid latitude. Must be between -90 and 90.',
      });
    }
    req.body.latitude = lat;
  }

  if (longitude !== undefined) {
    const lng = parseFloat(longitude);
    if (isNaN(lng) || lng < -180 || lng > 180) {
      return res.status(400).json({
        success: false,
        message: 'Invalid longitude. Must be between -180 and 180.',
      });
    }
    req.body.longitude = lng;
  }

  next();
};

module.exports = validateCoordinates;
