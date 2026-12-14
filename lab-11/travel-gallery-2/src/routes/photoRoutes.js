const Router = require('express')
const router = new Router()
const PhotoController = require('../controllers/photoController')

router.post('/photo', PhotoController.createPhoto)
router.get('/photo', PhotoController.getPhotos)
router.get('photo/:id', PhotoController.getOnePhoto)
router.put('/photo', PhotoController.updatePhoto)
router.delete('/photo/:id', PhotoController.deletePhoto)


module.exports = router