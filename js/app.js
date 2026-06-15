document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initPhoneAnalyzer();
    initSMSAnalyzer();
    initURLScanner();
    initUPIChecker();
    initReporting();
    initAwareness();
    loadAnalytics();
});

function initNavigation() {
    const tabs = document.querySelectorAll('.nav-tab');
    const contents = document.querySelectorAll('.tab-content');

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const target = tab.dataset.tab;
            tabs.forEach(t => t.classList.remove('active'));
            contents.forEach(c => c.classList.remove('active'));
            tab.classList.add('active');
            const targetEl = document.getElementById(target);
            if (targetEl) targetEl.classList.add('active');
        });
    });
}

function showLoading(btn) {
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner"></span> Analyzing...';
}

function hideLoading(btn, text) {
    btn.disabled = false;
    btn.innerHTML = text;
}

function showResult(elementId, result, type) {
    const el = document.getElementById(elementId);
    const riskLevel = result.risk_level || 'safe';
    const score = result.risk_score || 0;

    el.className = `result-card show ${riskLevel}`;

    const labels = {
        critical: 'CRITICAL - Immediate Danger',
        suspicious: 'SUSPICIOUS - Proceed with Caution',
        low_risk: 'LOW RISK - Minor Concerns',
        safe: 'SAFE - No Issues Detected'
    };

    const icons = {
        critical: '🚨',
        suspicious: '⚠️',
        low_risk: 'ℹ️',
        safe: '✅'
    };

    let flagsHtml = '';
    if (result.flags && result.flags.length > 0) {
        flagsHtml = '<div style="margin-top: 12px;"><strong>Issues:</strong>' +
            result.flags.map(f => `<div style="font-size: 13px; margin-top: 4px;">• ${f}</div>`).join('') + '</div>';
    }

    el.innerHTML = `
        <div style="display:flex;align-items:center;gap:12px;">
            <span style="font-size:32px;">${icons[riskLevel]}</span>
            <div>
                <div style="font-size: 16px; font-weight: 600;">${labels[riskLevel]}</div>
                <div style="font-size: 28px; font-weight: 800; margin-top: 4px;">${score}/100</div>
            </div>
        </div>
        ${flagsHtml}
    `;
}

function showAlert(elementId, message, type = 'success') {
    const el = document.getElementById(elementId);
    el.className = `alert show alert-${type}`;
    el.textContent = message;
    setTimeout(() => { el.classList.remove('show'); }, 6000);
}

function initPhoneAnalyzer() {
    const btn = document.getElementById('analyze-phone-btn');
    const input = document.getElementById('phone-input');

    btn.addEventListener('click', async () => {
        const phone = input.value.trim();
        if (!phone) { showAlert('phone-alert', 'Please enter a phone number', 'error'); return; }
        showLoading(btn);
        try {
            const result = await FraudAPI.analyzePhone(phone);
            showResult('phone-result', result, 'phone');
        } catch (e) {
            showAlert('phone-alert', 'Error: ' + e.message, 'error');
        } finally {
            hideLoading(btn, '🔍 Check Number');
        }
    });

    input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') btn.click();
    });
}

function initSMSAnalyzer() {
    const btn = document.getElementById('analyze-sms-btn');
    const input = document.getElementById('sms-input');

    btn.addEventListener('click', async () => {
        const text = input.value.trim();
        if (!text) { showAlert('sms-alert', 'Please paste SMS text', 'error'); return; }
        showLoading(btn);
        try {
            const result = await FraudAPI.analyzeSMS(text);
            showResult('sms-result', result, 'sms');
        } catch (e) {
            showAlert('sms-alert', 'Error: ' + e.message, 'error');
        } finally {
            hideLoading(btn, '📨 Scan SMS');
        }
    });
}

function initURLScanner() {
    const btn = document.getElementById('scan-url-btn');
    const input = document.getElementById('url-input');

    btn.addEventListener('click', async () => {
        const url = input.value.trim();
        if (!url) { showAlert('url-alert', 'Please enter a URL to scan', 'error'); return; }
        showLoading(btn);
        try {
            const result = await FraudAPI.analyzeURL(url);
            showResult('url-result', result, 'url');
        } catch (e) {
            showAlert('url-alert', 'Error: ' + e.message, 'error');
        } finally {
            hideLoading(btn, '🔗 Scan Link');
        }
    });
}

function initUPIChecker() {
    const btn = document.getElementById('check-upi-btn');
    const input = document.getElementById('upi-input');

    btn.addEventListener('click', async () => {
        const upi = input.value.trim();
        if (!upi) { showAlert('upi-alert', 'Please enter a UPI ID', 'error'); return; }
        showLoading(btn);
        try {
            const result = await FraudAPI.analyzeUPI(upi);
            showResult('upi-result', result, 'upi');
        } catch (e) {
            showAlert('upi-alert', 'Error: ' + e.message, 'error');
        } finally {
            hideLoading(btn, '💳 Check UPI');
        }
    });
}

function initReporting() {
    const btn = document.getElementById('report-phone-btn');
    btn.addEventListener('click', async () => {
        const data = {
            phone_number: document.getElementById('report-phone').value.trim(),
            scam_type: document.getElementById('report-phone-type').value,
            description: document.getElementById('report-phone-desc').value.trim(),
            reporter_name: document.getElementById('report-name').value.trim() || 'Anonymous'
        };
        if (!data.phone_number) { showAlert('report-alert', 'Please enter phone number', 'error'); return; }
        showLoading(btn);
        try {
            await FraudAPI.reportNumber(data);
            document.getElementById('report-phone').value = '';
            document.getElementById('report-phone-desc').value = '';
            showAlert('report-alert', '✅ Phone number reported successfully!', 'success');
        } catch (e) {
            showAlert('report-alert', 'Error: ' + e.message, 'error');
        } finally {
            hideLoading(btn, '📞 Report Phone');
        }
    });
}

function initAwareness() {
    loadAwarenessTips();
}

async function loadAwarenessTips(category = 'all') {
    const container = document.getElementById('tips-container');
    container.innerHTML = '<div style="color: var(--text-muted);"><span class="spinner"></span> Loading tips...</div>';
    try {
        const tips = await FraudAPI.getAwarenessTips(category === 'all' ? null : category);
        container.innerHTML = tips.map(tip => `
            <div style="background: var(--bg-card); border: 1px solid var(--border); border-radius: 12px; padding: 16px; margin-bottom: 12px;">
                <div style="font-weight: 600; margin-bottom: 8px;">${tip.title}</div>
                <div style="font-size: 14px; color: var(--text-muted);">${tip.content}</div>
            </div>
        `).join('');
    } catch (e) {
        container.innerHTML = '<div class="alert show alert-error">Failed to load awareness tips</div>';
    }
}

async function loadAnalytics() {
    const container = document.getElementById('analytics-stats');
    if (!container) return;
    container.innerHTML = '<div style="color: var(--text-muted);"><span class="spinner"></span> Loading...</div>';
    try {
        const data = await FraudAPI.getAnalytics();
        container.innerHTML = `
            <div class="stat-card"><div class="stat-value">${data.total_reports}</div><div class="stat-label">Total Reports</div></div>
            <div class="stat-card"><div class="stat-value">${data.total_alerts}</div><div class="stat-label">Alerts Generated</div></div>
            <div class="stat-card"><div class="stat-value" style="color: var(--danger);">${data.critical_alerts}</div><div class="stat-label">Critical Alerts</div></div>
            <div class="stat-card"><div class="stat-value">${data.cyber_cases}</div><div class="stat-label">Cyber Cases Filed</div></div>
        `;
    } catch (e) {
        container.innerHTML = '<div class="alert show alert-error">Failed to load analytics</div>';
    }
}