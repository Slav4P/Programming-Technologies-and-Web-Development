const model = require('../models/categoryModel');
class CategoryController {
  async getCategories(_req,res){res.json(await model.getAll());}
  async createCategory(req,res){if(!req.body.name?.trim())return res.status(400).json({message:'Укажите название категории'});res.status(201).json(await model.create(req.body));}
  async updateCategory(req,res){const item=await model.update(req.params.id,req.body);if(!item)return res.status(404).json({message:'Категория не найдена'});res.json(item);}
  async deleteCategory(req,res){const item=await model.delete(req.params.id);if(!item)return res.status(404).json({message:'Категория не найдена'});res.json({message:'Категория удалена',category:item});}
}
module.exports=new CategoryController();
