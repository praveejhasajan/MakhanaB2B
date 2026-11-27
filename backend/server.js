const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const DATA_DIR = path.join(__dirname, '..', 'data');

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(cors());

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Helper to read/write JSON files
function readJSON(filename) {
  const filepath = path.join(DATA_DIR, filename);
  if (!fs.existsSync(filepath)) return [];
  return JSON.parse(fs.readFileSync(filepath, 'utf8'));
}

function writeJSON(filename, data) {
  const filepath = path.join(DATA_DIR, filename);
  fs.writeFileSync(filepath, JSON.stringify(data, null, 2));
}

// Contact form route
app.post('/contact/add', (req, res) => {
  const { name, email, query } = req.body;
  
  if (!name || !email) {
    return res.status(400).json({ error: 'Name and email are required' });
  }

  const contacts = readJSON('contacts.json');
  const newContact = {
    id: Date.now().toString(),
    name,
    email,
    query: query || '',
    createdAt: new Date().toISOString()
  };
  contacts.push(newContact);
  writeJSON('contacts.json', contacts);

  // Also append to CRM unified_crm.json
  const crmPath = '/root/crm/unified_crm.json';
  try {
    const crm = JSON.parse(fs.readFileSync(crmPath, 'utf8'));
    const maxId = crm.leads.reduce((max, l) => Math.max(max, l.Lead_ID || 0), 0);
    const newLead = {
      Lead_ID: maxId + 1,
      Lead_Type: 'Buyer',
      Company_Name: '',
      Contact_Name: name,
      Designation: '',
      Country: '',
      Website: '',
      LinkedIn: '',
      Email: email,
      Phone: '',
      Lead_Source: 'Makhanabazar.com Website Form',
      Lead_Score: 60,
      Status: 'New - Website Form',
      Last_Contact_Date: '',
      Next_Action: 'Reply to query',
      Notes: `Website form submission: ${query || 'No message'}`,
      Created_Date: new Date().toISOString(),
      Updated_Date: new Date().toISOString(),
      Extra: ''
    };
    crm.leads.push(newLead);
    crm.metadata.total_leads = crm.leads.length;
    crm.metadata.last_updated = new Date().toISOString().split('T')[0];
    fs.writeFileSync(crmPath, JSON.stringify(crm, null, 2));
    console.log(`Lead #${newLead.Lead_ID} added to CRM: ${name} (${email})`);
  } catch (e) {
    console.error('CRM update error:', e.message);
  }

  res.json({ success: true, message: 'Contact added!', id: newContact.id });
});

// Get contacts (for admin view)
app.get('/contacts', (req, res) => {
  const contacts = readJSON('contacts.json');
  res.json(contacts);
});

// Delivery calculator
app.get('/calculate-delivery', (req, res) => {
  const { pincode, weight } = req.query;
  if (!pincode || !weight) {
    return res.status(400).json({ message: 'Pincode and weight are required' });
  }
  res.json({ deliveryCharge: 100 });
});

// Health check
app.get('/', (req, res) => {
  res.send('Makhanabazar Backend Running');
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
