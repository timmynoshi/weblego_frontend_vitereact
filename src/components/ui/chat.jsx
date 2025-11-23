import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { 
  ArrowUp, 
  Bot, 
  User, 
  Copy, 
  ThumbsUp, 
  ThumbsDown,
  X
} from 'lucide-react';
import { cn } from '@/lib/utils';

const TypingIndicator = () => (
  <div className="flex space-x-1 p-2 items-center justify-center h-5">
    <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
    <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
    <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"></div>
  </div>
);

const ChatMessage = ({ message, isTyping, onCopy, onRate, renderAdditionalContent }) => {
  const [copied, setCopied] = useState(false);
  const [rated, setRated] = useState(null);
  
  // ... existing logic ...

  return (
    <div className={cn(
      "flex items-start w-full",
      message.sender === 'user' && "flex-row-reverse"
    )}>
      <div className={cn("flex-1 max-w-[85%]", message.sender === 'user' && "flex flex-col items-end")}>
        <div className={cn(
          "rounded-lg p-2 shadow-sm max-w-full",
          message.sender === 'user' 
            ? "bg-primary text-primary-foreground" 
            : message.isError 
            ? "bg-destructive/10 text-destructive border border-destructive/20"
            : "bg-card border text-card-foreground"
        )}>
          {isTyping ? (
            <TypingIndicator />
          ) : (
            <>
              <p className="text-sm whitespace-pre-wrap break-words">{message.text}</p>
              
              {message.intent && message.sender === 'bot' && (
                <div className="mt-1">
                  <Badge variant="secondary" className="text-xs">
                    {message.intent.replace('_', ' ')}
                  </Badge>
                </div>
              )}
            </>
          )}
        </div>

        {/* Render additional content (like Product Carousel) */}
        {!isTyping && message.sender === 'bot' && renderAdditionalContent && renderAdditionalContent(message)}
        
        {!isTyping && (
          <div className="flex items-center space-x-1 mt-1 text-xs text-gray-500">
            <span>{message.timestamp?.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
          </div>
        )}
      </div>
    </div>
  );
};

const ChatSuggestions = ({ suggestions, onSelect }) => {
  if (!suggestions?.length) return null;

  return (
    <div className="flex flex-wrap gap-2 mb-4">
      {suggestions.map((suggestion, index) => (
        <Button
          key={index}
          variant="outline"
          size="sm"
          onClick={() => onSelect(suggestion)}
          className="text-xs"
        >
          {suggestion}
        </Button>
      ))}
    </div>
  );
};

const Chat = ({ 
  messages = [], 
  input = '', 
  handleInputChange, 
  handleSubmit, 
  isGenerating = false,
  stop,
  suggestions = [],
  onSuggestionSelect,
  onClose,
  className,
  renderAdditionalContent, // Add this prop
  ...props 
}) => {
  const [isMinimized, setIsMinimized] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [input]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleSuggestionClick = (suggestion) => {
    onSuggestionSelect?.(suggestion);
  };

  return (
    <Card className={cn(
      "w-full h-full shadow-2xl border-0 overflow-hidden flex flex-col rounded-lg gap-0 py-0",
      isFullscreen ? "fixed inset-4 z-50 max-w-3xl mx-auto" : "",
      className
    )}>
      {/* Header - Fixed */}
      <div className="bg-primary text-primary-foreground p-3 flex-shrink-0 m-0">
        <div className="flex items-center justify-between">
          <div className="text-sm font-semibold flex items-center space-x-2">
            <div className="w-9 h-9 bg-red-500 rounded-full flex items-center justify-center">
              <Bot className="w-5 h-5 text-white" />
            </div>
            <span>BB-8</span>
          </div>
          <div className="flex items-center space-x-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="text-primary-foreground hover:bg-red-500 hover:text-white p-1 h-6 w-6"
              disabled={!onClose}
            >
              <X className="w-3 h-3" />
            </Button>
          </div>
        </div>
      </div>

      {!isMinimized && (
        <CardContent className="p-0 flex-1 flex flex-col min-h-0">
          {/* Messages Area - Scrollable */}
          <div className="flex-1 overflow-y-auto bg-gray-50 p-3 space-y-3">
            {messages.map((message, index) => (
              <ChatMessage
                key={message.id || index}
                message={message}
                isTyping={false}
                onCopy={(msg) => console.log('Copied:', msg)}
                onRate={(msg, rating) => console.log('Rated:', msg, rating)}
                renderAdditionalContent={renderAdditionalContent} // Pass it down
              />
            ))}
            
            {isGenerating && (
              <ChatMessage
                message={{ sender: 'bot', text: '' }}
                isTyping={true}
              />
            )}
            
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area - Fixed */}
          <div className="p-3 bg-white border-t flex-shrink-0">
            {/* Suggestions */}
            {suggestions?.length > 0 && (
              <div className="flex flex-wrap gap-1 mb-2">
                {suggestions.slice(0, 2).map((suggestion, index) => (
                  <Button
                    key={index}
                    variant="outline"
                    size="sm"
                    onClick={() => handleSuggestionClick(suggestion)}
                    className="text-xs h-6 px-2"
                  >
                    {suggestion}
                  </Button>
                ))}
              </div>
            )}
            
            {/* Input */}
            <div className="flex items-end space-x-2">
              <Textarea
                ref={textareaRef}
                value={input}
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
                placeholder="Ask about LEGO..."
                className="flex-1 resize-none min-h-[32px] max-h-24 text-sm overflow-hidden py-1.5"
                disabled={isGenerating}
                rows={1}
              />
              <Button
                onClick={handleSubmit}
                disabled={!input.trim() || isGenerating}
                size="sm"
                className="bg-red-500 hover:bg-red-600 h-8 w-8 p-0 text-white"
              >
                {isGenerating ? (
                  <div className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin" />
                ) : (
                  <ArrowUp className="w-3 h-3" />
                )}
              </Button>
            </div>
          </div>
        </CardContent>
      )}
    </Card>
  );
};

export default Chat;
