// frontend/src/pages/Chat.jsx
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { authAPI } from '../services/authApi';
import { chatAPI } from '../services/chatApi';
import {
  MessageSquare,
  Plus,
  Trash2,
  Menu,
  X,
  Send,
  Bot,
  User,
  Sparkles,
  Clock,
  ChevronRight,
  Loader2,
  Zap,
  Copy,
  ThumbsUp,
  ThumbsDown,
  ArrowDown
} from 'lucide-react';

const Chat = () => {
  const navigate = useNavigate();
  const [sessions, setSessions] = useState([]);
  const [currentSession, setCurrentSession] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [careerContext, setCareerContext] = useState(null);
  const [cvAnalysisContext, setCvAnalysisContext] = useState(null);
  const [feedbackGiven, setFeedbackGiven] = useState({});
  
  // Improved auto-scroll state management
  const [showScrollButton, setShowScrollButton] = useState(false);
  const [isUserScrolling, setIsUserScrolling] = useState(false);
  const [scrollTimeout, setScrollTimeout] = useState(null);
  
  const messagesEndRef = useRef(null);
  const chatContainerRef = useRef(null);
  const inputRef = useRef(null);
  const lastScrollTopRef = useRef(0);
  const isStreamingRef = useRef(false);

  // Handle scroll events to detect user scrolling
  const handleScroll = () => {
    if (chatContainerRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = chatContainerRef.current;
      const isAtBottom = scrollHeight - scrollTop - clientHeight < 100;
      
      // Show scroll button when not at bottom
      setShowScrollButton(!isAtBottom);
      
      // Detect if user is scrolling up during AI response
      const isScrollingUp = scrollTop < lastScrollTopRef.current;
      if (isScrollingUp && isStreamingRef.current) {
        setIsUserScrolling(true);
        // Reset auto-scroll flag after user stops scrolling
        if (scrollTimeout) clearTimeout(scrollTimeout);
        const timeout = setTimeout(() => {
          setIsUserScrolling(false);
        }, 2000);
        setScrollTimeout(timeout);
      }
      
      lastScrollTopRef.current = scrollTop;
    }
  };

  // Scroll to bottom function with optional force
  const scrollToBottom = (force = false) => {
    if (force || !isUserScrolling) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      setShowScrollButton(false);
    }
  };

  // Manual scroll to bottom (user clicked button)
  const handleManualScrollToBottom = () => {
    setIsUserScrolling(false);
    scrollToBottom(true);
  };

  // Auto-scroll effect for new messages
  useEffect(() => {
    // Don't auto-scroll if user is actively scrolling up during AI response
    if (!isUserScrolling) {
      scrollToBottom(false);
    }
  }, [messages]);

  // Set streaming state when AI is responding
  useEffect(() => {
    isStreamingRef.current = sending;
  }, [sending]);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (scrollTimeout) clearTimeout(scrollTimeout);
    };
  }, [scrollTimeout]);

  useEffect(() => {
    if (!authAPI.isAuthenticated()) {
      navigate('/login');
      return;
    }
    
    const contextData = localStorage.getItem('careerPlanContext');
    if (contextData) {
      const data = JSON.parse(contextData);
      setCareerContext(data);
      localStorage.removeItem('careerPlanContext');
    }
    
    const analysisContext = localStorage.getItem('cvAnalysisContext');
    if (analysisContext) {
      const data = JSON.parse(analysisContext);
      setCvAnalysisContext(data);
      localStorage.removeItem('cvAnalysisContext');
    }
    
    fetchSessions();
  }, [navigate]);

  useEffect(() => {
    if (careerContext && messages.length === 0) {
      const welcomeMessage = {
        role: 'assistant',
        content: `# 🎯 Welcome to Your AI Career Coach!

I'm excited to help you navigate your path to becoming a **${careerContext.jobTitle}**${careerContext.companyName ? ` at ${careerContext.companyName}` : ''}.

## Based on your resume, here's what I can do for you:

| Category | What I'll Help You With |
|----------|------------------------|
| 🗺️ **Career Roadmap** | Create a personalized 6-12 month plan |
| 📚 **Skill Development** | Identify and learn missing skills |
| 💼 **Interview Prep** | Practice with role-specific questions |
| 🔍 **Job Search** | Find the best opportunities |
| 💰 **Salary Insights** | Negotiate your worth |

## Let's get started! What would you like to focus on first?`,
        _id: Date.now(),
        timestamp: new Date().toISOString()
      };
      setMessages([welcomeMessage]);
    }
    
    if (cvAnalysisContext && messages.length === 0) {
      const matchColor = cvAnalysisContext.matchPercentage >= 70 ? '🟢' : cvAnalysisContext.matchPercentage >= 50 ? '🟡' : '🔴';
      const matchStatus = cvAnalysisContext.matchPercentage >= 70 ? 'Strong Match' : cvAnalysisContext.matchPercentage >= 50 ? 'Good Potential' : 'Needs Improvement';
      
      const welcomeMessage = {
        role: 'assistant',
        content: `# 🤖 CV Analysis Complete!

I've thoroughly analyzed your CV for the **${cvAnalysisContext.jobTitle}** position${cvAnalysisContext.companyName ? ` at ${cvAnalysisContext.companyName}` : ''}.

## 📊 Match Analysis: ${matchStatus} ${matchColor}

**Match Score:** ${cvAnalysisContext.matchPercentage}%

### ✅ Skills You Have (${cvAnalysisContext.matchedSkills?.length || 0})
${cvAnalysisContext.matchedSkills?.slice(0, 5).map(s => `• ${s}`).join('\n') || '• No matching skills identified'}

### ⚠️ Skills to Develop (${cvAnalysisContext.missingSkills?.length || 0})
${cvAnalysisContext.missingSkills?.slice(0, 5).map(s => `• ${s}`).join('\n') || '• All key skills matched!'}

## How I Can Help You:

1. **📝 Optimize Your CV** - Tailor it specifically for this role
2. **🎯 Create Learning Path** - Master the missing skills
3. **💼 Ace the Interview** - Practice with real questions
4. **📈 Career Strategy** - Plan your next career move

**What would you like to work on first?**`,
        _id: Date.now(),
        timestamp: new Date().toISOString()
      };
      setMessages([welcomeMessage]);
    }
  }, [careerContext, cvAnalysisContext, messages.length]);

  useEffect(() => {
    fetchSessions();
  }, []);

  const fetchSessions = async () => {
    setLoading(true);
    try {
      const response = await chatAPI.getSessions();
      if (response.data.success) {
        setSessions(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching sessions:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async (sessionId) => {
    setLoading(true);
    try {
      const response = await chatAPI.getMessages(sessionId);
      if (response.data.success) {
        setMessages(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching messages:', error);
    } finally {
      setLoading(false);
    }
  };

  const createNewSession = async () => {
    try {
      const response = await chatAPI.createSession();
      if (response.data.success) {
        const newSession = response.data.data;
        setSessions([newSession, ...sessions]);
        setCurrentSession(newSession);
        setMessages([]);
        setSidebarOpen(false);
        setIsUserScrolling(false);
        inputRef.current?.focus();
      }
    } catch (error) {
      console.error('Error creating session:', error);
    }
  };

  const selectSession = async (session) => {
    setCurrentSession(session);
    await fetchMessages(session._id);
    setSidebarOpen(false);
    setIsUserScrolling(false);
  };

  const deleteSession = async (sessionId) => {
    if (!window.confirm('Delete this conversation?')) return;
    
    try {
      await chatAPI.deleteSession(sessionId);
      setSessions(sessions.filter(s => s._id !== sessionId));
      if (currentSession?._id === sessionId) {
        setCurrentSession(null);
        setMessages([]);
      }
    } catch (error) {
      console.error('Error deleting session:', error);
    }
  };

  const sendMessage = async () => {
    if (!inputMessage.trim() || sending) return;
    
    const userMessage = inputMessage.trim();
    setInputMessage('');
    
    // Reset auto-scroll state for new message
    setIsUserScrolling(false);
    
    setMessages(prev => [...prev, {
      role: 'user',
      content: userMessage,
      _id: Date.now(),
      timestamp: new Date().toISOString()
    }]);
    
    setSending(true);
    
    try {
      let messageToSend = userMessage;
      
      if (careerContext) {
        messageToSend = `[CAREER CONTEXT - Resume Builder]
- Target Job: ${careerContext.jobTitle}
- Target Company: ${careerContext.companyName || 'Not specified'}
- Skills from Resume: ${careerContext.skills?.join(', ') || 'Not specified'}
- Professional Summary: ${careerContext.summary || 'Not specified'}
- Experience: ${careerContext.experience?.length || 0} positions

User Question: ${userMessage}`;
      }
      
      if (cvAnalysisContext) {
        messageToSend = `[CV ANALYSIS CONTEXT - Smart CV Analyzer]
- Target Job: ${cvAnalysisContext.jobTitle}
- Target Company: ${cvAnalysisContext.companyName || 'Not specified'}
- Match Percentage: ${cvAnalysisContext.matchPercentage}%
- Matched Skills: ${cvAnalysisContext.matchedSkills?.join(', ') || 'None'}
- Missing Skills: ${cvAnalysisContext.missingSkills?.join(', ') || 'None'}
- Recommendations: ${cvAnalysisContext.recommendations?.slice(0, 2).join('; ') || 'None'}
- Interview Questions: ${cvAnalysisContext.interviewQuestions?.slice(0, 2).join('; ') || 'None'}

User Question: ${userMessage}`;
      }
      
      const response = await chatAPI.sendMessage({
        sessionId: currentSession?._id,
        message: messageToSend,
      });
      
      if (response.data.success) {
        const data = response.data.data;
        
        if (!currentSession) {
          let sessionTitle = userMessage.substring(0, 50);
          if (cvAnalysisContext) {
            sessionTitle = `CV: ${cvAnalysisContext.jobTitle}`;
          } else if (careerContext) {
            sessionTitle = `Plan: ${careerContext.jobTitle}`;
          }
          setCurrentSession({ _id: data.sessionId, title: sessionTitle, updatedAt: new Date() });
          await fetchSessions();
        }
        
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: data.aiMessage.content,
          _id: data.aiMessage._id,
          timestamp: new Date().toISOString()
        }]);
      }
    } catch (error) {
      console.error('Error sending message:', error);
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: 'I apologize, but I encountered an error. Please try again or rephrase your question.',
        _id: Date.now() + 1,
        timestamp: new Date().toISOString(),
        isError: true
      }]);
    } finally {
      setSending(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleFeedback = (messageId, isPositive) => {
    setFeedbackGiven(prev => ({ ...prev, [messageId]: isPositive }));
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
  };

  const getQuickActions = () => {
    if (cvAnalysisContext) {
      return [
        { icon: '📝', label: 'Improve My CV', message: `How can I improve my CV to better match the ${cvAnalysisContext.jobTitle} position?` },
        { icon: '🎯', label: 'Learn Missing Skills', message: `Create a learning plan for: ${cvAnalysisContext.missingSkills?.slice(0, 3).join(', ')}` },
        { icon: '💼', label: 'Interview Prep', message: `What interview questions should I expect for ${cvAnalysisContext.jobTitle}?` },
        { icon: '📈', label: 'Career Roadmap', message: `Create a 6-month career roadmap for becoming a ${cvAnalysisContext.jobTitle}` },
        { icon: '💰', label: 'Salary Range', message: `What is the salary range for ${cvAnalysisContext.jobTitle} with my background?` },
      ];
    } else if (careerContext) {
      return [
        { icon: '🗺️', label: 'Career Roadmap', message: `Create a 6-month career roadmap for becoming a ${careerContext.jobTitle}. Include specific milestones and timelines.` },
        { icon: '📚', label: 'Skills to Learn', message: `What are the top 5 skills I should learn to become a ${careerContext.jobTitle} in 2026?` },
        { icon: '💼', label: 'Interview Prep', message: `What are common interview questions for ${careerContext.jobTitle} positions?` },
        { icon: '🔍', label: 'Job Search', message: `What's the best strategy to find ${careerContext.jobTitle} jobs?` },
        { icon: '💰', label: 'Salary Insights', message: `What is the salary range for ${careerContext.jobTitle} with my experience?` },
      ];
    }
    return [
      { icon: '🗺️', label: 'Career Roadmap', message: 'Create a career roadmap for becoming a software engineer' },
      { icon: '📚', label: 'Skill Development', message: 'What skills should I learn for a data science career?' },
      { icon: '💼', label: 'Interview Tips', message: 'How to prepare for technical interviews?' },
      { icon: '🔍', label: 'Job Search', message: 'Best job search strategies for remote positions' },
    ];
  };

  const quickActions = getQuickActions();
  const contextBadge = cvAnalysisContext ? `📊 ${cvAnalysisContext.matchPercentage}% Match` : careerContext ? `🎯 ${careerContext.jobTitle}` : null;

  // Format message content with markdown-like styling
  const formatMessage = (content) => {
    let formatted = content.replace(/^# (.*$)/gm, '<h1 class="text-lg sm:text-xl font-bold mt-3 mb-2">$1</h1>');
    formatted = formatted.replace(/^## (.*$)/gm, '<h2 class="text-base sm:text-lg font-semibold mt-2 mb-1">$1</h2>');
    formatted = formatted.replace(/^### (.*$)/gm, '<h3 class="text-sm sm:text-base font-semibold mt-2 mb-1">$1</h3>');
    formatted = formatted.replace(/\*\*(.*?)\*\*/g, '<strong class="font-semibold">$1</strong>');
    formatted = formatted.replace(/^• (.*$)/gm, '<li class="ml-4 list-disc">$1</li>');
    formatted = formatted.replace(/^\d+\. (.*$)/gm, '<li class="ml-4 list-decimal">$1</li>');
    formatted = formatted.replace(/\|(.+)\|/g, (match) => {
      const cells = match.split('|').filter(c => c.trim());
      return `<div class="overflow-x-auto my-2"><table class="min-w-full bg-gray-50 rounded-lg border"><table>${cells.map(c => `<td class="px-2 sm:px-3 py-1 sm:py-2 text-xs sm:text-sm border">${c.trim()}</td>`).join('')}</table></table></div>`;
    });
    formatted = formatted.replace(/\n/g, '<br/>');
    return formatted;
  };

  return (
    <div className="h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50/30 flex overflow-hidden">
      
      {/* Sidebar - Responsive drawer */}
      <div className={`fixed inset-y-0 left-0 z-40 w-72 sm:w-80 bg-white/95 backdrop-blur-sm border-r border-slate-200 transform transition-transform duration-300 ease-in-out lg:relative lg:translate-x-0 shadow-xl lg:shadow-none ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        {/* Sidebar Header */}
        <div className="p-4 border-b border-slate-100 bg-gradient-to-r from-indigo-50 to-white">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-r from-indigo-600 to-indigo-500 rounded-xl flex items-center justify-center shadow-md">
                <Bot className="w-4 h-4 text-white" />
              </div>
              <span className="font-semibold text-slate-900">Career Copilot AI</span>
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <button
            onClick={createNewSession}
            className="w-full py-2.5 bg-gradient-to-r from-indigo-600 to-indigo-500 text-white rounded-xl hover:from-indigo-700 hover:to-indigo-600 transition-all duration-300 text-sm font-medium flex items-center justify-center gap-2 shadow-sm hover:shadow-md"
          >
            <Plus className="w-4 h-4" />
            New Conversation
          </button>
        </div>
        
        {/* Sessions List */}
        <div className="p-4 space-y-2 overflow-y-auto h-[calc(100%-120px)]">
          <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-1">
            <Clock className="w-3 h-3" /> Recent Chats
          </h3>
          {loading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="w-6 h-6 text-indigo-500 animate-spin" />
            </div>
          ) : sessions.length > 0 ? (
            sessions.map((session) => (
              <div
                key={session._id}
                className={`group flex items-center justify-between p-3 rounded-xl cursor-pointer transition-all duration-200 ${
                  currentSession?._id === session._id
                    ? 'bg-indigo-50 border border-indigo-200 shadow-sm'
                    : 'hover:bg-slate-50 border border-transparent hover:border-slate-200'
                }`}
                onClick={() => selectSession(session)}
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <MessageSquare className={`w-3.5 h-3.5 flex-shrink-0 ${currentSession?._id === session._id ? 'text-indigo-500' : 'text-slate-400'}`} />
                    <p className="text-sm font-medium text-slate-800 truncate">{session.title}</p>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    {new Date(session.updatedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                  </p>
                </div>
                <button
                  onClick={(e) => { e.stopPropagation(); deleteSession(session._id); }}
                  className="opacity-0 group-hover:opacity-100 p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))
          ) : (
            <div className="text-center py-8">
              <MessageSquare className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <p className="text-sm text-slate-500">No conversations yet</p>
              <p className="text-xs text-slate-400 mt-1">Start a new chat above</p>
            </div>
          )}
        </div>
      </div>

      {/* Overlay for mobile sidebar */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-30 lg:hidden animate-fadeIn"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col overflow-hidden w-full relative">
        {/* Header */}
        <div className="bg-white/80 backdrop-blur-sm border-b border-slate-100 px-3 sm:px-4 py-2.5 sm:py-3 flex items-center justify-between shadow-sm">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-indigo-600 rounded-lg transition-colors active:bg-slate-100"
          >
            <Menu className="w-5 h-5" />
          </button>
          
          <div className="flex-1 flex items-center justify-center gap-2 sm:gap-3">
            <div className="w-7 h-7 sm:w-8 sm:h-8 bg-gradient-to-r from-indigo-600 to-indigo-500 rounded-xl flex items-center justify-center shadow-md">
              <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" />
            </div>
            <div className="text-center">
              <h1 className="text-sm sm:text-base font-semibold text-slate-900">Career Copilot AI</h1>
              <p className="text-[10px] sm:text-xs text-slate-500">Your Intelligent Career Advisor</p>
            </div>
          </div>
          
          {contextBadge && (
            <div className="hidden sm:flex items-center gap-1 text-xs bg-indigo-50 text-indigo-700 px-2.5 py-1.5 rounded-full shadow-sm">
              <Sparkles className="w-3 h-3" />
              <span className="truncate max-w-[120px]">{contextBadge}</span>
            </div>
          )}
          <div className="w-6 sm:w-8 lg:hidden" />
        </div>

        {/* Quick Actions - Horizontal scroll */}
        <div className="bg-white/50 backdrop-blur-sm border-b border-slate-100 px-3 sm:px-4 py-2 sm:py-3 overflow-x-auto">
          <div className="flex gap-2 min-w-max">
            {quickActions.map((action, idx) => (
              <button
                key={idx}
                onClick={() => setInputMessage(action.message)}
                className="group flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 text-[11px] sm:text-xs bg-white text-slate-700 rounded-full border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 transition-all duration-200 whitespace-nowrap shadow-sm hover:shadow-md active:scale-95"
              >
                <span className="text-sm sm:text-base">{action.icon}</span>
                <span className="hidden xs:inline">{action.label}</span>
                <span className="xs:hidden">{action.label.substring(0, 8)}..</span>
                <ChevronRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
              </button>
            ))}
          </div>
        </div>

        {/* Messages Area */}
        <div 
          ref={chatContainerRef}
          onScroll={handleScroll}
          className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-3 sm:space-y-4 scroll-smooth"
        >
          {messages.length === 0 && !loading && !careerContext && !cvAnalysisContext && (
            <div className="flex items-center justify-center h-full min-h-[400px]">
              <div className="text-center max-w-md mx-auto px-4">
                <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-br from-indigo-100 to-indigo-50 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                  <Bot className="w-8 h-8 sm:w-10 sm:h-10 text-indigo-500" />
                </div>
                <h2 className="text-lg sm:text-xl font-bold text-slate-800 mb-2">Welcome to Career Copilot</h2>
                <p className="text-sm sm:text-base text-slate-500">
                  Your AI-powered career advisor. Ask me anything about career paths, skill development, job search strategies, or industry insights.
                </p>
                <div className="mt-6 flex flex-wrap gap-2 justify-center">
                  <button 
                    onClick={() => setInputMessage("What careers are good for creative people?")} 
                    className="px-3 py-1.5 text-xs bg-slate-100 text-slate-700 rounded-full hover:bg-slate-200 active:bg-slate-300 transition-colors"
                  >
                    Creative careers
                  </button>
                  <button 
                    onClick={() => setInputMessage("How to switch from marketing to product management?")} 
                    className="px-3 py-1.5 text-xs bg-slate-100 text-slate-700 rounded-full hover:bg-slate-200 active:bg-slate-300 transition-colors"
                  >
                    Career switch
                  </button>
                  <button 
                    onClick={() => setInputMessage("What skills are in demand for 2026?")} 
                    className="px-3 py-1.5 text-xs bg-slate-100 text-slate-700 rounded-full hover:bg-slate-200 active:bg-slate-300 transition-colors"
                  >
                    Future skills
                  </button>
                </div>
              </div>
            </div>
          )}
          
          {messages.map((msg, idx) => (
            <div
              key={msg._id || idx}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-fadeInUp`}
              style={{ animationDelay: `${Math.min(idx * 50, 500)}ms` }}
            >
              <div className={`max-w-[90%] sm:max-w-[85%] lg:max-w-[70%] ${msg.role === 'user' ? 'order-2' : 'order-1'}`}>
                {msg.role === 'assistant' && (
                  <div className="flex items-center gap-2 mb-1 ml-1">
                    <div className="w-5 h-5 sm:w-6 sm:h-6 bg-gradient-to-r from-indigo-600 to-indigo-500 rounded-lg flex items-center justify-center shadow-sm">
                      <Bot className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-white" />
                    </div>
                    <span className="text-[10px] sm:text-xs font-medium text-indigo-600">Career Copilot</span>
                    {msg.timestamp && (
                      <span className="text-[9px] sm:text-xs text-slate-400">
                        {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    )}
                  </div>
                )}
                
                <div className={`relative group rounded-xl sm:rounded-2xl p-3 sm:p-4 ${
                  msg.role === 'user'
                    ? 'bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-md'
                    : msg.isError
                      ? 'bg-red-50 border border-red-200 text-red-700'
                      : 'bg-white border border-slate-100 text-slate-800 shadow-sm hover:shadow-md transition-shadow'
                }`}>
                  {msg.role === 'assistant' ? (
                    <div 
                      className="text-xs sm:text-sm leading-relaxed prose prose-sm max-w-none break-words"
                      dangerouslySetInnerHTML={{ __html: formatMessage(msg.content) }}
                    />
                  ) : (
                    <p className="text-xs sm:text-sm whitespace-pre-wrap break-words">{msg.content}</p>
                  )}
                  
                  {/* Action buttons for assistant messages */}
                  {msg.role === 'assistant' && !msg.isError && (
                    <div className="absolute -bottom-2 right-2 flex gap-0.5 sm:gap-1 opacity-0 group-hover:opacity-100 transition-opacity bg-white rounded-lg shadow-sm p-0.5 sm:p-1">
                      <button 
                        onClick={() => copyToClipboard(msg.content)} 
                        className="p-1 text-slate-400 hover:text-indigo-600 rounded-md hover:bg-indigo-50 transition-colors active:bg-indigo-100"
                        title="Copy"
                      >
                        <Copy className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                      </button>
                      <button 
                        onClick={() => handleFeedback(msg._id, true)} 
                        className={`p-1 ${feedbackGiven[msg._id] === true ? 'text-green-600' : 'text-slate-400 hover:text-green-600'} rounded-md hover:bg-green-50 transition-colors`}
                        title="Helpful"
                      >
                        <ThumbsUp className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                      </button>
                      <button 
                        onClick={() => handleFeedback(msg._id, false)} 
                        className={`p-1 ${feedbackGiven[msg._id] === false ? 'text-red-600' : 'text-slate-400 hover:text-red-600'} rounded-md hover:bg-red-50 transition-colors`}
                        title="Not helpful"
                      >
                        <ThumbsDown className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
                
                {msg.role === 'user' && (
                  <div className="flex justify-end items-center gap-2 mt-1 mr-1">
                    <span className="text-[9px] sm:text-xs text-slate-400">
                      {msg.timestamp && new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    <div className="w-5 h-5 sm:w-6 sm:h-6 bg-slate-200 rounded-lg flex items-center justify-center">
                      <User className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-slate-600" />
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
          
          {sending && (
            <div className="flex justify-start animate-fadeIn">
              <div className="bg-white border border-slate-100 rounded-xl sm:rounded-2xl p-3 sm:p-4 shadow-sm">
                <div className="flex gap-1.5">
                  <div className="w-2 h-2 sm:w-2.5 sm:h-2.5 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                  <div className="w-2 h-2 sm:w-2.5 sm:h-2.5 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                  <div className="w-2 h-2 sm:w-2.5 sm:h-2.5 bg-indigo-600 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                </div>
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>

        {/* Scroll to Bottom Button */}
        {showScrollButton && (
          <button
            onClick={handleManualScrollToBottom}
            className="fixed bottom-24 right-4 sm:bottom-28 sm:right-6 z-20 p-2 sm:p-2.5 bg-indigo-600 text-white rounded-full shadow-lg hover:bg-indigo-700 transition-all duration-200 hover:scale-110 active:scale-95 animate-fadeIn"
            aria-label="Scroll to bottom"
          >
            <ArrowDown className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        )}

        {/* Input Area */}
        <div className="bg-white/80 backdrop-blur-sm border-t border-slate-100 p-3 sm:p-4">
          <div className="max-w-4xl mx-auto">
            <div className="flex gap-2 sm:gap-3 items-end">
              <div className="flex-1 relative">
                <textarea
                  ref={inputRef}
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyDown={handleKeyPress}
                  placeholder={
                    cvAnalysisContext 
                      ? `Ask about improving your CV for ${cvAnalysisContext.jobTitle}...`
                      : careerContext 
                        ? `Ask about becoming a ${careerContext.jobTitle}...` 
                        : "Ask me anything about your career..."
                  }
                  rows={1}
                  className="w-full px-3 sm:px-4 py-2.5 sm:py-3 pr-10 sm:pr-12 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 resize-none text-xs sm:text-sm bg-white transition-all"
                  disabled={sending}
                  style={{ maxHeight: '100px' }}
                />
              </div>
              <button
                onClick={sendMessage}
                disabled={!inputMessage.trim() || sending}
                className="px-3 sm:px-4 py-2.5 sm:py-3 bg-gradient-to-r from-indigo-600 to-indigo-500 text-white rounded-xl hover:from-indigo-700 hover:to-indigo-600 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm hover:shadow-md active:scale-95"
              >
                {sending ? <Loader2 className="w-4 h-4 sm:w-5 sm:h-5 animate-spin" /> : <Send className="w-4 h-4 sm:w-5 sm:h-5" />}
              </button>
            </div>
            <p className="text-[10px] sm:text-xs text-slate-400 mt-2 sm:mt-3 text-center flex items-center justify-center gap-1 flex-wrap">
              <Sparkles className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
              AI may make mistakes. Verify important information.
              <Zap className="w-2.5 h-2.5 sm:w-3 sm:h-3 ml-0 sm:ml-1" />
              <span className="hidden xs:inline">Powered by advanced AI</span>
            </p>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: scale(0.9); }
          to { opacity: 1; transform: scale(1); }
        }
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-8px); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.2s ease-out;
        }
        .animate-fadeInUp {
          opacity: 0;
          transform: translateY(10px);
          animation: fadeInUp 0.3s ease-out forwards;
        }
        .animate-bounce {
          animation: bounce 0.8s infinite;
        }
        
        /* Custom scrollbar */
        .overflow-y-auto::-webkit-scrollbar {
          width: 6px;
        }
        .overflow-y-auto::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 10px;
        }
        .overflow-y-auto::-webkit-scrollbar-thumb {
          background: #c7d2fe;
          border-radius: 10px;
        }
        .overflow-y-auto::-webkit-scrollbar-thumb:hover {
          background: #818cf8;
        }
        
        /* Extra small devices (phones under 480px) */
        @media (max-width: 480px) {
          .xs\\:inline {
            display: inline;
          }
          .xs\\:hidden {
            display: none;
          }
        }
        
        /* Small devices (480px and up) */
        @media (min-width: 480px) {
          .xs\\:inline {
            display: inline;
          }
          .xs\\:hidden {
            display: none;
          }
        }
        
        /* Improve touch targets on mobile */
        @media (max-width: 640px) {
          button, 
          [onClick],
          .cursor-pointer {
            min-height: 44px;
            min-width: 44px;
          }
          
          textarea {
            font-size: 16px !important;
          }
        }
        
        /* Smooth scrolling for better UX */
        .overflow-y-auto {
          scroll-behavior: smooth;
          -webkit-overflow-scrolling: touch;
        }
        
        /* Ensure tables are responsive */
        .overflow-x-auto {
          overflow-x: auto;
          -webkit-overflow-scrolling: touch;
        }
        
        /* Better text readability */
        .break-words {
          word-wrap: break-word;
          overflow-wrap: break-word;
        }
        
        /* Prevent zoom on input focus in iOS */
        @media (max-width: 768px) {
          input, textarea, select {
            font-size: 16px !important;
          }
        }
        
        /* Prose styles for better markdown rendering */
        .prose {
          color: #1e293b;
        }
        .prose h1 {
          font-size: 1.25rem;
          font-weight: 700;
          margin-top: 1rem;
          margin-bottom: 0.5rem;
        }
        .prose h2 {
          font-size: 1.125rem;
          font-weight: 600;
          margin-top: 0.75rem;
          margin-bottom: 0.5rem;
        }
        .prose h3 {
          font-size: 1rem;
          font-weight: 600;
          margin-top: 0.5rem;
          margin-bottom: 0.25rem;
        }
        .prose p {
          margin-bottom: 0.5rem;
        }
        .prose ul, .prose ol {
          margin-left: 1rem;
          margin-bottom: 0.5rem;
        }
        .prose li {
          margin-bottom: 0.25rem;
        }
        .prose strong {
          font-weight: 600;
          color: #4f46e5;
        }
        .prose table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 0.5rem;
        }
        .prose td, .prose th {
          border: 1px solid #e2e8f0;
          padding: 0.5rem;
        }
      `}</style>
    </div>
  );
};

export default Chat;