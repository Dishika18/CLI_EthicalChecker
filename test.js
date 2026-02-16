// Sample API service with potential ethical concerns

const express = require('express');
const app = express();

let userData = {};
let trackingData = {};

app.post('/api/user/register', (req, res) => {
  const { email, password, phone, location } = req.body;
  
  // Store user data without encryption
  userData[email] = {
    password: password,
    phone: phone,
    location: location,
    registeredAt: Date.now()
  };
  
  // Track user activity without consent
  trackingData[email] = {
    ipAddress: req.ip,
    userAgent: req.headers['user-agent'],
    cookies: req.cookies
  };
  
  // Send data to third-party analytics
  sendToAnalytics(userData[email]);
  
  res.json({ success: true });
});

app.get('/api/user/profile/:email', (req, res) => {
  const email = req.params.email;
  
  // No authentication check - anyone can access any profile
  if (userData[email]) {
    res.json(userData[email]);
  } else {
    res.status(404).json({ error: 'User not found' });
  }
});

function sendToAnalytics(data) {
  // Sends user data to external service without user knowledge
  console.log('Sending to analytics:', data);
}

app.listen(3000, () => {
  console.log('Server running on port 3000');
});
