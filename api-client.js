// API Client for Study Tool Backend
// Handles all communication with the Python Flask backend

class StudyToolAPI {
    constructor(baseUrl = 'http://localhost:5000') {
        this.baseUrl = baseUrl;
    }

    // Generic API request method
    async request(endpoint, options = {}) {
        const url = `${this.baseUrl}${endpoint}`;
        const config = {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            },
            ...options
        };

        try {
            const response = await fetch(url, config);
            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(data.error || `HTTP ${response.status}`);
            }
            
            return data;
        } catch (error) {
            console.error(`API request failed for ${endpoint}:`, error);
            // Fallback to localStorage if API is unavailable
            if (error.name === 'TypeError' && error.message.includes('fetch')) {
                console.warn('Backend API unavailable, falling back to localStorage');
                return { success: false, fallback: true, error: 'API unavailable' };
            }
            throw error;
        }
    }

    // Shared Resources API
    async getSharedResources() {
        try {
            const result = await this.request('/api/shared-resources');
            return result.content || '';
        } catch (error) {
            // Fallback to localStorage
            return localStorage.getItem('sharedResourcesContent') || '';
        }
    }

    async saveSharedResources(content) {
        try {
            await this.request('/api/shared-resources', {
                method: 'POST',
                body: JSON.stringify({ content })
            });
            return true;
        } catch (error) {
            // Fallback to localStorage
            localStorage.setItem('sharedResourcesContent', content);
            return false; // Indicate fallback was used
        }
    }

    // Messages API
    async getMessages() {
        try {
            const result = await this.request('/api/messages');
            return result.messages || [];
        } catch (error) {
            // Fallback to localStorage
            const saved = localStorage.getItem('studyMessages');
            return saved ? JSON.parse(saved) : [];
        }
    }

    async addMessage(message, author = 'Anonymous') {
        try {
            await this.request('/api/messages', {
                method: 'POST',
                body: JSON.stringify({ message, author })
            });
            return true;
        } catch (error) {
            // Fallback to localStorage
            const messages = this.getMessagesFromLocalStorage();
            messages.push({
                message,
                timestamp: new Date().toISOString(),
                author
            });
            localStorage.setItem('studyMessages', JSON.stringify(messages));
            return false; // Indicate fallback was used
        }
    }

    // Study Records API
    async getStudyRecords() {
        try {
            const result = await this.request('/api/study-records');
            return result.records || [];
        } catch (error) {
            // Fallback to localStorage
            const saved = localStorage.getItem('studyRecords');
            return saved ? JSON.parse(saved) : [];
        }
    }

    async saveStudyRecord(record) {
        try {
            await this.request('/api/study-records', {
                method: 'POST',
                body: JSON.stringify(record)
            });
            return true;
        } catch (error) {
            // Fallback to localStorage
            const records = this.getStudyRecordsFromLocalStorage();
            const existingIndex = records.findIndex(r => r.id === record.id);
            if (existingIndex >= 0) {
                records[existingIndex] = record;
            } else {
                records.push(record);
            }
            localStorage.setItem('studyRecords', JSON.stringify(records));
            return false; // Indicate fallback was used
        }
    }

    async deleteStudyRecord(recordId) {
        try {
            await this.request(`/api/study-records/${recordId}`, {
                method: 'DELETE'
            });
            return true;
        } catch (error) {
            // Fallback to localStorage
            const records = this.getStudyRecordsFromLocalStorage();
            const filteredRecords = records.filter(r => r.id !== recordId);
            localStorage.setItem('studyRecords', JSON.stringify(filteredRecords));
            return false; // Indicate fallback was used
        }
    }

    // Settings API
    async getSetting(key) {
        try {
            const result = await this.request(`/api/settings/${key}`);
            return result.value;
        } catch (error) {
            // Fallback to localStorage
            return localStorage.getItem(key);
        }
    }

    async setSetting(key, value) {
        try {
            await this.request(`/api/settings/${key}`, {
                method: 'POST',
                body: JSON.stringify({ value })
            });
            return true;
        } catch (error) {
            // Fallback to localStorage
            localStorage.setItem(key, value);
            return false; // Indicate fallback was used
        }
    }

    // Health check
    async healthCheck() {
        try {
            const result = await this.request('/api/health');
            return result.status === 'healthy';
        } catch (error) {
            return false;
        }
    }

    // Helper methods for localStorage fallback
    getMessagesFromLocalStorage() {
        const saved = localStorage.getItem('studyMessages');
        return saved ? JSON.parse(saved) : [];
    }

    getStudyRecordsFromLocalStorage() {
        const saved = localStorage.getItem('studyRecords');
        return saved ? JSON.parse(saved) : [];
    }
}

// Create global API instance
const studyAPI = new StudyToolAPI();

// Connection status indicator
let isAPIConnected = false;

// Check API connection on page load
document.addEventListener('DOMContentLoaded', async function() {
    isAPIConnected = await studyAPI.healthCheck();
    
    if (isAPIConnected) {
        console.log('✅ Connected to Study Tool Backend API');
        showNotification('已连接到共享数据库', 'success');
    } else {
        console.log('⚠️ Backend API unavailable, using local storage fallback');
        showNotification('后端服务未连接，使用本地存储', 'warning');
    }
    
    // Update connection status periodically
    setInterval(async () => {
        const wasConnected = isAPIConnected;
        isAPIConnected = await studyAPI.healthCheck();
        
        if (isAPIConnected && !wasConnected) {
            console.log('✅ Reconnected to Backend API');
            showNotification('已重新连接到共享数据库', 'success');
        } else if (!isAPIConnected && wasConnected) {
            console.log('⚠️ Lost connection to Backend API');
            showNotification('与后端服务连接中断', 'warning');
        }
    }, 30000); // Check every 30 seconds
});
