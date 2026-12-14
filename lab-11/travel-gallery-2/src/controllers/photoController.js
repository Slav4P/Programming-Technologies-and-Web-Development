const db = require('../config/db')

class PhotoController {
    async createPhoto(req, res) {
        const {title, description, image_url} = req.body  
        const newPhoto = await db.query('INSERT INTO photos (title, description, image_url) values ($1, $2, $3) RETURNING *', [title, description, image_url])
        res.json(newPhoto.rows[0])
    }
    async getPhotos(req, res) {

    }
    async getOnePhoto(req, res) {

    }
    async updatePhoto(req, res) {

    }
    async deletePhoto(req, res) {

    }
}

module.exports = new PhotoController()