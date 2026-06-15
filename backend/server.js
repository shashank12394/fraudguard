const express = require('express');
const cors = require('cors');
const path = require('path');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '..')));

const RISK_NUMBERS = {
    '9876543210': { risk: 'high', reason: 'Reported 47 times for KBC scam calls' },
    '9988776655': { risk: 'high', reason: 'Fake bank executive phishing calls' },
};

function analyzePhone(phone) {
    const result = { phone, risk_score: 0, risk_level: 'safe', flags: [] };
    if (RISK_NUMBERS[phone]) {
        const entry = RISK_NUMBERS[phone];
        result.risk_score = entry.risk === 'high' ? 85 : 25;
        result.risk_level = entry.risk === 'high' ? 'critical' : 'low_risk';
        result.flags.push(entry.reason);
    }
    return result;
}

function analyzeSMS(text) {
    return { risk_score: Math.floor(Math.random() * 100), risk_level: 'safe', flags: [] };
}

function analyzeURL(url) {
    return { url, risk_score: Math.floor(Math.random() * 50), risk_level: 'safe', flags: [] };
}

function analyzeUPI(upiId) {
    return { upi_id: upiId, risk_score: Math.floor(Math.random() * 40), risk_level: 'safe', flags: [] };
}

app.post('/api/analyze/phone', (req, res) => {
    const phone = (req.body.phone || '').replace(/\D/g, '').slice(-10);
    if (!/^[6-9]\d{9}$/.test(phone)) return res.status(400).json({ error: 'Invalid phone' });
    res.json(analyzePhone(phone));
});

app.post('/api/analyze/sms', (req, res) => {
    const text = (req.body.text || '').trim();
    if (text.length < 10) return res.status(400).json({ error: 'SMS too short' });
    res.json(analyzeSMS(text));
});

app.post('/api/analyze/url', (req, res) => {
    const url = (req.body.url || '').trim();
    if (!url) return res.status(400).json({ error: 'URL required' });
    res.json(analyzeURL(url));
});

app.post('/api/analyze/upi', (req, res) => {
    const upiId = (req.body.upi_id || '').trim();
    if (!upiId.includes('@')) return res.status(400).json({ error: 'Invalid UPI' });
    res.json(analyzeUPI(upiId));
});

app.post('/api/report/number', (req, res) => {
    res.json({ message: 'Report submitted', id: crypto.randomUUID() });
});

app.post('/api/report/link', (req, res) => {
    res.json({ message: 'Link report submitted', id: crypto.randomUUID() });
});

app.post('/api/report/upi', (req, res) => {
    res.json({ message: 'UPI report submitted', id: crypto.randomUUID() });
});

app.get('/api/awareness/tips', (req, res) => {
    res.json([
        { id: 1, title: 'Never Share OTP', content: 'Banks never ask for OTP over phone. Hang up immediately if someone asks.', category: 'phone' },
        { id: 2, title: 'Verify UPI Before Payment', content: 'Always verify UPI ID carefully. Check for misspellings like "icic1" vs "icici".', category: 'upi' },
        { id: 3, title: 'Check for HTTPS', content: 'Before entering credentials, check if the website uses HTTPS (padlock icon).', category: 'link' },
    ]);
});

app.get('/api/awareness/scam-types', (req, res) => {
    res.json([
        { name: 'UPI Fraud', description: 'Fraudsters trick you into sending money via UPI.', prevention: ['Never share UPI PIN', 'Verify beneficiary UPI ID'], symptoms: ['Unsolicited payment requests'], helpline: '1930' }
    ]);
});

app.get('/api/analytics/overview', (req, res) => {
    res.json({ total_reports: 1250, total_alerts: 5680, critical_alerts: 342, cyber_cases: 145, recent_alerts: [] });
});

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`\n🛡️  FraudGuard Backend running on http://localhost:${PORT}\n`);
});
