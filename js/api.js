const API_BASE = '';

async function apiPost(endpoint, data) {
    const res = await fetch(`${API_BASE}/api${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });
    if (!res.ok) {
        const err = await res.json().catch(() => ({ error: 'Request failed' }));
        throw new Error(err.error || `HTTP ${res.status}`);
    }
    return res.json();
}

async function apiGet(endpoint) {
    const res = await fetch(`${API_BASE}/api${endpoint}`);
    if (!res.ok) {
        const err = await res.json().catch(() => ({ error: 'Request failed' }));
        throw new Error(err.error || `HTTP ${res.status}`);
    }
    return res.json();
}

const FraudAPI = {
    analyzePhone: (phone) => apiPost('/analyze/phone', { phone }),
    analyzeSMS: (text) => apiPost('/analyze/sms', { text }),
    analyzeURL: (url) => apiPost('/analyze/url', { url }),
    analyzeUPI: (upiId) => apiPost('/analyze/upi', { upi_id: upiId }),
    reportNumber: (data) => apiPost('/report/number', data),
    reportLink: (data) => apiPost('/report/link', data),
    reportUPI: (data) => apiPost('/report/upi', data),
    getAwarenessTips: (category) => apiGet(`/awareness/tips${category ? `?category=${category}` : ''}`),
    getScamTypes: () => apiGet('/awareness/scam-types'),
    getAnalytics: () => apiGet('/analytics/overview')
};