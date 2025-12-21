const mongoose = require('mongoose');

const tripLogSchema = new mongoose.Schema({
  action: { type: String, required: true },          
  tripCode: { type: String, required: false },       
  changedFields: { type: [String], default: [] },    
  message: { type: String, default: '' },            
  timestamp: { type: Date, default: Date.now }      
});

module.exports = mongoose.model('triplogs', tripLogSchema);
