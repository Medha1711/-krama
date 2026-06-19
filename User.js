const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  gender: { type: String, enum: ['Male', 'Female', 'Other'], required: true },
  age: { type: Number, required: true },
  phone: { type: String, required: true },
  email: { type: String, unique: true, required: true },
  bloodGroup: { type: String, required: true },
  username: { type: String, unique: true, required: true },
  password: { type: String, required: true },
  dietaryPreference: { 
    type: String, 
    enum: ['Vegan', 'Vegetarian', 'Non-Vegetarian', 'Satvik', 'Rajasic', 'Tamsic', 'Vedic'], 
    required: true 
  },
  healthConditions: [{ 
    type: String, 
    enum: ['Normal', 'Diabetic', 'Hypertension', 'Heart Disease', 'Kidney Dialysis', 'Gestational Diabetic', 'Pregnancy', 'Periods/Cramps', 'Obesity', 'Malnutrition', 'Underweight', 'Overweight', 'Gym Person'] 
  }],
  lifeStage: { 
    type: String, 
    enum: ['Infant', 'Toddler', 'Kid', 'Teenager', 'Youth', 'Old Age'], 
    required: true 
  },
  weightKg: { type: Number, required: true },
  heightCm: { type: Number, required: true },
  activityLevel: { type: String, enum: ['Sedentary', 'Moderate', 'Active/Gym'], required: true }
}, { timestamps: true });

module.exports = mongoose.model('User', UserSchema);