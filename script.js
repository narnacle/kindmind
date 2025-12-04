// DOM Elements
const thoughtInput = document.getElementById('thoughtInput');
const submitBtn = document.getElementById('submitBtn');
const webhookResponses = document.getElementById('webhookResponses');
const charCount = document.getElementById('charCount');
const todayDate = document.getElementById('todayDate');
const clearBtn = document.getElementById('clearBtn');
const submitText = document.getElementById('submitText');
const submitLoading = document.getElementById('submitLoading');
const statusMessage = document.getElementById('statusMessage');
const refreshBtn = document.getElementById('refreshBtn');
const selectedMoodInput = document.getElementById('selectedMood');
const moodButtons = document.querySelectorAll('.mood-btn');

// Configuration
const WEBHOOK_URL = 'https://n8n.nandorr.com/webhook/4b93b3b2-dc26-4652-b314-73cbda9059ee';

// Initialize
let responses = JSON.parse(localStorage.getItem('kindmind_responses')) || [];

// Format today's date
function formatDate(date) {
    return date.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

// Format time
function formatTime(date) {
    return date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Format relative time
function formatRelativeTime(date) {
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes} minute${minutes === 1 ? '' : 's'} ago`;
    if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'} ago`;
    if (days < 7) return `${days} day${days === 1 ? '' : 's'} ago`;
    
    return formatDate(date);
}

// Set today's date
todayDate.textContent = formatDate(new Date());

// Character counter
thoughtInput.addEventListener('input', () => {
    const length = thoughtInput.value.length;
    charCount.textContent = length;
    
    if (length > 280) {
        thoughtInput.value = thoughtInput.value.substring(0, 280);
        charCount.textContent = 280;
    }
});

// Mood selection
let selectedMood = 'calm'; // Default mood

// Set active mood
function setActiveMood(mood) {
    selectedMood = mood;
    selectedMoodInput.value = mood;
    
    // Remove active class from all buttons
    moodButtons.forEach(button => {
        button.classList.remove('active');
        // Remove mood-specific active classes
        button.classList.remove('happy', 'calm', 'anxious', 'sad', 'excited', 'tired');
        
        // Add mood class
        const buttonMood = button.getAttribute('data-mood');
        button.classList.add(buttonMood);
        
        // Add active class to selected mood
        if (buttonMood === mood) {
            button.classList.add('active');
        }
    });
}

// Initialize with default mood
setActiveMood('calm');

// Add click handlers to mood buttons
moodButtons.forEach(button => {
    button.addEventListener('click', () => {
        const mood = button.getAttribute('data-mood');
        setActiveMood(mood);
    });
});

// Get mood emoji
function getMoodEmoji(mood) {
    const emojis = {
        happy: '😊',
        calm: '😌',
        anxious: '😰',
        sad: '😢',
        excited: '🤩',
        tired: '😴'
    };
    return emojis[mood] || '🤔';
}

// Get mood icon
function getMoodIcon(mood) {
    const icons = {
        happy: 'fa-smile',
        calm: 'fa-peace',
        anxious: 'fa-flushed',
        sad: 'fa-sad-tear',
        excited: 'fa-star',
        tired: 'fa-bed'
    };
    return icons[mood] || 'fa-question';
}

// Get mood display name
function getMoodDisplayName(mood) {
    const names = {
        happy: 'Happy',
        calm: 'Calm',
        anxious: 'Anxious',
        sad: 'Sad',
        excited: 'Excited',
        tired: 'Tired'
    };
    return names[mood] || 'Unknown';
}

// Get mood CSS class
function getMoodClass(mood) {
    return `mood-${mood}`;
}

// Show status message
function showStatus(message, type) {
    statusMessage.textContent = message;
    statusMessage.className = `status-message ${type}`;
    
    // Auto-hide success messages after 3 seconds
    if (type === 'success') {
        setTimeout(() => {
            statusMessage.style.display = 'none';
        }, 3000);
    }
}

// Extract output field from response
function extractOutput(responseData) {
    if (!responseData || typeof responseData !== 'object') {
        return 'No output field found in response';
    }
    
    // Try to find 'output' field at any level
    if (responseData.output !== undefined) {
        return responseData.output;
    }
    
    // Check common variations
    if (responseData.data?.output !== undefined) {
        return responseData.data.output;
    }
    
    if (responseData.result?.output !== undefined) {
        return responseData.result.output;
    }
    
    if (responseData.response?.output !== undefined) {
        return responseData.response.output;
    }
    
    // If no output field found, show first string/object value
    for (const key in responseData) {
        if (typeof responseData[key] === 'string' && responseData[key].trim().length > 0) {
            return responseData[key];
        }
        if (typeof responseData[key] === 'object' && responseData[key] !== null) {
            const nestedOutput = extractOutput(responseData[key]);
            if (nestedOutput !== 'No output field found in response') {
                return nestedOutput;
            }
        }
    }
    
    return 'No output field found in response';
}

// Send data to webhook and get response
async function sendToWebhook(thought, mood) {
    try {
        const response = await fetch(WEBHOOK_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                thought: thought,
                mood: mood,
                mood_emoji: getMoodEmoji(mood),
                mood_display: getMoodDisplayName(mood),
                date: new Date().toISOString(),
                timestamp: new Date().getTime(),
                source: 'KindMind Web App',
                userAgent: navigator.userAgent,
                userId: getOrCreateUserId()
            })
        });

        if (response.ok) {
            try {
                const responseData = await response.json();
                const output = extractOutput(responseData);
                
                return {
                    success: true,
                    data: responseData,
                    output: output,
                    status: response.status,
                    statusText: response.statusText
                };
            } catch (jsonError) {
                // If response is not JSON, try to get text
                const text = await response.text();
                return {
                    success: true,
                    data: { message: text },
                    output: text,
                    status: response.status,
                    statusText: response.statusText
                };
            }
        } else {
            const errorText = await response.text();
            return {
                success: false,
                error: `HTTP ${response.status}: ${response.statusText}`,
                output: errorText || 'Webhook returned an error',
                status: response.status,
                statusText: response.statusText
            };
        }
    } catch (error) {
        return {
            success: false,
            error: error.message || 'Network error',
            output: 'Failed to connect to webhook',
            status: 0,
            statusText: 'Network Error'
        };
    }
}

// Get or create anonymous user ID
function getOrCreateUserId() {
    let userId = localStorage.getItem('kindmind_user_id');
    if (!userId) {
        // Generate a random user ID
        userId = 'user_' + Math.random().toString(36).substr(2, 9);
        localStorage.setItem('kindmind_user_id', userId);
    }
    return userId;
}

// Save responses to localStorage
function saveResponses() {
    localStorage.setItem('kindmind_responses', JSON.stringify(responses));
}

// Render webhook responses
function renderResponses() {
    if (responses.length === 0) {
        webhookResponses.innerHTML = `
            <div class="empty-response">
                <i class="fas fa-comment-alt"></i>
                <p>Submit your first thought to see responses</p>
            </div>
        `;
        return;
    }
    
    // Sort by timestamp (newest first)
    const sortedResponses = [...responses].sort((a, b) => b.timestamp - a.timestamp);
    
    webhookResponses.innerHTML = sortedResponses.map(response => `
        <div class="response-item">
            <div class="response-header">
                <div class="response-date">
                    <i class="far fa-clock"></i> ${formatRelativeTime(new Date(response.timestamp))}
                </div>
                <div class="response-status ${response.success ? 'status-success' : 'status-error'}">
                    ${response.success ? '✓ Success' : '✗ Error'}
                </div>
            </div>
            
            ${response.userThought ? `
            <div class="thought-summary">
                <h4>Your Thought:</h4>
                <div class="thought-summary-content">
                    <p>${escapeHtml(truncateText(response.userThought, 100))}</p>
                    ${response.mood ? `
                    <div class="mood-indicator ${getMoodClass(response.mood)}">
                        <i class="fas ${getMoodIcon(response.mood)}"></i>
                        ${getMoodDisplayName(response.mood)}
                    </div>
                    ` : ''}
                </div>
            </div>
            ` : ''}
            
            <div class="webhook-output">
                <h4><i class="fas fa-reply"></i> Webhook Response:</h4>
                <div class="webhook-output-content">
                    ${escapeHtml(formatOutput(response.output))}
                </div>
            </div>
        </div>
    `).join('');
}

// Format output for display
function formatOutput(output) {
    if (output === null || output === undefined) {
        return 'No response received';
    }
    
    if (typeof output === 'object') {
        try {
            return JSON.stringify(output, null, 2);
        } catch {
            return String(output);
        }
    }
    
    return String(output).trim();
}

// Truncate text with ellipsis
function truncateText(text, maxLength) {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
}

// Escape HTML
function escapeHtml(text) {
    if (text === null || text === undefined) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Submit thought
submitBtn.addEventListener('click', async () => {
    const thought = thoughtInput.value.trim();
    
    if (!thought) {
        showStatus('Please write something first', 'error');
        thoughtInput.focus();
        return;
    }
    
    // Disable button and show loading
    submitBtn.disabled = true;
    submitText.style.display = 'none';
    submitLoading.style.display = 'inline-flex';
    
    try {
        // Send to webhook and get response
        const webhookResult = await sendToWebhook(thought, selectedMood);
        
        // Create response object
        const responseObject = {
            id: Date.now(),
            userThought: thought,
            mood: selectedMood,
            timestamp: new Date().getTime(),
            success: webhookResult.success,
            output: webhookResult.output,
            status: webhookResult.status,
            statusText: webhookResult.statusText
        };
        
        // Add to responses array
        responses.unshift(responseObject);
        
        // Keep only last 20 responses to avoid storage issues
        if (responses.length > 20) {
            responses = responses.slice(0, 20);
        }
        
        // Save and render
        saveResponses();
        renderResponses();
        
        // Show status message
        if (webhookResult.success) {
            showStatus(`Response received! (Feeling: ${getMoodDisplayName(selectedMood)})`, 'success');
        } else {
            showStatus('Webhook returned an error', 'error');
        }
        
    } catch (error) {
        showStatus('Failed to send thought: ' + error.message, 'error');
    } finally {
        // Clear input
        thoughtInput.value = '';
        charCount.textContent = '0';
        
        // Re-enable button
        submitBtn.disabled = false;
        submitText.style.display = 'inline';
        submitLoading.style.display = 'none';
        
        // Auto-reset textarea height
        thoughtInput.style.height = 'auto';
    }
});

// Clear all responses
clearBtn.addEventListener('click', () => {
    if (confirm('Clear all webhook responses? This cannot be undone.')) {
        responses = [];
        saveResponses();
        renderResponses();
        showStatus('All responses cleared', 'success');
    }
});

// Refresh button
refreshBtn.addEventListener('click', () => {
    // Add a quick animation
    refreshBtn.classList.add('refreshing');
    
    // Re-render responses
    renderResponses();
    
    // Remove animation after 1 second
    setTimeout(() => {
        refreshBtn.classList.remove('refreshing');
    }, 1000);
    
    showStatus('Responses refreshed', 'success');
});

// Initialize on load
document.addEventListener('DOMContentLoaded', () => {
    renderResponses();
});

// Auto-resize textarea
thoughtInput.addEventListener('input', function() {
    this.style.height = 'auto';
    this.style.height = (this.scrollHeight) + 'px';
});

// Press Enter to submit (with Shift+Enter for new line)
thoughtInput.addEventListener('keydown', function(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        submitBtn.click();
    }
});

// Load demo data for first-time users
function loadDemoData() {
    if (responses.length === 0) {
        // Add demo responses
        responses = [
            {
                id: 1,
                userThought: "I'm feeling hopeful about today and excited to see what it brings.",
                mood: "excited",
                timestamp: new Date().getTime() - 7200000, // 2 hours ago
                success: true,
                output: "Your excitement is contagious! Embrace that hopeful energy - it's the perfect fuel for a wonderful day. What's one small thing you can do to make today special?",
                status: 200,
                statusText: "OK"
            },
            {
                id: 2,
                userThought: "The weather is gloomy and it's affecting my mood more than I expected.",
                mood: "sad",
                timestamp: new Date().getTime() - 172800000, // 2 days ago
                success: true,
                output: "It's completely understandable to feel affected by gloomy weather. Remember that just like the weather, our moods are temporary. Maybe create some internal sunshine with a warm drink, cozy blanket, or uplifting music.",
                status: 200,
                statusText: "OK"
            },
            {
                id: 3,
                userThought: "I have so much to do today, I'm not sure where to start.",
                mood: "anxious",
                timestamp: new Date().getTime() - 259200000, // 3 days ago
                success: true,
                output: "When everything feels overwhelming, try picking just ONE small task to complete first. Crossing something off your list, no matter how small, can create momentum and reduce that anxious feeling.",
                status: 200,
                statusText: "OK"
            }
        ];
        saveResponses();
        renderResponses();
    }
}

// Load demo data on first visit
loadDemoData();