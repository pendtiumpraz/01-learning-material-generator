// API Configuration
const API_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJnbHVjb3NlX2JhbG15NzU0QHNpbXBsZWxvZ2luLmNvbSIsImlhdCI6MTczODk4ODQzNX0.zu6mVKYmT-oq30y18cMwpZrezDbg6D_siHWZqqOWlo4';
const API_URL = 'https://api.hyperbolic.xyz/v1/chat/completions';

// DOM Elements
const generateBtn = document.getElementById('generateBtn');
const progressSection = document.getElementById('progressSection');
const resultsSection = document.getElementById('resultsSection');
const progressFill = document.getElementById('progressFill');
const progressText = document.getElementById('progressText');

// Result containers
const outlineResult = document.getElementById('outlineResult');
const contentResult = document.getElementById('contentResult');
const questionsResult = document.getElementById('questionsResult');
const summaryResult = document.getElementById('summaryResult');

// Event Listeners
generateBtn.addEventListener('click', generateLearningMaterial);

// Main function to generate learning material
async function generateLearningMaterial() {
    const topic = document.getElementById('topic').value.trim();
    const level = document.getElementById('level').value;
    
    if (!topic) {
        alert('Silakan masukkan topik pembelajaran!');
        return;
    }
    
    // Reset and show progress
    resetResults();
    showProgress();
    generateBtn.disabled = true;
    
    try {
        // Step 1: Generate Outline (25%)
        updateProgress(25, '📋 Membuat outline materi...');
        const outline = await callLLM(`Buatkan outline materi pembelajaran tentang "${topic}" untuk tingkat ${level}. Berikan struktur yang jelas dengan poin-poin utama yang akan dipelajari. Format dalam bentuk list yang terorganisir dengan baik.`);
        displayResult(outlineResult, outline);
        
        // Step 2: Generate Detailed Content (50%)
        updateProgress(50, '📚 Mengembangkan materi detail...');
        const content = await callLLM(`Berdasarkan outline berikut:\n${outline}\n\nBuatkan materi pembelajaran detail tentang "${topic}" untuk tingkat ${level}. Jelaskan setiap poin dengan lengkap, gunakan bahasa yang mudah dipahami, dan berikan contoh-contoh yang relevan. Pastikan materinya komprehensif dan edukatif.`);
        displayResult(contentResult, content);
        
        // Step 3: Generate Questions (75%)
        updateProgress(75, '❓ Membuat soal latihan...');
        const questions = await callLLM(`Berdasarkan materi pembelajaran berikut:\n${content}\n\nBuatkan 10 soal latihan tentang "${topic}" untuk tingkat ${level}. Variasikan jenis soal (pilihan ganda, essay, analisis). Pastikan soal menguji pemahaman mendalam tentang materi yang telah dipelajari.`);
        displayResult(questionsResult, questions);
        
        // Step 4: Generate Summary (100%)
        updateProgress(100, '📝 Membuat kesimpulan...');
        const summary = await callLLM(`Berdasarkan seluruh materi pembelajaran tentang "${topic}" berikut:\n${content}\n\nBuatkan kesimpulan dan rangkuman yang komprehensif. Highlight poin-poin penting yang harus diingat siswa tingkat ${level}. Buat dalam format yang mudah dipahami dan diingat.`);
        displayResult(summaryResult, summary);
        
        // Complete
        updateProgress(100, '✅ Materi pembelajaran berhasil dibuat!');
        showResults();
        
    } catch (error) {
        console.error('Error:', error);
        alert('Terjadi kesalahan saat membuat materi. Silakan coba lagi.');
    } finally {
        generateBtn.disabled = false;
    }
}

// Function to call LLM API
async function callLLM(prompt) {
    const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${API_KEY}`,
        },
        body: JSON.stringify({
            model: 'deepseek-ai/DeepSeek-V3',
            messages: [{
                "role": "user",
                "content": prompt
            }],
            max_tokens: 2048,
            temperature: 0.7,
            top_p: 0.9,
            stream: false
        }),
    });
    
    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const json = await response.json();
    return json.choices[0].message.content;
}

// UI Helper Functions
function updateProgress(percentage, text) {
    progressFill.style.width = percentage + '%';
    progressText.innerHTML = `<span class="loading"></span>${text}`;
}

function showProgress() {
    progressSection.style.display = 'block';
    resultsSection.style.display = 'none';
}

function showResults() {
    progressSection.style.display = 'none';
    resultsSection.style.display = 'block';
}

function resetResults() {
    outlineResult.innerHTML = '';
    contentResult.innerHTML = '';
    questionsResult.innerHTML = '';
    summaryResult.innerHTML = '';
    progressFill.style.width = '0%';
}

function displayResult(container, content) {
    // Format content with better styling
    const formattedContent = formatContent(content);
    container.innerHTML = formattedContent;
    
    // Add animation
    container.style.opacity = '0';
    container.style.transform = 'translateY(20px)';
    
    setTimeout(() => {
        container.style.transition = 'all 0.5s ease';
        container.style.opacity = '1';
        container.style.transform = 'translateY(0)';
    }, 100);
}

function formatContent(content) {
    // Basic formatting for better readability
    return content
        .replace(/\n\n/g, '</p><p>')
        .replace(/\n/g, '<br>')
        .replace(/^/, '<p>')
        .replace(/$/, '</p>')
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>')
        .replace(/\d+\./g, '<br><strong>$&</strong>')
        .replace(/^<p><br>/, '<p>');
}

// Add some interactive effects
document.addEventListener('DOMContentLoaded', function() {
    // Add floating animation to header
    const header = document.querySelector('header');
    header.style.animation = 'float 6s ease-in-out infinite';
    
    // Add CSS for floating animation
    const style = document.createElement('style');
    style.textContent = `
        @keyframes float {
            0%, 100% { transform: translateY(0px); }
            50% { transform: translateY(-10px); }
        }
        
        .result-card {
            transition: transform 0.3s ease, box-shadow 0.3s ease;
        }
        
        .result-card:hover {
            transform: translateY(-5px);
            box-shadow: 0 15px 30px rgba(0,0,0,0.15);
        }
    `;
    document.head.appendChild(style);
});