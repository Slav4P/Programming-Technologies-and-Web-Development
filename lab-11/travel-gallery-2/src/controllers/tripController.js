const model = require('../models/tripModel');
class TripController {
  async getTrips(_req,res){res.json(await model.getAll());}
  async getOneTrip(req,res){const item=await model.getById(req.params.id);if(!item)return res.status(404).json({message:'Путешествие не найдено'});res.json(item);}
  async createTrip(req,res){if(!req.body.title?.trim())return res.status(400).json({message:'Укажите название путешествия'});res.status(201).json(await model.create(req.body));}
  async updateTrip(req,res){const item=await model.update(req.params.id,req.body);if(!item)return res.status(404).json({message:'Путешествие не найдено'});res.json(item);}
  async deleteTrip(req,res){const item=await model.delete(req.params.id);if(!item)return res.status(404).json({message:'Путешествие не найдено'});res.json({message:'Путешествие удалено',trip:item});}
}
module.exports=new TripController();
