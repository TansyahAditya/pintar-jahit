/* ==========================================
   PintarJahit - Main Application Script
   ========================================== */

// ==========================================
// Configuration & State
// ==========================================

const CONFIG = {
    providers: {
        demo: { name: 'Mode Demo', endpoint: null },
        gemini: {
            name: 'Google Gemini',
            endpoint: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent'
        },
        openai: {
            name: 'OpenAI GPT-4',
            endpoint: 'https://api.openai.com/v1/chat/completions'
        }
    },
    systemPrompt: `Kamu adalah PintarJahit, asisten AI khusus untuk industri konfeksi dan garmen Indonesia. 

Keahlianmu meliputi:
1. Menghitung kebutuhan bahan kain (consumption) berdasarkan jenis pakaian, ukuran, dan jumlah pesanan
2. Membuat Lembar Perintah Kerja (LPK) digital dengan detail instruksi jahit
3. Memberikan panduan teknis menjahit untuk berbagai model pakaian
4. Menjelaskan karakteristik berbagai jenis kain dan rekomendasi penggunaannya
5. Estimasi waktu produksi dan pembagian ukuran (size ratio)

Panduan format respons:
- Gunakan Bahasa Indonesia yang baik dan mudah dipahami
- Jika menghitung consumption kain, tampilkan dalam format tabel yang rapi
- Berikan breakdown detail untuk LPK (Bahan utama, aksesoris, langkah kerja)
- Sertakan tips praktis jika relevan
- Gunakan bullet points untuk list yang panjang`
};

const state = {
    apiKey: localStorage.getItem('pintarjahit_apikey') || '',
    provider: localStorage.getItem('pintarjahit_provider') || 'demo',
    currentPage: 'chat',
    isTyping: false,
    messages: [],
    tasks: [],
    orders: [],
    fabrics: []
};

// ==========================================
// Sample Data
// ==========================================

const sampleTasks = [
    { id: 1, title: 'Kemeja Slim Fit Katun', client: 'PT Busana Jaya', quantity: 60, deadline: '2026-02-10', status: 'progress', progress: 65, fabric: 'Katun Twill', sizes: { S: 10, M: 20, L: 20, XL: 10 } },
    { id: 2, title: 'Seragam Kerja Drill', client: 'CV Mandiri Teknik', quantity: 150, deadline: '2026-02-15', status: 'pending', progress: 20, fabric: 'Drill American', sizes: { M: 40, L: 60, XL: 40, XXL: 10 } },
    { id: 3, title: 'Jaket Bomber Parasut', client: 'Toko Online Fashion', quantity: 30, deadline: '2026-02-05', status: 'blocked', progress: 40, fabric: 'Parasut Despo', sizes: { M: 10, L: 15, XL: 5 } },
    { id: 4, title: 'Dress Casual Rayon', client: 'Butik Cantik', quantity: 25, deadline: '2026-02-20', status: 'pending', progress: 0, fabric: 'Rayon Viscose', sizes: { S: 8, M: 10, L: 7 } },
    { id: 5, title: 'Polo Shirt Corporate', client: 'Bank Nasional', quantity: 200, deadline: '2026-01-28', status: 'done', progress: 100, fabric: 'Lacoste CVC', sizes: { S: 30, M: 60, L: 70, XL: 30, XXL: 10 } }
];

const sampleOrders = [
    { id: 'ORD-2026-001', client: 'PT Busana Jaya', product: 'Kemeja Slim Fit', qty: 60, deadline: '2026-02-10', status: 'progress' },
    { id: 'ORD-2026-002', client: 'CV Mandiri Teknik', product: 'Seragam Kerja', qty: 150, deadline: '2026-02-15', status: 'pending' },
    { id: 'ORD-2026-003', client: 'Toko Online Fashion', product: 'Jaket Bomber', qty: 30, deadline: '2026-02-05', status: 'pending' },
    { id: 'ORD-2026-004', client: 'Butik Cantik', product: 'Dress Casual', qty: 25, deadline: '2026-02-20', status: 'pending' },
    { id: 'ORD-2026-005', client: 'Bank Nasional', product: 'Polo Shirt', qty: 200, deadline: '2026-01-28', status: 'done' }
];

const sampleFabrics = [
    { id: 1, name: 'Katun Combed 30s', category: 'katun', description: 'Kain katun premium dengan serat halus, adem, dan nyaman.', weight: '140-160 gsm', width: '160 cm', price: 'Rp 45.000/m', tags: ['Premium', 'Adem'], image: 'images/katun_combed.png' },
    { id: 2, name: 'Drill American', category: 'polyester', description: 'Bahan tebal dan kuat dengan tekstur diagonal. Ideal untuk seragam kerja.', weight: '280-320 gsm', width: '150 cm', price: 'Rp 55.000/m', tags: ['Heavy Duty', 'Formal'], image: 'images/drill_american.png' },
    { id: 3, name: 'Sutra ATBM', category: 'sutra', description: 'Sutra tradisional buatan tangan dengan kilau alami.', weight: '60-80 gsm', width: '115 cm', price: 'Rp 350.000/m', tags: ['Luxury', 'Handmade'], image: 'images/sutra_atbm.png' },
    { id: 4, name: 'Linen Belgium', category: 'linen', description: 'Linen impor berkualitas tinggi dengan tekstur natural.', weight: '180-200 gsm', width: '140 cm', price: 'Rp 180.000/m', tags: ['Import', 'Natural'], image: 'images/linen_belgium.png' },
    { id: 5, name: 'Denim Stretch', category: 'denim', description: 'Denim dengan campuran spandex untuk fleksibilitas.', weight: '320-360 gsm', width: '150 cm', price: 'Rp 75.000/m', tags: ['Stretch', 'Trendy'], image: null },
    { id: 6, name: 'Polyester Mikro', category: 'polyester', description: 'Kain sintetis ringan dengan kemampuan quick-dry.', weight: '120-140 gsm', width: '160 cm', price: 'Rp 38.000/m', tags: ['Quick Dry', 'Sports'], image: 'images/polyester_mikro.png' },
    { id: 7, name: 'Katun Oxford', category: 'katun', description: 'Katun dengan textur basket weave yang khas.', weight: '160-180 gsm', width: '150 cm', price: 'Rp 52.000/m', tags: ['Classic', 'Formal'], image: null },
    { id: 8, name: 'Satin Bridal', category: 'sutra', description: 'Satin dengan kilau mewah dan jatuh yang cantik.', weight: '100-120 gsm', width: '150 cm', price: 'Rp 85.000/m', tags: ['Bridal', 'Elegant'], image: null }
];

state.tasks = sampleTasks;
state.orders = sampleOrders;
state.fabrics = sampleFabrics;

// ==========================================
// DOM Elements
// ==========================================

const elements = {
    sidebar: document.getElementById('sidebar'),
    sidebarToggle: document.getElementById('sidebarToggle'),
    menuBtn: document.getElementById('menuBtn'),
    navItems: document.querySelectorAll('.nav-item'),
    settingsBtn: document.getElementById('settingsBtn'),
    settingsModal: document.getElementById('settingsModal'),
    closeSettings: document.getElementById('closeSettings'),
    cancelSettings: document.getElementById('cancelSettings'),
    saveSettings: document.getElementById('saveSettings'),
    apiKeyInput: document.getElementById('apiKey'),
    apiProvider: document.getElementById('apiProvider'),
    apiKeyGroup: document.getElementById('apiKeyGroup'),
    apiStatus: document.getElementById('apiStatus'),
    chatMessages: document.getElementById('chatMessages'),
    chatInput: document.getElementById('chatInput'),
    sendBtn: document.getElementById('sendBtn'),
    voiceBtn: document.getElementById('voiceBtn'),
    quickBtns: document.querySelectorAll('.quick-btn'),
    pages: document.querySelectorAll('.page'),
    tasksGrid: document.getElementById('tasksGrid'),
    addTaskBtn: document.getElementById('addTaskBtn'),
    taskModal: document.getElementById('taskModal'),
    closeTask: document.getElementById('closeTask'),
    taskModalBody: document.getElementById('taskModalBody'),
    pendingCount: document.getElementById('pendingCount'),
    progressCount: document.getElementById('progressCount'),
    doneCount: document.getElementById('doneCount'),
    fabricGrid: document.getElementById('fabricGrid'),
    fabricSearch: document.getElementById('fabricSearch'),
    filterBtns: document.querySelectorAll('.filter-btn'),
    ordersTableBody: document.getElementById('ordersTableBody'),
    addOrderBtn: document.getElementById('addOrderBtn')
};

// ==========================================
// Utility Functions
// ==========================================

function formatDate(dateStr) {
    const date = new Date(dateStr);
    return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}

function formatMessage(text) {
    return text
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>')
        .replace(/`(.*?)`/g, '<code>$1</code>')
        .replace(/\n/g, '<br>')
        .replace(/^- (.*)/gm, '<li>$1</li>')
        .replace(/(<li>.*<\/li>)/gs, '<ul>$1</ul>')
        .replace(/<\/ul>\s*<ul>/g, '');
}

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed; bottom: 20px; right: 20px; padding: 16px 24px;
        background: ${type === 'error' ? 'var(--danger)' : type === 'success' ? 'var(--success)' : 'var(--info)'};
        color: white; border-radius: var(--radius-lg); font-weight: 500; z-index: 1000;
        animation: slideInRight 0.3s ease;
    `;
    document.body.appendChild(notification);
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease forwards';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// ==========================================
// Navigation Functions
// ==========================================

function initNavigation() {
    elements.navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            switchPage(item.dataset.page);
        });
    });
    elements.menuBtn?.addEventListener('click', () => elements.sidebar.classList.toggle('open'));
    elements.sidebarToggle?.addEventListener('click', () => elements.sidebar.classList.toggle('collapsed'));
    elements.pages.forEach(page => {
        page.addEventListener('click', () => {
            if (window.innerWidth <= 1024) elements.sidebar.classList.remove('open');
        });
    });
}

function switchPage(pageName) {
    state.currentPage = pageName;
    elements.navItems.forEach(item => item.classList.toggle('active', item.dataset.page === pageName));
    elements.pages.forEach(page => page.classList.toggle('active', page.id === `${pageName}Page`));
    elements.sidebar.classList.remove('open');
}

// ==========================================
// Settings Functions
// ==========================================

function initSettings() {
    elements.apiProvider.value = state.provider;
    elements.apiKeyInput.value = state.apiKey;
    toggleApiKeyVisibility();
    updateApiStatus();

    elements.apiProvider.addEventListener('change', toggleApiKeyVisibility);
    elements.settingsBtn.addEventListener('click', () => elements.settingsModal.classList.add('active'));

    const closeModal = () => elements.settingsModal.classList.remove('active');
    elements.closeSettings.addEventListener('click', closeModal);
    elements.cancelSettings.addEventListener('click', closeModal);
    elements.settingsModal.querySelector('.modal-backdrop').addEventListener('click', closeModal);

    elements.saveSettings.addEventListener('click', () => {
        state.provider = elements.apiProvider.value;
        state.apiKey = elements.apiKeyInput.value.trim();
        localStorage.setItem('pintarjahit_provider', state.provider);
        localStorage.setItem('pintarjahit_apikey', state.apiKey);
        updateApiStatus();
        closeModal();
        showNotification('Pengaturan berhasil disimpan!', 'success');
    });
}

function toggleApiKeyVisibility() {
    const provider = elements.apiProvider.value;
    elements.apiKeyGroup.style.display = provider === 'demo' ? 'none' : 'block';
    const hint = document.getElementById('apiKeyHint');
    if (provider === 'gemini') hint.innerHTML = 'Dapatkan API Key gratis di <a href="https://aistudio.google.com/app/apikey" target="_blank" style="color:var(--primary-300)">Google AI Studio</a>';
    else if (provider === 'openai') hint.innerHTML = 'Dapatkan API Key di <a href="https://platform.openai.com/api-keys" target="_blank" style="color:var(--primary-300)">OpenAI Platform</a>';
}

function updateApiStatus() {
    const statusEl = elements.apiStatus;
    const dotEl = statusEl.querySelector('.status-dot');
    const textEl = statusEl.querySelector('span');
    if (state.provider === 'demo') {
        dotEl.className = 'status-dot online';
        textEl.textContent = 'Mode Demo';
    } else if (state.apiKey) {
        dotEl.className = 'status-dot online';
        textEl.textContent = CONFIG.providers[state.provider].name;
    } else {
        dotEl.className = 'status-dot offline';
        textEl.textContent = 'API Key Kosong';
    }
}

// ==========================================
// Chat Functions
// ==========================================

function initChat() {
    elements.sendBtn.addEventListener('click', sendMessage);
    elements.chatInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
    });
    elements.chatInput.addEventListener('input', () => {
        elements.chatInput.style.height = 'auto';
        elements.chatInput.style.height = Math.min(elements.chatInput.scrollHeight, 120) + 'px';
    });
    elements.quickBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            elements.chatInput.value = btn.dataset.prompt + ' ';
            elements.chatInput.focus();
        });
    });
    elements.voiceBtn.addEventListener('click', toggleVoiceInput);
}

async function sendMessage() {
    const message = elements.chatInput.value.trim();
    if (!message || state.isTyping) return;

    const welcomeMsg = elements.chatMessages.querySelector('.welcome-message');
    if (welcomeMsg) welcomeMsg.remove();

    addMessage(message, 'user');
    elements.chatInput.value = '';
    elements.chatInput.style.height = 'auto';
    state.messages.push({ role: 'user', content: message });
    showTypingIndicator();

    try {
        let response;
        if (state.provider === 'demo' || !state.apiKey) {
            response = await simulateAIResponse(message);
        } else if (state.provider === 'gemini') {
            response = await callGeminiAPI(message);
        } else if (state.provider === 'openai') {
            response = await callOpenAIAPI(message);
        }
        hideTypingIndicator();
        addMessage(response, 'assistant');
        state.messages.push({ role: 'assistant', content: response });
    } catch (error) {
        hideTypingIndicator();
        console.error('API Error:', error);
        showNotification('Gagal menghubungi API. Menggunakan mode demo.', 'error');
        const fallback = await simulateAIResponse(message);
        addMessage(fallback, 'assistant');
    }
}

async function simulateAIResponse(message) {
    await new Promise(resolve => setTimeout(resolve, 1200));
    const lowerMsg = message.toLowerCase();
    if (lowerMsg.includes('hitung') || lowerMsg.includes('kain') || lowerMsg.includes('meter')) {
        return `**Estimasi Kebutuhan Kain (Mode Demo)**\n\n| Ukuran | Konsumsi/pcs | Jumlah | Total |\n|--------|--------------|--------|-------|\n| S | 1.4 m | 10 | 14 m |\n| M | 1.5 m | 20 | 30 m |\n| L | 1.6 m | 20 | 32 m |\n| XL | 1.75 m | 10 | 17.5 m |\n| **Total** | | **60 pcs** | **93.5 m** |\n\n*Rekomendasi: Siapkan 95-100 meter untuk cadangan.*`;
    } else if (lowerMsg.includes('lpk') || lowerMsg.includes('kerja') || lowerMsg.includes('buatkan')) {
        return `**LEMBAR PERINTAH KERJA (LPK)**\nNo: LPK-2026-001\n\n**Detail Pesanan:**\n- Item: Kemeja Slim Fit\n- Bahan: Katun Twill Navy\n- Jumlah: 60 Pcs\n\n**Instruksi Jahit:**\n1. Pastikan grain line lurus saat cutting\n2. Interlining dipress suhu 150°C\n3. Jarak setikan: 12 SPI\n\n*Ini adalah contoh LPK dari mode demo.*`;
    } else if (lowerMsg.includes('panduan') || lowerMsg.includes('cara') || lowerMsg.includes('jahit')) {
        return `**Panduan Teknis Menjahit**\n\n1. **Persiapan:** Gunakan jarum no. 11-13\n2. **Proses:** Mulai dari bagian sulit (kerah/manset)\n3. **Tips:**\n   - Backtack di awal dan akhir\n   - Setrika kampuh segera setelah dijahit\n   - Cek tension benang sebelum produksi\n\n*Catatan: Ini respons demo. Gunakan API Key untuk jawaban spesifik.*`;
    }
    return `Halo! Saya PintarJahit dalam **Mode Demo**.\n\nCoba ketik:\n- "Hitung kebutuhan kain"\n- "Buat LPK seragam"\n- "Panduan menjahit kerah"\n\nUntuk AI asli, buka **Pengaturan** dan pilih Google Gemini (gratis) atau OpenAI.`;
}

async function callGeminiAPI(message) {
    const url = `${CONFIG.providers.gemini.endpoint}?key=${state.apiKey}`;
    const payload = {
        contents: [{ role: 'user', parts: [{ text: CONFIG.systemPrompt + '\n\nPertanyaan: ' + message }] }],
        generationConfig: { temperature: 0.7, maxOutputTokens: 2048 }
    };
    const response = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    if (!response.ok) throw new Error(`Gemini Error: ${response.status}`);
    const data = await response.json();
    return data.candidates[0].content.parts[0].text;
}

async function callOpenAIAPI(message) {
    const payload = {
        model: 'gpt-4o',
        messages: [{ role: 'system', content: CONFIG.systemPrompt }, ...state.messages.slice(-10), { role: 'user', content: message }],
        max_tokens: 2048, temperature: 0.7
    };
    const response = await fetch(CONFIG.providers.openai.endpoint, {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${state.apiKey}` }, body: JSON.stringify(payload)
    });
    if (!response.ok) throw new Error(`OpenAI Error: ${response.status}`);
    const data = await response.json();
    return data.choices[0].message.content;
}

function addMessage(content, role) {
    const messageEl = document.createElement('div');
    messageEl.className = `message ${role}`;
    const avatarSvg = role === 'assistant'
        ? '<svg viewBox="0 0 24 24" fill="none"><path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="currentColor" stroke-width="2"/><path d="M2 17L12 22L22 17" stroke="currentColor" stroke-width="2"/><path d="M2 12L12 17L22 12" stroke="currentColor" stroke-width="2"/></svg>'
        : '<svg viewBox="0 0 24 24" fill="none"><path d="M20 21V19C20 17.9391 19.5786 16.9217 18.8284 16.1716C18.0783 15.4214 17.0609 15 16 15H8C6.93913 15 5.92172 15.4214 5.17157 16.1716C4.42143 16.9217 4 17.9391 4 19V21" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="7" r="4" stroke="currentColor" stroke-width="2"/></svg>';
    messageEl.innerHTML = `<div class="message-avatar">${avatarSvg}</div><div class="message-content">${formatMessage(content)}</div>`;
    elements.chatMessages.appendChild(messageEl);
    elements.chatMessages.scrollTop = elements.chatMessages.scrollHeight;
}

function showTypingIndicator() {
    state.isTyping = true;
    const indicator = document.createElement('div');
    indicator.className = 'message assistant typing';
    indicator.innerHTML = `<div class="message-avatar"><svg viewBox="0 0 24 24" fill="none"><path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="currentColor" stroke-width="2"/><path d="M2 17L12 22L22 17" stroke="currentColor" stroke-width="2"/><path d="M2 12L12 17L22 12" stroke="currentColor" stroke-width="2"/></svg></div><div class="message-content"><div class="typing-indicator"><span></span><span></span><span></span></div></div>`;
    elements.chatMessages.appendChild(indicator);
    elements.chatMessages.scrollTop = elements.chatMessages.scrollHeight;
}

function hideTypingIndicator() {
    state.isTyping = false;
    const indicator = elements.chatMessages.querySelector('.typing');
    if (indicator) indicator.remove();
}

function toggleVoiceInput() {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
        showNotification('Browser tidak mendukung input suara', 'error'); return;
    }
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.lang = 'id-ID'; recognition.continuous = false; recognition.interimResults = false;
    elements.voiceBtn.classList.add('recording');
    recognition.onresult = (event) => { elements.chatInput.value = event.results[0][0].transcript; elements.voiceBtn.classList.remove('recording'); };
    recognition.onerror = () => { elements.voiceBtn.classList.remove('recording'); showNotification('Gagal menangkap suara', 'error'); };
    recognition.onend = () => elements.voiceBtn.classList.remove('recording');
    recognition.start();
}

// ==========================================
// Tasks Functions
// ==========================================

function initTasks() {
    renderTasks(); updateTaskStats();
    elements.tasksGrid.addEventListener('click', (e) => { const card = e.target.closest('.task-card'); if (card) showTaskDetail(parseInt(card.dataset.id)); });
    elements.closeTask.addEventListener('click', () => elements.taskModal.classList.remove('active'));
    elements.taskModal.querySelector('.modal-backdrop').addEventListener('click', () => elements.taskModal.classList.remove('active'));
    elements.addTaskBtn.addEventListener('click', () => showNotification('Fitur tambah tugas akan segera hadir!', 'info'));
}

function renderTasks() {
    elements.tasksGrid.innerHTML = state.tasks.map(task => `
        <div class="task-card ${task.status}" data-id="${task.id}">
            <div class="task-header"><div><h3 class="task-title">${task.title}</h3><p class="task-client">${task.client}</p></div>
            <span class="task-status ${task.status}">${getStatusLabel(task.status)}</span></div>
            <div class="task-details"><div class="task-detail"><svg viewBox="0 0 24 24" fill="none"><rect x="3" y="4" width="18" height="18" rx="2" stroke="currentColor" stroke-width="2"/><path d="M16 2V6M8 2V6M3 10H21" stroke="currentColor" stroke-width="2"/></svg><span>${formatDate(task.deadline)}</span></div>
            <div class="task-detail"><svg viewBox="0 0 24 24" fill="none"><path d="M17 21V19C17 16.79 15.21 15 13 15H5C2.79 15 1 16.79 1 19V21" stroke="currentColor" stroke-width="2"/><circle cx="9" cy="7" r="4" stroke="currentColor" stroke-width="2"/></svg><span>${task.quantity} pcs</span></div></div>
            <div class="task-progress"><div class="progress-bar"><div class="progress-fill" style="width: ${task.progress}%"></div></div><div class="progress-label"><span>${task.fabric}</span><span>${task.progress}%</span></div></div>
        </div>
    `).join('');
}

function updateTaskStats() {
    elements.pendingCount.textContent = state.tasks.filter(t => t.status === 'pending').length;
    elements.progressCount.textContent = state.tasks.filter(t => t.status === 'progress' || t.status === 'blocked').length;
    elements.doneCount.textContent = state.tasks.filter(t => t.status === 'done').length;
}

function getStatusLabel(status) { return { pending: 'Menunggu', progress: 'Proses', done: 'Selesai', blocked: 'Terkendala' }[status] || status; }

function showTaskDetail(taskId) {
    const task = state.tasks.find(t => t.id === taskId); if (!task) return;
    const sizesHtml = Object.entries(task.sizes).map(([s, q]) => `<span class="size-badge">${s}: ${q}</span>`).join('');
    elements.taskModalBody.innerHTML = `<div style="margin-bottom:20px"><h3 style="color:var(--neutral-100);margin-bottom:8px">${task.title}</h3><span class="task-status ${task.status}">${getStatusLabel(task.status)}</span></div>
    <div style="background:rgba(255,255,255,0.03);padding:16px;border-radius:12px;margin-bottom:16px">
    <div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid rgba(255,255,255,0.05)"><span style="color:var(--neutral-400)">Klien</span><span style="color:var(--neutral-200)">${task.client}</span></div>
    <div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid rgba(255,255,255,0.05)"><span style="color:var(--neutral-400)">Jumlah</span><span style="color:var(--neutral-200)">${task.quantity} pcs</span></div>
    <div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid rgba(255,255,255,0.05)"><span style="color:var(--neutral-400)">Bahan</span><span style="color:var(--neutral-200)">${task.fabric}</span></div>
    <div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid rgba(255,255,255,0.05)"><span style="color:var(--neutral-400)">Deadline</span><span style="color:var(--neutral-200)">${formatDate(task.deadline)}</span></div>
    <div style="display:flex;justify-content:space-between;padding:8px 0"><span style="color:var(--neutral-400)">Ukuran</span><div style="display:flex;gap:8px;flex-wrap:wrap">${sizesHtml}</div></div></div>
    <div style="margin-bottom:16px"><div style="display:flex;justify-content:space-between;margin-bottom:8px;font-size:14px;color:var(--neutral-300)"><span>Progress</span><span>${task.progress}%</span></div><div class="progress-bar" style="height:10px"><div class="progress-fill" style="width:${task.progress}%"></div></div></div>`;
    elements.taskModal.classList.add('active');
}

// ==========================================
// Fabric Library Functions
// ==========================================

function initFabric() {
    renderFabrics();
    elements.filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            elements.filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            filterFabrics(btn.dataset.filter);
        });
    });
    elements.fabricSearch.addEventListener('input', (e) => filterFabrics(null, e.target.value.toLowerCase()));
}

function renderFabrics(fabrics = state.fabrics) {
    elements.fabricGrid.innerHTML = fabrics.map(fabric => `
        <div class="fabric-card" data-id="${fabric.id}" data-category="${fabric.category}">
            <div class="fabric-image">
                ${fabric.image ? `<img src="${fabric.image}" alt="${fabric.name}" onerror="this.style.display='none';this.nextElementSibling.style.display='flex'"><div class="placeholder" style="display:none">🧵</div>` : '<div class="placeholder">🧵</div>'}
                <div class="fabric-tags">${fabric.tags.map(tag => `<span class="fabric-tag">${tag}</span>`).join('')}</div>
            </div>
            <div class="fabric-info">
                <h3 class="fabric-name">${fabric.name}</h3>
                <p class="fabric-desc">${fabric.description}</p>
                <div class="fabric-meta"><span>📏 ${fabric.width}</span><span>⚖️ ${fabric.weight}</span><span>💰 ${fabric.price}</span></div>
            </div>
        </div>
    `).join('');
    document.querySelectorAll('.fabric-card').forEach(card => {
        card.addEventListener('click', () => {
            const fabric = state.fabrics.find(f => f.id === parseInt(card.dataset.id));
            if (fabric) { switchPage('chat'); elements.chatInput.value = `Jelaskan karakteristik kain ${fabric.name} dan cocok untuk pakaian apa?`; elements.chatInput.focus(); }
        });
    });
}

function filterFabrics(category, query = '') {
    let filtered = state.fabrics;
    if (category && category !== 'all') filtered = filtered.filter(f => f.category === category);
    if (query) filtered = filtered.filter(f => f.name.toLowerCase().includes(query) || f.description.toLowerCase().includes(query));
    renderFabrics(filtered);
}

// ==========================================
// Orders Functions
// ==========================================

function initOrders() {
    renderOrders();
    elements.addOrderBtn.addEventListener('click', () => showNotification('Fitur tambah pesanan akan segera hadir!', 'info'));
}

function renderOrders() {
    elements.ordersTableBody.innerHTML = state.orders.map(order => `
        <tr>
            <td><span class="order-id">${order.id}</span></td><td>${order.client}</td><td>${order.product}</td><td>${order.qty}</td><td>${formatDate(order.deadline)}</td>
            <td><span class="order-status ${order.status}">${getStatusLabel(order.status)}</span></td>
            <td><div class="order-actions"><button class="action-btn" title="Lihat"><svg viewBox="0 0 24 24" fill="none"><path d="M1 12S5 4 12 4S23 12 23 12S19 20 12 20S1 12 1 12Z" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="2"/></svg></button></div></td>
        </tr>
    `).join('');
}

// ==========================================
// Initialize Application
// ==========================================

document.addEventListener('DOMContentLoaded', () => {
    initNavigation(); initSettings(); initChat(); initTasks(); initFabric(); initOrders();
    console.log('🧵 PintarJahit initialized!');
});

// Animation keyframes
const style = document.createElement('style');
style.textContent = `@keyframes slideInRight { from { transform: translateX(100%); opacity: 0; } to { transform: translateX(0); opacity: 1; } } @keyframes slideOutRight { from { transform: translateX(0); opacity: 1; } to { transform: translateX(100%); opacity: 0; } } .size-badge { background: rgba(217,70,239,0.15); color: var(--primary-300); padding: 4px 8px; border-radius: 4px; font-size: 12px; }`;
document.head.appendChild(style);
