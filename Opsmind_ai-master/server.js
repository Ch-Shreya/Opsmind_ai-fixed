// DOM Elements
const selectFileBtn = document.getElementById('selectFileBtn');
const fileInput = document.getElementById('fileInput');
const uploadStatus = document.getElementById('uploadStatus');
const statusText = document.getElementById('statusText');
const progressFill = document.getElementById('progressFill');
const chatInput = document.getElementById('chatInput');
const sendBtn = document.getElementById('sendBtn');
const chatMessages = document.getElementById('chatMessages');
const docsBtn = document.getElementById('docsBtn');
const docsModal = document.getElementById('docsModal');
const closeModalBtn = document.getElementById('closeModalBtn');
const documentsList = document.getElementById('documentsList');

// --- Upload Logic ---
selectFileBtn.addEventListener('click', () => fileInput.click());

fileInput.addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('pdf', file);

    // Show upload UI
    uploadStatus.style.display = 'block';
    statusText.innerText = 'Uploading and processing PDF...';
    progressFill.style.width = '30%';

    try {
        const response = await fetch('/api/upload', {
            method: 'POST',
            body: formData
        });
        const result = await response.json();

        if (result.success) {
            statusText.innerText = `✅ Success: ${result.filename} is ready!`;
            progressFill.style.width = '100%';
            sendBtn.disabled = false; // Enable chat
        } else {
            statusText.innerText = `❌ Error: ${result.error}`;
        }
    } catch (error) {
        statusText.innerText = '❌ Failed to connect to server.';
    }
});

// --- Chat Logic ---
async function handleChat() {
    const question = chatInput.value.trim();
    if (!question) return;

    // Add User Message to UI
    appendMessage('user', question);
    chatInput.value = '';
    sendBtn.disabled = true;

    try {
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ question })
        });
        const result = await response.json();

        if (result.success) {
            appendMessage('ai', result.answer);
        } else {
            appendMessage('ai', 'Sorry, I had trouble processing that.');
        }
    } catch (error) {
        appendMessage('ai', 'Error: Could not reach the server.');
    } finally {
        sendBtn.disabled = false;
    }
}

function appendMessage(role, text) {
    const msgDiv = document.createElement('div');
    msgDiv.className = `message ${role}-message`; // Uses your existing CSS classes
    msgDiv.innerHTML = `<p>${text}</p>`;
    chatMessages.appendChild(msgDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

sendBtn.addEventListener('click', handleChat);
chatInput.addEventListener('keypress', (e) => { if(e.key === 'Enter') handleChat(); });

// --- Documents Modal Logic ---
docsBtn.addEventListener('click', async () => {
    docsModal.style.display = 'flex';
    documentsList.innerHTML = '<div class="spinner"></div><p>Fetching documents...</p>';

    try {
        const response = await fetch('/api/documents');
        const result = await response.json();

        if (result.success && result.documents.length > 0) {
            documentsList.innerHTML = result.documents.map(doc => `
                <div class="document-item" style="border-bottom: 1px solid #333; padding: 10px 0;">
                    <h4>📄 ${doc.filename}</h4>
                    <p style="font-size: 0.8rem; color: #888;">Uploaded: ${new Date(doc.uploadedAt).toLocaleDateString()}</p>
                </div>
            `).join('');
        } else {
            documentsList.innerHTML = '<p>No documents found in database.</p>';
        }
    } catch (error) {
        documentsList.innerHTML = '<p>Error loading documents.</p>';
    }
});

closeModalBtn.addEventListener('click', () => docsModal.style.display = 'none');
window.onclick = (event) => { if (event.target == docsModal) docsModal.style.display = 'none'; };

// Enable Send button only when typing
chatInput.addEventListener('input', () => {
    sendBtn.disabled = chatInput.value.trim() === '';
});