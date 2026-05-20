// backend/controllers/chatController.js
const ChatSession = require('../models/ChatSession');
const ChatMessage = require('../models/ChatMessage');
const User = require('../models/User');
const { generateChatResponse } = require('../services/geminiService');

// Get all chat sessions for a user
const getSessions = async (req, res) => {
  try {
    const sessions = await ChatSession.find({ userId: req.user.id })
      .sort({ updatedAt: -1 });
    
    res.status(200).json({
      success: true,
      data: sessions,
    });
  } catch (error) {
    console.error('Get sessions error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get chat sessions',
      error: error.message,
    });
  }
};

// Create a new chat session
const createSession = async (req, res) => {
  try {
    const { title } = req.body;
    
    const session = await ChatSession.create({
      userId: req.user.id,
      title: title || 'New Conversation',
    });
    
    res.status(201).json({
      success: true,
      data: session,
    });
  } catch (error) {
    console.error('Create session error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create chat session',
      error: error.message,
    });
  }
};

// Get messages for a session
const getMessages = async (req, res) => {
  try {
    const { sessionId } = req.params;
    
    const session = await ChatSession.findOne({ _id: sessionId, userId: req.user.id });
    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found',
      });
    }
    
    const messages = await ChatMessage.find({ sessionId }).sort({ createdAt: 1 });
    
    res.status(200).json({
      success: true,
      data: messages,
    });
  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get messages',
      error: error.message,
    });
  }
};


// Send a message and get AI response (with conversational guidance)
const sendMessage = async (req, res) => {
  try {
    const { sessionId, message } = req.body;
    
    if (!message) {
      return res.status(400).json({
        success: false,
        message: 'Message is required',
      });
    }
    
    let session;
    
    // Create new session if no sessionId provided
    if (!sessionId) {
      session = await ChatSession.create({
        userId: req.user.id,
        title: message.substring(0, 50) + (message.length > 50 ? '...' : ''),
      });
    } else {
      session = await ChatSession.findOne({ _id: sessionId, userId: req.user.id });
      if (!session) {
        return res.status(404).json({
          success: false,
          message: 'Session not found',
        });
      }
    }
    
    // Save user message
    const userMessage = await ChatMessage.create({
      sessionId: session._id,
      userId: req.user.id,
      role: 'user',
      content: message,
    });
    
    // Get previous messages for context (last 10 messages, oldest first)
    const previousMessages = await ChatMessage.find({ sessionId: session._id })
      .sort({ createdAt: 1 })  // ascending order (oldest first)
      .limit(10);
    
    // Get user profile context (important for CV detection)
    const user = await User.findById(req.user.id);
    const userContext = {
      userId: req.user.id,        // ✅ needed for conversation state tracking
      name: user.name,
      hasCV: !!user.cvUrl,
      cvAnalyzed: user.cvAnalyzed,
      cvSkills: user.cvSkills || [],
      profile: user.profile || {},
      goalJob: user.profile?.goalJob || null,
      experienceLevel: user.profile?.experienceLevel || null,
    };
    
    // Generate AI response using enhanced conversational logic
    const aiResponseText = await generateChatResponse(
      message, 
      previousMessages,   // now sorted oldest->newest
      userContext
    );
    
    // Save AI response
    const aiMessage = await ChatMessage.create({
      sessionId: session._id,
      userId: req.user.id,
      role: 'assistant',
      content: aiResponseText,
    });
    
    // Update session timestamp and title if needed
    session.updatedAt = Date.now();
    if (session.title === 'New Conversation' && message.length > 0) {
      session.title = message.substring(0, 40) + (message.length > 40 ? '...' : '');
    }
    await session.save();
    
    res.status(200).json({
      success: true,
      data: {
        sessionId: session._id,
        userMessage,
        aiMessage,
      },
    });
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send message',
      error: error.message,
    });
  }
};


// Delete a chat session
const deleteSession = async (req, res) => {
  try {
    const { sessionId } = req.params;
    
    const session = await ChatSession.findOneAndDelete({ _id: sessionId, userId: req.user.id });
    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found',
      });
    }
    
    // Delete all messages in the session
    await ChatMessage.deleteMany({ sessionId });
    
    res.status(200).json({
      success: true,
      message: 'Session deleted successfully',
    });
  } catch (error) {
    console.error('Delete session error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete session',
      error: error.message,
    });
  }
};

module.exports = {
  getSessions,
  createSession,
  getMessages,
  sendMessage,
  deleteSession,
};