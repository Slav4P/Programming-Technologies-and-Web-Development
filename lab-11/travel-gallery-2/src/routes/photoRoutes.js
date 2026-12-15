const router = require('express').Router();
const controller = require('../controllers/photoController');
const upload = require('../middleware/upload');

router.get('/photos', controller.getPhotos);
router.get('/photos/:id', controller.getOnePhoto);
router.post('/photos', upload.single('image'), controller.createPhoto);
router.put('/photos/:id', upload.single('image'), controller.updatePhoto);
router.patch('/photos/:id/favorite', controller.setFavorite);
router.delete('/photos/:id', controller.deletePhoto);

module.exports = router;
