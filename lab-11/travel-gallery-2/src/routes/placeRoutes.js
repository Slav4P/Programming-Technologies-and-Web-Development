const router = require('express').Router();
const controller = require('../controllers/placeController');
router.get('/places', controller.getPlaces);
router.get('/places/:id', controller.getOnePlace);
router.post('/places', controller.createPlace);
router.put('/places/:id', controller.updatePlace);
router.delete('/places/:id', controller.deletePlace);
module.exports = router;
