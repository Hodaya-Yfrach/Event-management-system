const mongoose = require('mongoose');

const EventSchema = new mongoose.Schema({
  title: { type: String, required: true },
  totalBudget: { type: Number, required: true },
  remainingBudget: { type: Number, required: true },
  date: { type: String, required: true },
  
  // מה שנוצל בפועל (עבור הפס המתמלא)
  categoryBudgets: {
    type: Map,
    of: Number,
    default: { location: 0, decor: 0, food: 0 }
    
  },
  
  // היעדים שהגדרת (למשל ה-30 שקלים) - השדה החדש
  categoryTargets: {
    type: Map,
    of: Number,
    default: { location: 0, decor: 0, food: 0 }
  },

  purchases: [{
    amount: Number,
    category: String,
    note: String,
    date: { type: Date, default: Date.now }
  }]
});

module.exports = mongoose.model('Event', EventSchema);