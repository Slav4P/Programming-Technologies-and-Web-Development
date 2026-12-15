const router = require('express').Router();
const controller = require('../controllers/tripController');
router.get('/trips', controller.getTrips);
router.get('/trips/:id', controller.getOneTrip);
router.post('/trips', controller.createTrip);
router.put('/trips/:id', controller.updateTrip);
router.delete('/trips/:id', controller.deleteTrip);
module.exports = router;
