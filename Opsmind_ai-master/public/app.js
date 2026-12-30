// app.js - OpsMind AI Frontend

const API_BASE = '/api';

// DOM Elements
const uploadZone = document.getElementById('uploadZone');
const fileInput = document.getElementById('fileInput');
const selectFileBtn = document.getElementById('selectFileBtn');
const uploadStatus = document.getElementById('uploadStatus');
const statusText = document.getElementById('statusText');
const progressFill = document.getElementById('progressFill');
const processingLogs = document.getElementById('processingLogs');

const chatMessages = document.getElementById('chatMessages');
const chatInput = document.getElementById('chatInput');
const sendChatBtn = document.getElementById('sendChatBtn');

const docsBtn = document.getElementById('docsBtn');
const docsModal = document.getElementById('docsModal');
const closeModalBtn = document.getElementById('closeModalBtn');
const documentsList = document.getElementById('documentsList');

// State
let hasDocuments = false;

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    setupEventListeners();
    checkDocuments();
});

// Event Listeners
function setupEventListeners() {
    selectFileBtn.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', handleFileSelect);
    
    uploadZone.addEventListener('dragover', handleDragOver);
    uploadZone.addEventListener('dragleave', handleDragLeave);
    uploadZone.addEventListener('drop', handleDrop);
    
    sendChatBtn.addEventListener('click', sendMessage);
    chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') sendMessage();
    });

    docsBtn.addEventListener('click', openDocsModal);
    closeModalBtn.addEventListener('click', closeDocsModal);
    docsModal.addEventListener('click', (e) => {
        if (e.target === docsModal) closeDocsModal();
    });
}

// Upload Handlers
function handleFileSelect(e) {
    const file = e.target.files[0];
    if (file) uploadFile(file);
}

function handleDragOver(e) {
    e.preventDefault();
    uploadZone.classList.add('drag-over');
}

function handleDragLeave(e) {
    e.preventDefault();
    uploadZone.classList.remove('drag-over');
}

function handleDrop(e) {
    e.preventDefault();
    uploadZone.classList.remove('drag-over');
    const file = e.dataTransfer.files[0];
    if (file && file.type === 'application/pdf') {
        uploadFile(file);
    } else {
        showNotification('Please upload a PDF file', 'error');
    }
}

async function uploadFile(file) {
    const formData = new FormData();
    formData.append('pdf', file);
    
    uploadZone.style.display = 'none';
    uploadStatus.style.display = 'flex'; 
    statusText.textContent = 'Uploading...';
    progressFill.style.width = '30%';

    processingLogs.innerHTML = `<div style="color: #818cf8; margin-bottom: 8px;">[SYSTEM] Received file: ${file.name}</div>`;
    
    try {
        statusText.textContent = 'Processing...';
        progressFill.style.width = '60%';
        
        const response = await fetch(`${API_BASE}/upload`, {
            method: 'POST',
            body: formData
        });
        
        if (!response.ok) throw new Error('Upload failed');
        const data = await response.json();
        
        const logLines = [
            `📄 Processing PDF: ${data.filename || file.name}`,
            `✅ Extracted ${data.stats?.chars || '0'} characters from ${data.stats?.pages || '0'} pages`,
            `✅ Created ${data.stats?.chunks || '0'} text chunks`,
            `🔄 Generating embeddings for ${data.stats?.chunks || '0'} chunks...`,
            `✅ Generated ${data.stats?.chunks || '0'} embeddings`,
            `✅ Document saved with ID: ${data.documentId}`,
            `✨ System ready for queries.`
        ];

        let i = 0;
        const interval = setInterval(() => {
            if (i < logLines.length) {
                const line = document.createElement('div');
                line.style.marginBottom = '4px';
                line.style.color = '#a5b4fc';
                line.textContent = `> ${logLines[i]}`;
                processingLogs.appendChild(line);
                processingLogs.scrollTop = processingLogs.scrollHeight;
                i++;
            } else {
                clearInterval(interval);
                statusText.textContent = 'Complete! ✅';
                progressFill.style.width = '100%';
                showNotification(`Processed "${data.filename || file.name}" successfully`, 'success');
                
                setTimeout(() => {
                    uploadStatus.style.display = 'none';
                    uploadZone.style.display = 'flex'; 
                    fileInput.value = '';
                }, 5000);
            }
        }, 300);

        hasDocuments = true;
    } catch (error) {
        console.error('Upload error:', error);
        processingLogs.innerHTML += `<div style="color: #f87171; margin-top: 10px;">❌ Error: ${error.message}</div>`;
        statusText.textContent = 'Error ❌';
        showNotification('Failed to process document', 'error');
        setTimeout(() => {
            uploadStatus.style.display = 'none';
            uploadZone.style.display = 'flex';
        }, 4000);
    }
}

// Updated Chat Handler for Week 3: SSE Streaming & Reference Cards
async function sendMessage() {
    const question = chatInput.value.trim();
    if (!question) return;

    appendMessage('user', question);
    chatInput.value = '';
    
    // Logging to terminal UI
    const logEntry = document.createElement('div');
    logEntry.style.color = '#fbbf24';
    logEntry.style.marginTop = '8px';
    logEntry.textContent = `🔍 SEARCHING: "${question.substring(0, 30)}..."`;
    processingLogs.appendChild(logEntry);
    processingLogs.scrollTop = processingLogs.scrollHeight;

    const aiBubble = createMessageBubble('ai', '');
    chatMessages.appendChild(aiBubble);
    const textContainer = aiBubble.querySelector('.text-content');

    try {
        const response = await fetch(`${API_BASE}/chat`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ question })
        });

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let fullText = "";

        while (true) {
            const { value, done } = await reader.read();
            if (done) break;
            
            const chunk = decoder.decode(value);
            const lines = chunk.split('\n');
            
            for (const line of lines) {
                if (line.startsWith('data: ')) {
                    try {
                        const data = JSON.parse(line.substring(6));
                        
                        if (data.type === 'text') {
                            fullText += data.content;
                            textContainer.textContent = fullText;
                            chatMessages.scrollTop = chatMessages.scrollHeight;
                        } else if (data.type === 'sources') {
                            // Week 3 Feature: Add Reference Cards (Citations)
                            addSourcesToBubble(aiBubble, data.content);
                        } else if (data.type === 'error') {
                            textContainer.textContent = data.content;
                        }
                    } catch (e) {
                        console.error("Error parsing stream:", e);
                    }
                }
            }
        }
        
        const successLog = document.createElement('div');
        successLog.style.color = '#34d399';
        successLog.textContent = `✅ RESPONSE GENERATED`;
        processingLogs.appendChild(successLog);

    } catch (error) {
        console.error('Chat error:', error);
        textContainer.textContent = 'I encountered an error connecting to the AI. Please check your connection.';
    }
}

function createMessageBubble(role, text) {
    const bubble = document.createElement('div');
    bubble.className = role === 'user' ? 'user-bubble' : 'ai-bubble';
    bubble.style.padding = '1rem';
    bubble.style.borderRadius = '12px';
    bubble.style.maxWidth = '85%';
    bubble.style.alignSelf = role === 'user' ? 'flex-end' : 'flex-start';
    bubble.style.color = 'white';
    bubble.style.marginBottom = '1rem';
    bubble.style.display = 'flex';
    bubble.style.flexDirection = 'column';
    
    if (role === 'user') {
        bubble.style.background = '#6366f1';
        bubble.style.borderBottomRightRadius = '2px';
    } else {
        bubble.style.background = 'rgba(99, 102, 241, 0.1)';
        bubble.style.borderLeft = '4px solid #6366f1';
        bubble.style.borderBottomLeftRadius = '2px';
    }

    bubble.innerHTML = `<div class="text-content" style="font-size: 0.95rem; line-height: 1.5; white-space: pre-wrap;">${text}</div>`;
    return bubble;
}

// Week 3 UI Feature: Reference Cards (Citations)
function addSourcesToBubble(bubble, sources) {
    if (!sources || sources.length === 0) return;
    
    const container = document.createElement('div');
    container.style.marginTop = '12px';
    container.style.paddingTop = '10px';
    container.style.borderTop = '1px solid rgba(255,255,255,0.1)';
    
    const label = document.createElement('div');
    label.style.fontSize = '0.7rem';
    label.style.fontWeight = 'bold';
    label.style.color = '#818cf8';
    label.style.marginBottom = '8px';
    label.textContent = 'REFERENCE CARDS (CITATIONS):';
    container.appendChild(label);

    const cardsWrapper = document.createElement('div');
    cardsWrapper.style.display = 'flex';
    cardsWrapper.style.gap = '8px';
    cardsWrapper.style.overflowX = 'auto';
    cardsWrapper.style.paddingBottom = '5px';

    sources.forEach(s => {
        const card = document.createElement('div');
        card.style.cssText = `
            background: rgba(255,255,255,0.05);
            border: 1px solid rgba(255,255,255,0.1);
            padding: 8px;
            border-radius: 6px;
            min-width: 150px;
            max-width: 150px;
        `;
        card.innerHTML = `
            <div style="font-size: 0.65rem; color: #6366f1; font-weight: bold;">SOURCE ${s.id}</div>
            <div style="font-size: 0.6rem; color: #a5b4fc; margin-top: 4px; overflow: hidden; text-overflow: ellipsis; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical;">"${s.snippet}"</div>
            <div style="font-size: 0.6rem; color: #34d399; margin-top: 4px;">Match: ${s.similarity}</div>
        `;
        cardsWrapper.appendChild(card);
    });

    container.appendChild(cardsWrapper);
    bubble.appendChild(container);
}

function appendMessage(role, text) {
    const bubble = createMessageBubble(role, text);
    chatMessages.appendChild(bubble);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

async function openDocsModal() {
    docsModal.classList.add('active');
    
    docsModal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h2>My Documents</h2>
                <button id="closeModalBtn" class="btn-secondary" style="padding: 8px 12px; min-width: auto; border: 1px solid rgba(255,255,255,0.2);">✕</button>
            </div>
            <div class="search-wrapper">
                <input type="text" id="docSearch" class="search-input" placeholder="Search by file name...">
            </div>
            <div id="documentsList">
                <div style="text-align:center; padding:3rem; color:var(--text-secondary);">Loading documents...</div>
            </div>
        </div>
    `;

    document.getElementById('closeModalBtn').addEventListener('click', closeDocsModal);

    const searchInput = document.getElementById('docSearch');
    searchInput.addEventListener('input', (e) => {
        const term = e.target.value.toLowerCase();
        const items = document.querySelectorAll('.document-item');
        items.forEach(item => {
            const fileName = item.querySelector('h3').textContent.toLowerCase();
            item.style.display = fileName.includes(term) ? 'flex' : 'none';
        });
    });

    try {
        const response = await fetch(`${API_BASE}/documents`);
        const data = await response.json();
        const listContainer = document.getElementById('documentsList');
        
        if (!data.documents || data.documents.length === 0) {
            listContainer.innerHTML = '<p style="text-align: center; color: var(--text-secondary); padding: 3rem;">No documents uploaded yet.</p>';
        } else {
            listContainer.innerHTML = data.documents.map(doc => `
                <div class="document-item">
                    <div class="document-info">
                        <h3>${escapeHtml(doc.originalName || doc.filename)}</h3>
                        <div class="document-meta">
                            <span>📄 ${doc.pages || '?'} pages</span>
                            <span>📅 ${new Date(doc.uploadedAt || Date.now()).toLocaleDateString()}</span>
                        </div>
                    </div>
                    <button class="btn-delete" onclick="deleteDocument('${doc._id}')">Delete</button>
                </div>
            `).join('');
        }
    } catch (error) {
        console.error('Error loading documents:', error);
        document.getElementById('documentsList').innerHTML = '<p style="text-align: center; color: var(--error); padding: 2rem;">Failed to load documents</p>';
    }
}

function closeDocsModal() {
    docsModal.classList.remove('active');
}

async function deleteDocument(id) {
    if (!id || id === 'undefined') {
        showNotification('Cannot delete: Missing ID', 'error');
        return;
    }

    if (!confirm('Are you sure you want to delete this document?')) return;
    
    try {
        const response = await fetch(`${API_BASE}/documents/${id}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            showNotification('Document deleted successfully', 'success');
            openDocsModal(); 
            checkDocuments(); 
        } else {
            const err = await response.json();
            throw new Error(err.error || 'Delete failed');
        }
    } catch (error) {
        console.error('Delete error:', error);
        showNotification(error.message, 'error');
    }
}

async function checkDocuments() {
    try {
        const response = await fetch(`${API_BASE}/documents`);
        const data = await response.json();
        hasDocuments = data.documents && data.documents.length > 0;
    } catch (error) {
        console.error('Error checking documents:', error);
    }
}

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#6366f1'};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
        z-index: 10000;
        animation: slideInRight 0.4s ease, fadeOut 0.4s ease 2.6s forwards;
        max-width: 400px;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);
    setTimeout(() => notification.remove(), 3000);
}

function escapeHtml(text) {
    if (!text) return "";
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

window.deleteDocument = deleteDocument;