const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;
const DATA_PATH = path.join(__dirname, 'data', 'leads.json');
const SUBMISSION_LOG = path.join(__dirname, 'data', 'submission_log.txt');

// Append-only plain-text log of every lead/submission so submissions are
// visible and auditable (the old queries.log was never written by the node app).
function appendSubmissionLog(entry) {
  const line = [
    new Date().toISOString(),
    entry.source || 'Unknown',
    entry.name || '',
    entry.email || '',
    entry.company || '',
    entry.location || '',
    entry.quantity || '',
    (entry.requirement || '').replace(/\s+/g, ' ').slice(0, 200),
    entry.ip || ''
  ].join(' | ');
  try { fs.appendFileSync(SUBMISSION_LOG, line + '\n'); } catch (e) { /* best effort */ }
}

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Host canonicalization: non-www -> www (301). Apache proxies with
// ProxyPreserveHost On, so Express sees the real client host. Without this,
// https://makhanabazar.com/ serves 200 on a second live host and splits signals.
app.use((req, res, next) => {
  const host = (req.headers.host || '').split(':')[0];
  if (host === 'makhanabazar.com') {
    return res.redirect(301, 'https://www.makhanabazar.com' + (req.originalUrl || req.url));
  }
  next();
});

// Canonical URL redirects (.html -> clean, /index.html -> /)
app.use((req, res, next) => {
  const url = req.originalUrl || '';
  if (url === '/index.html' || url.startsWith('/index.html?')) {
    const qs = url.includes('?') ? url.slice(url.indexOf('?')) : '';
    return res.redirect(301, '/' + qs);
  }
  if (req.path.endsWith('.html')) {
    const cleanPath = req.path.replace(/\.html$/, '');
    const qs = url.includes('?') ? url.slice(url.indexOf('?')) : '';
    return res.redirect(301, cleanPath + qs);
  }
  return next();
});

// Clean URL routes -> HTML files
const cleanRoutes = {
  '/': 'index.html',
  '/about': 'about.html',
  '/blog': 'blog.html',
  '/bulk-makhana-supplier-india': 'bulk-makhana-supplier-india.html',
  '/export-wholesale-makhana-india': 'export-wholesale-makhana-india.html',
  '/faq': 'faq.html',
  '/foxnut-manufacturer-india': 'foxnut-manufacturer-india.html',
  '/import-makhana-query': 'import-makhana-query.html',
  '/makhana-foxnut-supplier-usa': 'makhana-foxnut-supplier-usa.html',
  '/makhana-export-trends-2026': 'makhana-export-trends-2026.html',
  '/makhana-manufacturer-in-bihar': 'makhana-manufacturer-in-bihar.html',
  '/makhana-wholesale-supplier-uae-dubai': 'makhana-wholesale-supplier-uae-dubai.html',
  '/MakhanaBenefit': 'MakhanaBenefit.html',
  '/MakhanaBenefits': 'MakhanaBenefits.html',
  '/MakhanaBoard': 'MakhanaBoard.html',
  '/MakhanaFarming': 'MakhanaFarming.html',
  '/private-label-makhana-manufacturer': 'private-label-makhana-manufacturer.html',
  '/sitemap': 'sitemap.html',
  '/TermCalculator': 'TermCalculator.html',
  '/chatbot': 'chatbot.html',
  '/makhana-exporter-in-italy': 'makhana-exporter-in-italy.html',
  '/makhana-exporter-in-switzerland': 'makhana-exporter-in-switzerland.html',
  '/makhana-exporter-in-israel': 'makhana-exporter-in-israel.html',
  '/makhana-exporter-in-spain': 'makhana-exporter-in-spain.html',
  '/makhana-exporter-in-ireland': 'makhana-exporter-in-ireland.html',
  '/makhana-exporter-in-mexico': 'makhana-exporter-in-mexico.html',
  '/makhana-exporter-in-turkey': 'makhana-exporter-in-turkey.html',
  '/makhana-exporter-in-indonesia': 'makhana-exporter-in-indonesia.html',
  '/makhana-exporter-in-sweden': 'makhana-exporter-in-sweden.html',
  '/makhana-exporter-in-denmark': 'makhana-exporter-in-denmark.html',
  '/makhana-exporter-in-belgium': 'makhana-exporter-in-belgium.html',
  '/makhana-exporter-in-egypt': 'makhana-exporter-in-egypt.html',
  '/makhana-exporter-in-nigeria': 'makhana-exporter-in-nigeria.html',
  '/makhana-exporter-in-nepal': 'makhana-exporter-in-nepal.html',
  '/makhana-exporter-in-sri-lanka': 'makhana-exporter-in-sri-lanka.html',
  '/makhana-exporter-in-vietnam': 'makhana-exporter-in-vietnam.html',
  '/makhana-exporter-in-philippines': 'makhana-exporter-in-philippines.html',
  '/makhana-exporter-in-bangladesh': 'makhana-exporter-in-bangladesh.html',
  '/makhana-exporter-in-brazil': 'makhana-exporter-in-brazil.html',
  '/makhana-exporter-in-argentina': 'makhana-exporter-in-argentina.html',
  '/makhana-exporter-in-kenya': 'makhana-exporter-in-kenya.html',
  '/makhana-exporter-in-poland': 'makhana-exporter-in-poland.html',
  '/blog-makhana-export-complete-guide': 'blog-makhana-export-complete-guide.html',
  '/blog-roasted-vs-raw-makhana': 'blog-roasted-vs-raw-makhana.html',
  '/blog-makhana-supplier-selection-checklist': 'blog-makhana-supplier-selection-checklist.html',
  '/blog-makhana-quality-certifications': 'blog-makhana-quality-certifications.html',
  '/blog-bulk-makhana-pricing': 'blog-bulk-makhana-pricing.html',
  '/blog-mithila-makhana-global-superfood': 'blog-mithila-makhana-global-superfood.html',
  '/makhana-export-to-saudi-arabia-guide': 'makhana-export-to-saudi-arabia-guide.html',
  '/pitch-deck': 'pitch-deck.html',
  '/private-label-makhana-australia': 'private-label-makhana-australia.html',
  '/private-label-makhana-bahrain': 'private-label-makhana-bahrain.html',
  '/private-label-makhana-canada': 'private-label-makhana-canada.html',
  '/private-label-makhana-france': 'private-label-makhana-france.html',
  '/private-label-makhana-germany': 'private-label-makhana-germany.html',
  '/private-label-makhana-japan': 'private-label-makhana-japan.html',
  '/private-label-makhana-kuwait': 'private-label-makhana-kuwait.html',
  '/private-label-makhana-malaysia': 'private-label-makhana-malaysia.html',
  '/private-label-makhana-netherlands': 'private-label-makhana-netherlands.html',
  '/private-label-makhana-new-zealand': 'private-label-makhana-new-zealand.html',
  '/private-label-makhana-oman': 'private-label-makhana-oman.html',
  '/private-label-makhana-qatar': 'private-label-makhana-qatar.html',
  '/private-label-makhana-saudi-arabia': 'private-label-makhana-saudi-arabia.html',
  '/private-label-makhana-singapore': 'private-label-makhana-singapore.html',
  '/private-label-makhana-south-africa': 'private-label-makhana-south-africa.html',
  '/private-label-makhana-south-korea': 'private-label-makhana-south-korea.html',
  '/private-label-makhana-thailand': 'private-label-makhana-thailand.html',
  '/private-label-makhana-uae': 'private-label-makhana-uae.html',
  '/private-label-makhana-uk': 'private-label-makhana-uk.html',
  '/private-label-makhana-usa': 'private-label-makhana-usa.html',
  '/merchant-consolidator-makhana': 'merchant-consolidator-makhana.html',
  '/makhana-exporter-in-russia': 'makhana-exporter-in-russia.html',
};

// Legacy alias: old private-label Russia URL -> renamed exporter URL (SEO 301)
app.get('/private-label-makhana-russia', (req, res) => {
  const qs = req.originalUrl.includes('?') ? req.originalUrl.slice(req.originalUrl.indexOf('?')) : '';
  return res.redirect(301, '/makhana-exporter-in-russia' + qs);
});

// 2026-10-17 SEO consolidation: fold the duplicate Germany exporter page into the
// ranking private-label Germany page (exporter page had 0 impressions since Jan-2026;
// private-label-makhana-germany ranks ~7.9 avg with 827 impr). Express first-match:
// must be registered before the catch-all '/makhana-exporter-in-:countrySlug' route.
app.get('/makhana-exporter-in-germany', (req, res) => {
  const qs = req.originalUrl.includes('?') ? req.originalUrl.slice(req.originalUrl.indexOf('?')) : '';
  return res.redirect(301, '/private-label-makhana-germany' + qs);
});

Object.entries(cleanRoutes).forEach(([route, file]) => {
  app.get(route, (req, res) => {
    res.sendFile(path.join(__dirname, file));
  });
});

app.get('/private-label-makhana-:countrySlug', (req, res, next) => {
  const countrySlug = String(req.params.countrySlug || '').toLowerCase();
  if (!/^[a-z0-9-]+$/.test(countrySlug)) return next();

  const file = `private-label-makhana-${countrySlug}.html`;
  const filePath = path.join(__dirname, file);
  if (!fs.existsSync(filePath)) return next();

  return res.sendFile(filePath);
});

app.get('/makhana-exporter-in-:countrySlug', (req, res, next) => {
  const countrySlug = String(req.params.countrySlug || '').toLowerCase();
  if (!/^[a-z0-9-]+$/.test(countrySlug)) return next();

  const file = `makhana-exporter-in-${countrySlug}.html`;
  const filePath = path.join(__dirname, file);
  if (!fs.existsSync(filePath)) return next();

  return res.sendFile(filePath);
});

app.use(express.static(__dirname));

function safeReadLeads() {
  try {
    const raw = fs.readFileSync(DATA_PATH, 'utf8');
    return JSON.parse(raw || '[]');
  } catch (err) {
    return [];
  }
}

function safeWriteLeads(leads) {
  fs.writeFileSync(DATA_PATH, JSON.stringify(leads, null, 2));
}

function detectIntent(message = '') {
  const text = message.toLowerCase();
  if (text.includes('export') || text.includes('usa') || text.includes('uae') || text.includes('uk') || text.includes('shipment')) return 'export';
  if (text.includes('bulk') || text.includes('b2b') || text.includes('wholesale') || text.includes('25kg') || text.includes('50kg')) return 'bulk';
  if (text.includes('price') || text.includes('rate') || text.includes('cost')) return 'price';
  if (text.includes('retail') || text.includes('home') || text.includes('family') || text.includes('snack')) return 'retail';
  return 'general';
}

function pricingByIntent(intent) {
  const retail = 'Retail indicative: 50g Rs 35-60 | 100g Rs 60-110 | 1kg Rs 450-900.';
  const bulk = 'Bulk indicative: 25kg+ best price depends on quantity, grade, and dispatch terms.';
  const exportMsg = 'Export pricing depends on destination, Incoterm (FOB/CIF/EXW), and volume.';
  if (intent === 'bulk') return `${retail} ${bulk}`;
  if (intent === 'export') return `${retail} ${exportMsg}`;
  if (intent === 'price') return `${retail} ${bulk}`;
  return retail;
}

// Also handle /contact/add so the website popup form works
// (scripts.js posts to /contact/add on the same origin)
app.post('/contact/add', (req, res) => {
  const { name, email, query } = req.body || {};
  if (!name || !email) {
    return res.status(400).json({ error: 'Name and email are required' });
  }

  // Save to contacts.json in data directory
  const contactsPath = path.join(__dirname, 'data', 'contacts.json');
  let contacts = [];
  try { contacts = JSON.parse(fs.readFileSync(contactsPath, 'utf8')); } catch(e) {}
  const newContact = { id: Date.now().toString(), name, email, query: query || '', createdAt: new Date().toISOString() };
  contacts.push(newContact);
  fs.writeFileSync(contactsPath, JSON.stringify(contacts, null, 2));

  // Also add to CRM unified_crm.json
  try {
    const crmPath = '/root/crm/unified_crm.json';
    if (fs.existsSync(crmPath)) {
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
        Lead_Source: 'Makhanabazar Website Contact Form',
        Lead_Score: 60,
        Status: 'New - Website Form',
        Last_Contact_Date: '',
        Next_Action: 'Reply to query',
        Notes: `Website contact form: ${query || 'No message'}`,
        Created_Date: new Date().toISOString(),
        Updated_Date: new Date().toISOString(),
        Extra: ''
      };
      crm.leads.push(newLead);
      crm.metadata.total_leads = crm.leads.length;
      crm.metadata.last_updated = new Date().toISOString().split('T')[0];
      fs.writeFileSync(crmPath, JSON.stringify(crm, null, 2));
      console.log(`CRM lead #${newLead.Lead_ID}: ${name} (${email}) from contact form`);
    }
  } catch (e) {
    console.error('CRM update error:', e.message);
  }

  return res.json({ success: true, message: 'Contact added!', id: newContact.id });
});

app.post('/api/leads', (req, res) => {
  const { name, phone, requirement, quantity, location, purpose, intent, source, email, company } = req.body || {};
  const cleanPhone = String(phone || '').replace(/\\D/g, '').slice(-10);

  const lead = {
    id: `lead_${Date.now()}`,
    name: name || 'Unknown',
    phone: cleanPhone || '',
    email: email || '',
    company: company || '',
    requirement: requirement || '',
    quantity: quantity || '',
    location: location || '',
    purpose: purpose || '',
    intent: intent || '',
    source: source || 'Makhanaginie',
    createdAt: new Date().toISOString()
  };

  const leads = safeReadLeads();
  leads.unshift(lead);
  safeWriteLeads(leads);

  appendSubmissionLog({ source: lead.source, name, email, company, location, quantity, requirement, ip: req.headers['x-forwarded-for'] || req.socket.remoteAddress || '' });

  // Also add to CRM
  try {
    const crmPath = '/root/crm/unified_crm.json';
    if (require('fs').existsSync(crmPath)) {
      const crm = JSON.parse(require('fs').readFileSync(crmPath, 'utf8'));
      const maxId = crm.leads.reduce((max, l) => Math.max(max, l.Lead_ID || 0), 0);
      const newLead = {
        Lead_ID: maxId + 1,
        Lead_Type: 'Buyer',
        Company_Name: company || '',
        Contact_Name: name || 'Unknown',
        Designation: '',
        Country: location || '',
        Website: '',
        LinkedIn: '',
        Email: email || '',
        Phone: cleanPhone || '',
        Lead_Source: source || 'Makhanabazar Export Query Form',
        Lead_Score: 70,
        Status: 'New - Website Form',
        Last_Contact_Date: '',
        Next_Action: 'Reply to export query',
        Notes: `Export query: ${requirement || ''} | ${quantity || ''}`,
        Created_Date: new Date().toISOString(),
        Updated_Date: new Date().toISOString(),
        Extra: ''
      };
      crm.leads.push(newLead);
      crm.metadata.total_leads = crm.leads.length;
      crm.metadata.last_updated = new Date().toISOString().split('T')[0];
      require('fs').writeFileSync(crmPath, JSON.stringify(crm, null, 2));
      console.log(`CRM lead #${newLead.Lead_ID}: ${name} (${email}) from ${location}`);
    }
  } catch (e) {
    console.error('CRM update error:', e.message);
  }

  return res.json({ ok: true });
});

// Import Query form (was posting to a dead .php handler). Maps form field names
// (buyer_name, company_name, buyer_email, buyer_country, requirement_qty,
// shipping_term, buyer_message) to the canonical lead store.
app.post('/import-query-handler', (req, res) => {
  const b = req.body || {};
  const name = b.buyer_name || b.name || 'Unknown';
  const email = b.buyer_email || b.email || '';
  const company = b.company_name || b.company || '';
  const location = b.buyer_country || b.country || b.location || '';
  const quantity = b.requirement_qty || b.quantity || '';
  const purpose = b.shipping_term || b.purpose || '';
  const requirement = b.buyer_message || b.details || b.requirement || '';
  const cleanPhone = String(b.phone || '').replace(/\D/g, '').slice(-10);
  const isConsolidation = String(b.lead_type || '').toLowerCase() === 'consolidation';
  const leadSource = isConsolidation ? 'Makhanabazar Consolidator Form' : 'Makhanabazar Import Query Form';
  const nextAction = isConsolidation ? 'Reply to consolidation query — group with compatible buyers' : 'Reply to import query';

  const leads = safeReadLeads();
  leads.unshift({
    id: `lead_${Date.now()}`,
    name, phone: cleanPhone, email, company,
    requirement, quantity, location, purpose,
    intent: 'export', source: leadSource,
    leadType: isConsolidation ? 'consolidation' : 'standard',
    createdAt: new Date().toISOString()
  });
  safeWriteLeads(leads);

  appendSubmissionLog({ source: leadSource, name, email, company, location, quantity, requirement, ip: req.headers['x-forwarded-for'] || req.socket.remoteAddress || '' });

  try {
    const crmPath = '/root/crm/unified_crm.json';
    if (fs.existsSync(crmPath)) {
      const crm = JSON.parse(fs.readFileSync(crmPath, 'utf8'));
      const maxId = crm.leads.reduce((m, l) => Math.max(m, l.Lead_ID || 0), 0);
      crm.leads.push({
        Lead_ID: maxId + 1,
        Lead_Type: 'Buyer',
        Company_Name: company,
        Contact_Name: name,
        Designation: '',
        Country: location,
        Website: '', LinkedIn: '',
        Email: email, Phone: cleanPhone,
        Lead_Source: leadSource,
        Lead_Score: 75,
        Status: 'New - Website Form',
        Last_Contact_Date: '',
        Next_Action: nextAction,
        Notes: `Import query: ${requirement} | ${quantity} | ${purpose}`,
        Created_Date: new Date().toISOString(),
        Updated_Date: new Date().toISOString(),
        Extra: ''
      });
      crm.metadata.total_leads = crm.leads.length;
      crm.metadata.last_updated = new Date().toISOString().split('T')[0];
      fs.writeFileSync(crmPath, JSON.stringify(crm, null, 2));
    }
  } catch (e) { console.error('CRM update error:', e.message); }

  return res.redirect('/thank-you');
});

// A simple thank-you page for form POST redirects.
app.get('/thank-you', (req, res) => {
  res.send(`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Thank you | Makhanabazar</title>
  <style>body{font-family:system-ui,Arial,sans-serif;display:flex;min-height:100vh;align-items:center;justify-content:center;background:#1B4332;color:#fff;margin:0;text-align:center}
  .box{max-width:480px;padding:40px}a{color:#C8952C;font-weight:600;text-decoration:none}</style></head>
  <body><div class="box"><h1>Thank you!</h1><p>We received your import query and our export team will respond within 4 working hours.</p>
  <p><a href="/">← Back to home</a></p></div></body></html>`);
});

app.post('/api/chat', (req, res) => {
  const { message } = req.body || {};
  const intent = detectIntent(message || '');
  const reply = `Thanks! ${pricingByIntent(intent)} We supply from Bihar (Mithila origin) with direct farmer sourcing.`;
  return res.json({ ok: true, intent, reply });
});

app.get('/admin/leads', (req, res) => {
  const leads = safeReadLeads();
  const rows = leads.map(l => `
    <tr>
      <td>${l.name}</td>
      <td>${l.phone}</td>
      <td>${l.intent}</td>
      <td>${l.quantity}</td>
      <td>${l.location}</td>
      <td>${l.requirement}</td>
      <td>${l.createdAt}</td>
    </tr>`).join('');

  res.send(`
    <html>
      <head>
        <title>Makhanaginie Leads</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 24px; background: #fff7e8; }
          table { width: 100%; border-collapse: collapse; background: #fff; }
          th, td { padding: 10px; border: 1px solid #e6d6c0; font-size: 13px; }
          th { background: #f5a524; color: #3a2406; text-align: left; }
        </style>
      </head>
      <body>
        <h2>Makhanaginie Leads</h2>
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Phone</th>
              <th>Intent</th>
              <th>Quantity</th>
              <th>Location</th>
              <th>Requirement</th>
              <th>Time</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </body>
    </html>
  `);
});

app.listen(PORT, () => {
  console.log(`Makhanaginie server running on ${PORT}`);
});
