import React, { useState } from 'react';
import './App.css';

export default function App() {
  const [activeView, setActiveView] = useState('login');
  const [userToken, setUserToken] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [clinicalMetrics, setClinicalMetrics] = useState(null);
  const [activeTab, setActiveTab] = useState('summary');
  
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [forgetForm, setForgetForm] = useState({ email: '', phone: '', newPassword: '' });
  const [regForm, setRegForm] = useState({
    name: '', gender: 'Female', age: '', phone: '', email: '', username: '', password: '',
    bloodGroup: 'B+', dietaryPreference: 'Satvik', healthConditions: [], lifeStage: 'Youth',
    weightKg: '', heightCm: '', activityLevel: 'Moderate'
  });

  const runLogin = async (e) => {
    e.preventDefault();
    const res = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(loginForm)
    });
    const payload = await res.json();
    if(payload.success) {
      setUserToken(payload.token);
      setCurrentUser(payload.user);
      loadMedicalMetrics(payload.user._id, '');
    } else { alert(payload.error); }
  };

  const runRegistration = async () => {
    const res = await fetch('http://localhost:5000/api/auth/register', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(regForm)
    });
    const payload = await res.json();
    if(payload.success) { alert("Profile logged. Please Sign In."); setActiveView('login'); }
    else { alert(payload.error); }
  };

  const runPasswordReset = async () => {
    const res = await fetch('http://localhost:5000/api/auth/forget-password', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(forgetForm)
    });
    const payload = await res.json();
    if(payload.success) { alert("Password reset confirmed."); setActiveView('login'); }
    else { alert(payload.error); }
  };

  const loadMedicalMetrics = async (id, cravingVal) => {
    const res = await fetch('http://localhost:5000/api/nutrition/metrics', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: id, craving: cravingVal })
    });
    const output = await res.json();
    setClinicalMetrics(output);
    setActiveView('app-dashboard');
  };

  const handleConditionToggle = (condition) => {
    const updated = regForm.healthConditions.includes(condition)
      ? regForm.healthConditions.filter(item => item !== condition)
      : [...regForm.healthConditions, condition];
    setRegForm({ ...regForm, healthConditions: updated });
  };

  return (
    <div className="krama-phone-shell">
      {/* App Shell Top Header branding across all views */}
      <header className="krama-app-bar">
        <div className="brand-zone">
          <span className="app-logo">🌱</span>
          <div>
            <h1>KRAMA</h1>
            <small>Dietetics & Wellness System</small>
          </div>
        </div>
        <div className="app-rules-badge" onClick={() => alert("KRAMA RULES:\n1. Caloric ceilings are absolute.\n2. Overlapping clinical restrictions take maximum precedence.\n3. Hydration goals adapt dynamically to multi-pathologies.")}>🛈 Rules</div>
      </header>

      {/* VIEW 1: SIGN IN PAGE */}
      {activeView === 'login' && (
        <div className="view-content">
          <form className="auth-form" onSubmit={runLogin}>
            <h2>Welcome Back</h2>
            <p>Access your personalized medical nutrition portal.</p>
            <input type="text" placeholder="Username" required onChange={e => setLoginForm({...loginForm, username: e.target.value})} />
            <input type="password" placeholder="Password" required onChange={e => setLoginForm({...loginForm, password: e.target.value})} />
            <button type="submit" className="action-btn primary">Authenticate</button>
            <div className="form-links">
              <button type="button" className="text-link" onClick={() => setActiveView('forget')}>Forgot Password?</button>
              <button type="button" className="text-link highlight" onClick={() => setActiveView('register')}>Register Patient</button>
            </div>
          </form>
        </div>
      )}

      {/* VIEW 2: PATIENT REGISTRATION PAGE */}
      {activeView === 'register' && (
        <div className="view-content scrollable">
          <div className="auth-form">
            <h2>Clinical Registration</h2>
            <input type="text" placeholder="Patient Name" onChange={e => setRegForm({...regForm, name: e.target.value})} />
            <input type="number" placeholder="Age" onChange={e => setRegForm({...regForm, age: Number(e.target.value)})} />
            <input type="tel" placeholder="Contact Phone Number" onChange={e => setRegForm({...regForm, phone: e.target.value})} />
            <input type="email" placeholder="Email Address" onChange={e => setRegForm({...regForm, email: e.target.value})} />
            <input type="text" placeholder="Choose Username" onChange={e => setRegForm({...regForm, username: e.target.value})} />
            <input type="password" placeholder="Secure Password" onChange={e => setRegForm({...regForm, password: e.target.value})} />
            
            <div className="form-row">
              <select onChange={e => setRegForm({...regForm, gender: e.target.value})}>
                <option value="Female">Female</option> <option value="Male">Male</option> <option value="Other">Other</option>
              </select>
              <input type="text" placeholder="Blood Group (e.g. O+)" onChange={e => setRegForm({...regForm, bloodGroup: e.target.value})} />
            </div>

            <div className="form-row">
              <input type="number" placeholder="Weight (kg)" onChange={e => setRegForm({...regForm, weightKg: Number(e.target.value)})} />
              <input type="number" placeholder="Height (cm)" onChange={e => setRegForm({...regForm, heightCm: Number(e.target.value)})} />
            </div>

            <label className="section-label">Life Stage Demographic</label>
            <select onChange={e => setRegForm({...regForm, lifeStage: e.target.value})}>
              {['Infant', 'Toddler', 'Kid', 'Teenager', 'Youth', 'Old Age'].map(stage => <option key={stage} value={stage}>{stage}</option>)}
            </select>

            <label className="section-label">Dietary Philosophy Preference</label>
            <select onChange={e => setRegForm({...regForm, dietaryPreference: e.target.value})}>
              {['Satvik', 'Rajasic', 'Tamsic', 'Vedic', 'Vegan', 'Vegetarian', 'Non-Vegetarian'].map(diet => <option key={diet} value={diet}>{diet}</option>)}
            </select>

            <label className="section-label">Co-existing Pathologies / Conditions</label>
            <div className="checkbox-cloud">
              {['Diabetic', 'Hypertension', 'Heart Disease', 'Kidney Dialysis', 'Gestational Diabetic', 'Pregnancy', 'Periods/Cramps', 'Obesity', 'Malnutrition', 'Gym Person'].map(cond => (
                <button key={cond} type="button" className={`pill-select ${regForm.healthConditions.includes(cond) ? 'selected' : ''}`} onClick={() => handleConditionToggle(cond)}>
                  {cond}
                </button>
              ))}
            </div>

            <button type="button" className="action-btn primary" onClick={runRegistration}>Save & Compile Profile</button>
            <button type="button" className="action-btn fallback" onClick={() => setActiveView('login')}>Return to Login</button>
          </div>
        </div>
      )}

      {/* VIEW 3: FORGET PASSWORD RESET PAGE */}
      {activeView === 'forget' && (
        <div className="view-content">
          <div className="auth-form">
            <h2>Reset Profile Password</h2>
            <p>Verify registration endpoints to update security credentials.</p>
            <input type="email" placeholder="Registered Email" onChange={e => setForgetForm({...forgetForm, email: e.target.value})} />
            <input type="tel" placeholder="Registered Phone" onChange={e => setForgetForm({...forgetForm, phone: e.target.value})} />
            <input type="password" placeholder="New Password" onChange={e => setForgetForm({...forgetForm, newPassword: e.target.value})} />
            <button type="button" className="action-btn primary" onClick={runPasswordReset}>Re-program Password</button>
            <button type="button" className="action-btn fallback" onClick={() => setActiveView('login')}>Back</button>
          </div>
        </div>
      )}

      {/* VIEW 4: MAIN NUTRITIONAL HEALTH TABS DASHBOARD */}
      {activeView === 'app-dashboard' && clinicalMetrics && (
        <div className="dashboard-wrapper">
          {/* Internal Application Navigation Tab Row */}
          <nav className="tab-navigation-bar">
            <button className={activeTab === 'summary' ? 'tab-btn active' : 'tab-btn'} onClick={() => setActiveTab('summary')}>📊 Health</button>
            <button className={activeTab === 'macronutrients' ? 'tab-btn active' : 'tab-btn'} onClick={() => setActiveTab('macronutrients')}>🥩 Macros</button>
            <button className={activeTab === 'micronutrients' ? 'tab-btn active' : 'tab-btn'} onClick={() => setActiveTab('micronutrients')}>💊 Micronutrients</button>
            <button className={activeTab === 'restrictions' ? 'tab-btn active' : 'tab-btn'} onClick={() => setActiveTab('restrictions')}>🚫 Restrictions</button>
          </nav>

          <div className="tab-pane-content scrollable">
            <div className="patient-banner">
              <h3>Patient Matrix: {currentUser.name}</h3>
              <p>Type: <strong>{currentUser.dietaryPreference}</strong> | Stage: <strong>{currentUser.lifeStage}</strong></p>
              <div className="bmi-strip">
                <span>Calculated BMI: <strong>{clinicalMetrics.bmi}</strong></span>
                <span className="status-indicator">{clinicalMetrics.bmiStatus}</span>
              </div>
            </div>

            {/* TAB INTERFACE: GENERAL SUMMARY */}
            {activeTab === 'summary' && (
              <div className="pane-card animate-fade">
                <h3>Daily Energy Threshold</h3>
                <div className="energy-bubble-grid">
                  <div className="bubble-item calorie-color">
                    <h4>{clinicalMetrics.allowedCalories} kcal</h4>
                    <p>Ceiling Bound</p>
                  </div>
                  <div className="bubble-item fluid-color">
                    <h4>{clinicalMetrics.waterRequirement}</h4>
                    <p>Fluid Volume</p>
                  </div>
                </div>

                <div className="craving-control-box">
                  <label>Adaptive Craving Override Engine</label>
                  <select onChange={e => loadMedicalMetrics(currentUser._id, e.target.value)}>
                    <option value="">No Active Craving</option>
                    <option value="Sweet">Sweet Cravings Matcher</option>
                    <option value="Salty">Salty/Savory Cravings Matcher</option>
                  </select>
                </div>
              </div>
            )}

            {/* TAB INTERFACE: MACRONUTRIENT MATRICES */}
            {activeTab === 'macronutrients' && (
              <div className="pane-card animate-fade">
                <h3>Strict Allocation Targets</h3>
                <div className="macro-row-item">
                  <span>Protein Target:</span><strong>{clinicalMetrics.macros.protein}</strong>
                </div>
                <div className="macro-row-item">
                  <span>Carbohydrates Target:</span><strong>{clinicalMetrics.macros.carbs}</strong>
                </div>
                <div className="macro-row-item">
                  <span>Lipids/Fats Target:</span><strong>{clinicalMetrics.macros.fats}</strong>
                </div>
                <blockquote>These allocations prevent your daily calorie ceiling from being breached.</blockquote>
              </div>
            )}

            {/* TAB INTERFACE: MICRONUTRIENTS & BIOFACTORS */}
            {activeTab === 'micronutrients' && (
              <div className="pane-card animate-fade">
                <h3>Co-Factor Optimization Recommendations</h3>
                <ul className="clinical-listing">
                  {clinicalMetrics.micronutrients.map((micro, idx) => (
                    <li key={idx} className="micro-list-item">🔹 {micro}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* TAB INTERFACE: CLINICAL RESTRICTIONS PANEL */}
            {activeTab === 'restrictions' && (
              <div className="pane-card animate-fade">
                <h4 className="label-recom">🟢 Strongly Recommended Bio-Foods</h4>
                <div className="tag-cluster">
                  {clinicalMetrics.stronglyRecommended.map((f, i) => <span key={i} className="badge-tag green-tag">{f}</span>)}
                </div>

                <h4 className="label-restrict">🔴 Strictly Restricted Foods (Contraindicated)</h4>
                <div className="tag-cluster">
                  {clinicalMetrics.strictlyRestricted.map((f, i) => <span key={i} className="badge-tag red-tag">{f}</span>)}
                </div>
              </div>
            )}

            <button className="action-btn logout-btn" onClick={() => setActiveView('login')}>Sign Out Patient Profile</button>
          </div>
        </div>
      )}
    </div>
  );
}