const examples = {
    scam: `Subject: URGENT - You have been selected for Google Remote Internship!\n\nCongratulations! You have been shortlisted for a Software Development Intern position at Google Inc. Salary: $4,500/week. No experience required. Work from home immediately.\n\nTo confirm your position, please send a registration fee of $150 via UPI to secure your slot. Also share your Aadhaar card and bank account details so we can process your equipment allowance.\n\nReply to: google.internships2024@gmail.com\nContact our HR on WhatsApp: +91-9876543210\n\nThis offer expires in 24 hours!`,
    legit: `Dear Priya,\n\nWe are pleased to offer you an internship as a Product Design Intern at Razorpay for May–July 2025.\n\nStipend: ₹25,000 per month\nLocation: Bangalore (hybrid, 3 days/week in-office)\nDuration: 3 months\n\nPlease complete onboarding via our official HR portal at careers.razorpay.com. Your manager will be Siddharth Rao from the Design team.\n\nKindly sign and return the attached offer letter by April 20th.\n\nRegards,\nTeam HR, Razorpay`,
    suspicious: `Hi! We found your profile on LinkedIn. We'd like to offer you a Marketing Intern role at our startup — StealthAI.\n\nPay: ₹50,000/month (no experience needed!)\nDuration: 6 months, fully remote\n\nWe don't have a formal interview — just a quick chat on WhatsApp. Our website is currently being rebuilt so it's down right now. Please reply with your personal details including phone number, home address, and a photo ID to initiate the process quickly.\n\nRespond within 24 hours or the offer will be withdrawn.`
};

let isAnalyzing = false;

function loadExample(type) {
    document.getElementById('offer-text').value = examples[type];
    switchTab('paste');
}

function switchTab(tab) {
    const isPaste = tab === 'paste';
    document.querySelectorAll('.tab').forEach((t, i) => {
        t.classList.toggle('active', (i === 0 && isPaste) || (i === 1 && !isPaste));
    });
    document.getElementById('tab-paste').classList.toggle('active', isPaste);
    document.getElementById('tab-form').classList.toggle('active', !isPaste);
}

function isNegatedKeyword(lowerText, keyword) {
    const escapedKeyword = keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const negationPatterns = [
        `\\bno\\s+${escapedKeyword}\\b`,
        `\\bwithout\\s+(?:any\\s+)?${escapedKeyword}\\b`,
        `\\b${escapedKeyword}\\s+(?:is\\s+|are\\s+)?(?:not\\s+)?(?:required|needed|applicable|charged)\\b`,
        `\\bno\\s+(?:fees?|charges?|payment)\\s+(?:is\\s+|are\\s+)?(?:required|needed|charged)\\b`,
        `\\bfree\\s+of\\s+charge\\b`
    ];

    return negationPatterns.some(pattern => new RegExp(pattern).test(lowerText));
}
const scamSignals = [
    {
        category: "Payment Request",
        type: "red",
        weight: 45,
        keywords: [
            "registration fee", "processing fee", "security deposit", "upfront fee", 
            "application fee", "training fee", "onboarding fee", "refundable deposit", 
            "advance payment", "buy equipment", "purchase software", "laptop fee", 
            "verification fee", "courier charges", "file charges"
        ],
        message: "Request for upfront payment or fee"
    },
    {
        category: "Sensitive Data Request",
        type: "red",
        weight: 40,
        keywords: [
            "bank account details", "aadhaar card", "pan card", "social security number", 
            "driver's license", "passport copy", "credit card", "debit card", "cvv", 
            "bank login", "share otp", "otp verification"
        ],
        message: "Request for sensitive personal or financial information"
    },
    {
        category: "Unofficial Communication",
        type: "amber",
        weight: 25,
        keywords: [
            "whatsapp", "telegram", "signal", "dm me", "direct message", 
            "chat on whatsapp", "google form", "google forms", "contact on whatsapp"
        ],
        message: "Use of unofficial messaging apps or forms for recruitment"
    },
    {
        category: "Unrealistic Offer / Low Bar",
        type: "amber",
        weight: 30,
        keywords: [
            "no interview", "no experience required", "no experience needed", 
            "earn weekly", "earn hourly", "guaranteed job", "guaranteed internship", 
            "immediate start", "immediate joining", "work from home immediately", 
            "earn from home", "make money online", "quick cash", "like videos", 
            "youtube likes", "easy tasks", "simple tasks", "no skills required", "no skills needed"
        ],
        message: "Unrealistic guarantees or minimal requirements for high payout"
    },
    {
        category: "Generic Email Domain",
        type: "amber",
        weight: 20,
        keywords: [
            "@gmail.com", "@yahoo.com", "@hotmail.com", "@outlook.com", "@protonmail.com"
        ],
        message: "Use of a free, public email domain rather than a corporate domain"
    }
];

function basicCheck(text) {
    let score = 0;
    let reasons = [];
    const lowerText = text.toLowerCase();

    scamSignals.forEach(signal => {
        const detectedKeywords = [];
        signal.keywords.forEach(keyword => {
            const isNeg = (keyword.startsWith('no ') || keyword.startsWith('without '))
                ? false
                : isNegatedKeyword(lowerText, keyword);
            if (lowerText.includes(keyword) && !isNeg) {
                detectedKeywords.push(keyword);
            }
        });

        if (detectedKeywords.length > 0) {
            score += signal.weight;
            reasons.push({
                type: signal.type,
                label: signal.category,
                detail: `${signal.message} (Detected: "${detectedKeywords.join(', ')}")`
            });
        }
    });

    return { score, reasons };
}

function buildFallbackResult(basic, text) {
    const score = Math.min(100, basic.score);
    const verdict = score >= 60 ? 'SCAM' : score >= 30 ? 'SUSPICIOUS' : 'INCONCLUSIVE';

    const hasRedFlags = basic.reasons.length > 0;
    const summary = hasRedFlags
        ? `Keyword scan detected ${basic.reasons.length} suspicious phrase(s) in this offer. AI deep analysis is disabled right now — treat this with caution.`
        : `No obvious scam keywords were detected, but this does not confirm the offer is safe. AI deep analysis is currently disabled — always verify the company and contact details independently before responding.`;

    return {
        verdict,
        score,
        summary,
        signals: [
            ...basic.reasons,
            {
                type: "amber",
                label: "Basic scan only",
                detail: "AI analysis is currently disabled. This result is based on keyword detection only — use your own judgement."
            }
        ]
    };
}

async function analyze() {
    if (isAnalyzing) return;
    isAnalyzing = true;

    const isPaste = document.getElementById('tab-paste').classList.contains('active');
    let text;
    if (isPaste) {
        text = document.getElementById('offer-text').value.trim();
        if (!text || text.length < 20) {
            alert("Enter proper job details");
            isAnalyzing = false;
            return;
        }
    } else {
        const company = document.getElementById('f-company').value.trim();
        const role = document.getElementById('f-role').value.trim();
        const salary = document.getElementById('f-salary').value.trim();
        const contact = document.getElementById('f-contact').value.trim();
        const suspicious = document.getElementById('f-suspicious').value.trim();

        if (!company && !role && !salary && !contact && !suspicious) {
            alert('Enter proper job details');
            isAnalyzing = false;
            return;
        }

        text = [company, role, salary, contact, suspicious].filter(Boolean).join(' | ');
    }

    const basic = basicCheck(text);

    const btn = document.getElementById('analyze-btn');
    btn.disabled = true;
    document.getElementById('btn-text').textContent = 'Analyzing...';
    document.getElementById('loading').classList.add('show');
    document.getElementById('result').classList.remove('show');
    document.getElementById('result').innerHTML = '';

    const loadingText = document.querySelector('.loading-text');
    loadingText.innerText = "Checking keywords...";

    setTimeout(() => {
        const fallback = buildFallbackResult(basic, text);
        renderResult(fallback);

        document.getElementById('loading').classList.remove('show');
        btn.disabled = false;
        document.getElementById('btn-text').textContent = 'Analyze this offer';
        isAnalyzing = false;
    }, 1000);
}

function renderResult(data) {
    const { verdict, score, summary, signals } = data;
    const isScam = verdict === 'SCAM';
    const isSusp = verdict === 'SUSPICIOUS';
    const isInconclusive = verdict === 'INCONCLUSIVE';
    const cls = isScam ? 'scam' : isSusp ? 'warn' : isInconclusive ? 'warn' : 'safe';
    const icon = isScam ? '✕' : isSusp ? '!' : isInconclusive ? '?' : '✓';
    const label = isScam ? 'Likely a Scam' : isSusp ? 'Suspicious Offer' : isInconclusive ? 'Inconclusive' : 'Appears Legitimate';
    const sub = isScam
        ? 'Do not share personal information, pay any fees, or accept this offer.'
        : isSusp
            ? 'Proceed with caution. Verify the company independently before responding.'
            : isInconclusive
                ? 'No red flags detected by keyword scan, but this is not a safety guarantee. Verify independently.'
                : 'This offer shows signs of being genuine. Standard due diligence still recommended.';

    const signalIcons = { red: '✕', amber: '!', green: '✓' };
    const signalLabels = { red: 'Red flag', amber: 'Warning', green: 'Good sign' };

    const signalsHTML = (signals || []).map(s => `
        <div class="signal-item ${s.type}">
            <div class="signal-icon">${signalIcons[s.type] || '•'}</div>
            <div class="signal-content">
                <div class="signal-name">
                    ${s.label}
                    <span class="signal-tag">${signalLabels[s.type] || s.type}</span>
                </div>
                <div class="signal-detail">${s.detail}</div>
            </div>
        </div>`).join('');

    const scoreInt = Math.min(100, Math.max(0, Math.round(score)));

    document.getElementById('result').innerHTML = `
        <div class="result-card">
            <div class="result-header">
                <div class="verdict-icon ${cls}">${icon}</div>
                <div>
                    <div class="verdict-label ${cls}">${label}</div>
                    <div class="verdict-sub">${sub}</div>
                </div>
            </div>

            <div class="score-section">
                <div class="score-row">
                    <span class="score-row-label">Scam probability</span>
                    <span class="score-num" style="color:var(--${cls === 'scam' ? 'red' : cls === 'warn' ? 'amber' : 'green'})">${scoreInt}%</span>
                </div>
                <div class="score-track">
                    <div class="score-fill ${cls}" id="score-bar" style="width:0%"></div>
                </div>
            </div>

            <div class="signals-section">
                <div class="section-heading">Detected signals</div>
                ${signalsHTML}
            </div>

            <div class="summary-section">
                <div class="section-heading">Analysis summary</div>
                <div class="summary-text">${summary}</div>
            </div>
        </div>

        <div class="action-row">
            <button class="action-btn" onclick="copyResult()">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></svg>
                Copy result
            </button>
            <button class="action-btn" onclick="reset()">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="1 4 1 10 7 10" /><path d="M3.51 15a9 9 0 1 0 .49-3.51" /></svg>
                Check another
            </button>
        </div>`;

    document.getElementById('result').classList.add('show');

    setTimeout(() => {
        const bar = document.getElementById('score-bar');
        if (bar) bar.style.width = scoreInt + '%';
    }, 100);

    document.getElementById('result').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function copyResult() {
    const text = document.getElementById('result').innerText;
    navigator.clipboard.writeText(text).then(() => alert('Result copied to clipboard!'));
}

function reset() {
    document.getElementById('offer-text').value = '';
    document.getElementById('result').classList.remove('show');
    document.getElementById('result').innerHTML = '';
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

window.analyze = analyze;
window.switchTab = switchTab;
window.loadExample = loadExample;
window.copyResult = copyResult;
window.reset = reset;
