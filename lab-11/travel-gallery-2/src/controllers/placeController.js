const model = require('../models/placeModel');
class PlaceController {
  async getPlaces(_req,res){res.json(await model.getAll());}
  async getOnePlace(req,res){const item=await model.getById(req.params.id);if(!item)return res.status(404).json({message:'Место не найдено'});res.json(item);}
  async createPlace(req,res){if(!req.body.name?.trim())return res.status(400).json({message:'Укажите название места'});res.status(201).json(await model.create(req.body));}
  async updatePlace(req,res){const item=await model.update(req.params.id,req.body);if(!item)return res.status(404).json({message:'Место не найдено'});res.json(item);}
  async deletePlace(req,res){const item=await model.delete(req.params.id);if(!item)return res.status(404).json({message:'Место не найдено'});res.json({message:'Место удалено',place:item});}
}
module.exports=new PlaceController();
