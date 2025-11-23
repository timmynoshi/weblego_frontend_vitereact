import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { MessageCircle, X } from 'lucide-react';
import Chat from '@/components/ui/chat';
import ProductCarousel from './ProductCarousel';

const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 1,
      text: "Xin chào! Tôi là BB-8, trợ lý LEGO thông minh của bạn. Tôi có thể giúp gì cho bạn hôm nay?",
      sender: 'bot',
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [sessionId, setSessionId] = useState(null);

  // Generate session ID on first open
  useEffect(() => {
    if (isOpen && !sessionId) {
      const newSessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      setSessionId(newSessionId);
    }
  }, [isOpen]); // Remove sessionId from dependency

  // Send message to chatbot API
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim() || isGenerating) return; // Add isGenerating guard

    const userMessage = {
      id: Date.now(),
      text: input,
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    const currentInput = input;
    setInput('');
    setIsGenerating(true);

    try {
      const response = await fetch('http://localhost:8000/api/chat/message', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: currentInput,
          session_id: sessionId
        })
      });

      if (!response.ok) {
        throw new Error('Failed to send message');
      }

      const data = await response.json();

      const botMessage = {
        id: Date.now() + 1,
        text: data.response,
        sender: 'bot',
        timestamp: new Date(),
        intent: data.intent,
        context: data.context,
        searchResults: data.search_results // Add search results
      };

      setMessages(prev => [...prev, botMessage]);

    } catch (error) {
      console.error('Error sending message:', error);
      
      const errorMessage = {
        id: Date.now() + 1,
        text: "Sorry, I'm having trouble connecting. Please try again later.",
        sender: 'bot',
        timestamp: new Date(),
        isError: true
      };

      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleInputChange = (e) => {
    setInput(e.target.value);
  };

  const stop = () => {
    setIsGenerating(false);
  };

  const suggestions = [
    "Tôi cần tìm sản phẩm",
    "Tư vấn cho tôi nhé", 
    "Kiểm tra đơn hàng",
    "Chính sách đổi trả"
  ];

  const handleSuggestionSelect = (suggestion) => {
    setInput(suggestion);
  };

  if (!isOpen) {
    // Floating button when closed
    return (
      <div className="fixed bottom-6 right-6 z-50">
        <Button
          onClick={() => setIsOpen(true)}
          size="lg"
          className="rounded-full w-14 h-14 shadow-lg hover:shadow-xl transition-all duration-200 bg-primary hover:bg-primary/90 text-primary-foreground"
        >
          <MessageCircle className="w-6 h-6" />
        </Button>
      </div>
    );
  }

  return (
    <div className="fixed bottom-6 right-6 z-50 w-[450px] sm:w-[520px] h-[550px] m-0 p-0">
      <Chat 
        messages={messages}
        input={input}
        handleInputChange={handleInputChange}
        handleSubmit={handleSubmit}
        isGenerating={isGenerating}
        stop={stop}
        suggestions={suggestions}
        onSuggestionSelect={handleSuggestionSelect}
        onClose={() => setIsOpen(false)}
        renderAdditionalContent={(message) => (
          message.searchResults && message.searchResults.length > 0 
            ? <ProductCarousel products={message.searchResults} /> 
            : null
        )}
        className="w-full h-full"
      />
    </div>
  );
};

export default Chatbot;
