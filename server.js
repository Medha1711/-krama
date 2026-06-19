const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const User = require('./User');
require('dotenv').config();

const app = express();
app.use(express.json());
app.use(cors());

const JWT_SECRET = 'KRAMA_SECURE_KEY_2026';

// --- CORE CLINICAL REASONING ALGORITHM ---
function computeClinicalNutrition(user, currentCraving) {
  const heightInMeters = user.heightCm / 100;
  const bmi = (user.weightKg / (heightInMeters * heightInMeters)).toFixed(1);
  
  let bmiStatus = 'Normal';
  if (bmi < 18.5) bmiStatus = 'Underweight/Malnutrition';
  else if (bmi >= 18.5 && bmi < 25) bmiStatus = 'Normal';
  else if (bmi >= 25 && bmi < 30) bmiStatus = 'Overweight';
  else bmiStatus = 'Obesity';

  // Base BMR Calculation (Mifflin-St Jeor)
  let bmr = (user.gender === 'Male')
    ? (10 * user.weightKg) + (6.25 * user.heightCm) - (5 * user.age) + 5
    : (10 * user.weightKg) + (6.25 * user.heightCm) - (5 * user.age) - 161;

  let multiplier = 1.2;
  if (user.activityLevel === 'Moderate') multiplier = 1.375;
  if (user.activityLevel === 'Active/Gym' || user.healthConditions.includes('Gym Person')) multiplier = 1.725;
  
  let allowedCalories = Math.round(bmr * multiplier);

  // Structural Adjustments Based on Demographic Categories
  if (user.lifeStage === 'Infant') { allowedCalories = 650; }
  else if (user.lifeStage === 'Toddler') { allowedCalories = 1200; }
  else if (user.lifeStage === 'Old Age') { allowedCalories -= 150; }

  let targetWaterLiters = (user.gender === 'Male') ? 3.5 : 2.7;
  let proteinRatio = 0.20, carbRatio = 0.50, fatRatio = 0.30;
  
  let stronglyRecommended = [];
  let strictlyRestricted = [];
  let microNutrients = ['General Multivitamin', 'Zinc', 'Vitamin D3'];

  // Overlapping Pathology Rules Engine
  if (user.healthConditions.includes('Diabetic') || user.healthConditions.includes('Gestational Diabetic')) {
    allowedCalories -= 250;
    carbRatio = 0.40; // Controlled glycemic distribution
    fatRatio = 0.35;
    strictlyRestricted.push('White Sugar', 'High-GI Mangoes', 'Refined Flour', 'Sugary Sodas', 'White Rice');
    stronglyRecommended.push('Sprouted Fenugreek', 'Quinoa', 'Bitter Gourd', 'High-Fiber Oats');
    microNutrients.push('Chromium Picolinate', 'Magnesium');
  }

  if (user.healthConditions.includes('Hypertension') || user.healthConditions.includes('Heart Disease')) {
    strictlyRestricted.push('High-Sodium Table Salt', 'Pickles', 'Processed Frozen Meals', 'Trans-fats/Vanaspati', 'Deep Fried Snacks');
    stronglyRecommended.push('Garlic Infusions', 'Flaxseeds (Omega-3)', 'Arjuna Bark Tea', 'Walnuts');
    microNutrients.push('Coenzyme Q10', 'Potassium');
  }

  if (user.healthConditions.includes('Kidney Dialysis')) {
    targetWaterLiters = 1.2; // Strict fluid volume capping
    proteinRatio = 0.25;     // High-quality but calculated protein replacement
    strictlyRestricted.push('High-Potassium Bananas', 'Oranges', 'Spinach', 'Tomatoes', 'Salt Substitutes containing Potassium');
    stronglyRecommended.push('Egg Whites (if non-veg)', 'Moong Dal (controlled portions)', 'Bottle Gourd');
    microNutrients = ['Renal Caps', 'Iron', 'Active Vitamin D'];
  }

  if (user.healthConditions.includes('Pregnancy')) {
    allowedCalories += 350;
    stronglyRecommended.push('Folate-Rich Asparagus', 'Pasteurized Dairy', 'Lentil Soup');
    microNutrients.push('Folic Acid', 'Elemental Iron', 'Calcium');
  }

  if (user.healthConditions.includes('Periods/Cramps')) {
    stronglyRecommended.push('Ginger-Chamomile Blend', '70% Dark Chocolate', 'Soaked Almonds');
    if (currentCraving === 'Sweet') stronglyRecommended.push('Stevia-sweetened Oats', 'Black Dates');
    if (currentCraving === 'Salty') stronglyRecommended.push('Roasted Makhana with a pinch of Pink Salt');
  }

  // Vedic & Dietary Framework Overlays
  if (user.dietaryPreference === 'Satvik') {
    strictlyRestricted.push('Onion', 'Garlic', 'Meat', 'Eggs', 'Alcohol', 'Stale/Leftover Meals');
    stronglyRecommended.push('Fresh Cow Ghee', 'Fresh Sweet Fruits', 'Almonds', 'Honey');
  } else if (user.dietaryPreference === 'Tamsic') {
    stronglyRecommended.push('Fermented foods', 'Heavy proteins');
  } else if (user.dietaryPreference === 'Vegan') {
    strictlyRestricted.push('Dairy Milk', 'Cheese', 'Ghee', 'Honey', 'Meat', 'Eggs');
    stronglyRecommended.push('Soy Milk', 'Tofu', 'Almond Milk');
  }

  // Final Macro Calculations ensuring we do not exceed daily calorie constraints
  const proteinGrams = Math.round((allowedCalories * proteinRatio) / 4);
  const carbsGrams = Math.round((allowedCalories * carbRatio) / 4);
  const fatsGrams = Math.round((allowedCalories * fatRatio) / 9);

  return {
    bmi,
    bmiStatus,
    allowedCalories,
    waterRequirement: `${targetWaterLiters}L`,
    macros: { protein: `${proteinGrams}g`, carbs: `${carbsGrams}g`, fats: `${fatsGrams}g` },
    micronutrients: microNutrients,
    stronglyRecommended: [...new Set(stronglyRecommended)],
    strictlyRestricted: [...new Set(strictlyRestricted)]
  };
}

// --- APP APIS ---
app.post('/api/auth/register', async (req, res) => {
  try {
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(req.body.password, salt);
    const newUser = new User({ ...req.body, password: passwordHash });
    await newUser.save();
    res.status(201).json({ success: true, message: "Krama Account Created Successfully" });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  const { username, password } = req.body;
  const user = await User.findOne({ username });
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ success: false, error: "Invalid clinical credentials" });
  }
  const token = jwt.sign({ userId: user._id }, JWT_SECRET);
  res.json({ success: true, token, user });
});

app.post('/api/auth/forget-password', async (req, res) => {
  const { email, phone, newPassword } = req.body;
  const user = await User.findOne({ email, phone });
  if (!user) return res.status(404).json({ success: false, error: "Verification variables mismatch" });
  
  const salt = await bcrypt.genSalt(10);
  user.password = await bcrypt.hash(newPassword, salt);
  await user.save();
  res.json({ success: true, message: "Security parameters reset completed" });
});

app.post('/api/nutrition/metrics', async (req, res) => {
  const { userId, craving } = req.body;
  const user = await User.findById(userId);
  if (!user) return res.status(404).json({ error: "User record missing" });
  const plan = computeClinicalNutrition(user, craving);
  res.json(plan);
});

// MongoDB Connection - supports both local and cloud
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/krama_health';

mongoose.connect(MONGO_URI, { 
  serverSelectionTimeoutMS: 5000,
  socketTimeoutMS: 5000 
})
  .then(() => {
    app.listen(5000, () => console.log('✅ Krama Medical Node Core Active on Port 5000 - MongoDB Connected'));
  })
  .catch(err => {
    console.error('❌ MongoDB Connection Failed:', err.message);
    console.log('\n📌 SETUP OPTIONS:');
    console.log('\nOption 1 - Local MongoDB:');
    console.log('   Windows: net start MongoDB');
    console.log('   Then run: node server.js\n');
    console.log('Option 2 - MongoDB Atlas (Cloud):');
    console.log('   1. Create account at mongodb.com/cloud/atlas');
    console.log('   2. Create a cluster');
    console.log('   3. Copy connection string from: Cluster > Connect > Drivers');
    console.log('   4. Set environment variable:');
    console.log('      set MONGO_URI=mongodb+srv://user:pass@cluster.mongodb.net/krama_health?retryWrites=true&w=majority');
    console.log('   5. Run: node server.js\n');
    process.exit(1);
  });