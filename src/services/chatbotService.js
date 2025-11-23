// Chatbot API Service
const CHATBOT_API_URL = 'http://localhost:7191/api/chatbot'; // Use backend proxy

class ChatbotService {
  constructor() {
    this.sessionId = null;
    this.initializeSession();
  }

  // Initialize or get session ID
  initializeSession() {
    const storedSession = localStorage.getItem('chatbot_session_id');
    if (storedSession) {
      this.sessionId = storedSession;
    } else {
      this.sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      localStorage.setItem('chatbot_session_id', this.sessionId);
    }
  }

  // Send message to chatbot
  async sendMessage(message) {
    try {
      const response = await fetch(`${CHATBOT_API_URL}/message`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: message,
          session_id: this.sessionId
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return {
        success: true,
        data: data
      };

    } catch (error) {
      console.error('Chatbot API Error:', error);
      return {
        success: false,
        error: error.message || 'Failed to connect to chatbot service'
      };
    }
  }

  // Get chat history
  async getChatHistory() {
    try {
      const response = await fetch(`${CHATBOT_API_URL}/history/${this.sessionId}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return {
        success: true,
        data: data
      };

    } catch (error) {
      console.error('Chat History Error:', error);
      return {
        success: false,
        error: error.message || 'Failed to fetch chat history'
      };
    }
  }

  // Clear chat session
  async clearSession() {
    try {
      const response = await fetch(`${CHATBOT_API_URL}/session/${this.sessionId}`, {
        method: 'DELETE'
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      // Create new session
      this.sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      localStorage.setItem('chatbot_session_id', this.sessionId);

      return {
        success: true,
        data: { message: 'Session cleared successfully' }
      };

    } catch (error) {
      console.error('Clear Session Error:', error);
      return {
        success: false,
        error: error.message || 'Failed to clear session'
      };
    }
  }

  // Check chatbot health
  async checkHealth() {
    try {
      const response = await fetch(`${CHATBOT_API_URL}/health`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return {
        success: true,
        data: data
      };

    } catch (error) {
      console.error('Health Check Error:', error);
      return {
        success: false,
        error: error.message || 'Chatbot service is not available'
      };
    }
  }

  // Get current session ID
  getSessionId() {
    return this.sessionId;
  }

  // Set custom session ID
  setSessionId(sessionId) {
    this.sessionId = sessionId;
    localStorage.setItem('chatbot_session_id', this.sessionId);
  }
}

// Export singleton instance
export const chatbotService = new ChatbotService();
export default chatbotService;
