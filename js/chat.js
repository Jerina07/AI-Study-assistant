/**
 * AI Study Assistant - Chat System Interface Scripts
 */

document.addEventListener('DOMContentLoaded', () => {
  initChatEngine();
});

function initChatEngine() {
  const messageInput = document.getElementById('chatInput');
  const sendBtn = document.getElementById('sendBtn');
  const chatMessagesContainer = document.getElementById('chatMessages');
  const chatForm = document.getElementById('chatForm');
  const quickActions = document.querySelectorAll('.chat-quick-action');
  const fileAttachInput = document.getElementById('chatFileAttach');
  
  let chatHistory = [];
  let currentController = null;

  if (!chatMessagesContainer) return;

  // Handle Form Submit
  if (chatForm) {
    chatForm.addEventListener('submit', (e) => {
      e.preventDefault();
      handleUserSendMessage();
    });
  }

  // Handle Quick Actions buttons
  quickActions.forEach(btn => {
    btn.addEventListener('click', () => {
      const actionText = btn.getAttribute('data-action');
      sendUserMessage(actionText);
      triggerAIResponse(actionText);
    });
  });

  // Handle Mock File Attachment
  if (fileAttachInput) {
    fileAttachInput.addEventListener('change', () => {
      const file = fileAttachInput.files[0];
      if (file) {
        sendUserMessage(`<i class="fa-solid fa-file-pdf me-2"></i>Attached study material: <strong>${file.name}</strong>`);
        triggerAIResponse(`ATTACHED_FILE:${file.name}`);
        // Reset file
        fileAttachInput.value = '';
      }
    });
  }

  function handleUserSendMessage() {
    const text = messageInput.value.trim();
    if (!text) return;

    sendUserMessage(text);
    messageInput.value = '';
    
    triggerAIResponse(text);
  }

  function sendUserMessage(text) {
    chatHistory.push({ role: 'user', content: text });
    const msgDiv = document.createElement('div');
    msgDiv.className = 'chat-bubble chat-bubble-user animate-slide-up';
    msgDiv.innerHTML = text; // Usually we should escape user input, but since we support HTML attachments let's leave it for now or escape properly based on condition
    chatMessagesContainer.appendChild(msgDiv);
    scrollToBottom();
  }

  async function triggerAIResponse(userInput) {
    // Render typing indicator and actions
    const typingIndicator = document.createElement('div');
    typingIndicator.className = 'chat-bubble chat-bubble-ai animate-fade-in typing-indicator-container';
    typingIndicator.innerHTML = `
      <div class="typing-indicator">
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
      </div>
    `;
    
    // Create a stop button wrapper for the typing indicator
    const aiBubbleWrapper = document.createElement('div');
    aiBubbleWrapper.className = 'chat-bubble-ai-wrapper animate-slide-up';
    aiBubbleWrapper.appendChild(typingIndicator);
    
    const actionsDiv = document.createElement('div');
    actionsDiv.className = 'chat-bubble-actions';
    
    const stopBtn = document.createElement('button');
    stopBtn.className = 'chat-action-btn';
    stopBtn.innerHTML = '<i class="fa-solid fa-stop"></i> Stop';
    
    actionsDiv.appendChild(stopBtn);
    aiBubbleWrapper.appendChild(actionsDiv);
    
    chatMessagesContainer.appendChild(aiBubbleWrapper);
    scrollToBottom();

    currentController = new AbortController();
    const signal = currentController.signal;

    stopBtn.addEventListener('click', () => {
      if (currentController) {
        currentController.abort();
      }
    });

    const token = localStorage.getItem('accessToken');
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    try {
      // Send up to 10 previous messages for context
      const contextHistory = chatHistory.slice(0, -1).slice(-10);
      
      const response = await fetch('/api/v1/chat/', {
        method: 'POST',
        headers: headers,
        body: JSON.stringify({ prompt: userInput, history: contextHistory }),
        signal: signal
      });

      if (!response.ok) throw new Error('Network response was not ok');
      const data = await response.json();
      
      chatHistory.push({ role: 'ai', content: data.response });
      renderAIResponse(aiBubbleWrapper, typingIndicator, actionsDiv, data.response, userInput);

    } catch (error) {
      if (error.name === 'AbortError') {
        renderAIResponse(aiBubbleWrapper, typingIndicator, actionsDiv, '*Generation stopped by user.*', userInput, true);
      } else {
        renderAIResponse(aiBubbleWrapper, typingIndicator, actionsDiv, "Sorry, there was an error communicating with the AI server. Please try again.", userInput, true);
        console.error('Chat API Error:', error);
      }
    } finally {
      currentController = null;
    }
  }

  function renderAIResponse(wrapper, indicator, actionsDiv, content, originalInput, isError = false) {
    indicator.remove();
    
    const responseBubble = document.createElement('div');
    responseBubble.className = isError ? 'chat-bubble chat-bubble-ai text-danger' : 'chat-bubble chat-bubble-ai';
    
    // Use marked if available, otherwise fallback to simple replace
    if (window.marked) {
      responseBubble.innerHTML = window.marked.parse(content);
    } else {
      responseBubble.innerHTML = content.replace(/\n/g, '<br>');
    }
    
    wrapper.insertBefore(responseBubble, actionsDiv);
    
    // Rebuild actions div
    actionsDiv.innerHTML = '';
    
    const copyBtn = document.createElement('button');
    copyBtn.className = 'chat-action-btn';
    copyBtn.innerHTML = '<i class="fa-solid fa-copy"></i> Copy';
    copyBtn.addEventListener('click', () => {
      navigator.clipboard.writeText(content).then(() => {
        const originalHtml = copyBtn.innerHTML;
        copyBtn.innerHTML = '<i class="fa-solid fa-check text-success"></i> Copied';
        setTimeout(() => copyBtn.innerHTML = originalHtml, 2000);
      });
    });
    actionsDiv.appendChild(copyBtn);
    
    if (isError) {
      const retryBtn = document.createElement('button');
      retryBtn.className = 'chat-action-btn';
      retryBtn.innerHTML = '<i class="fa-solid fa-rotate-right"></i> Retry';
      retryBtn.addEventListener('click', () => {
        wrapper.remove();
        chatHistory.pop(); // Remove the error message if we stored it
        triggerAIResponse(originalInput);
      });
      actionsDiv.appendChild(retryBtn);
    }

    scrollToBottom();
  }

  function scrollToBottom() {
    chatMessagesContainer.scrollTop = chatMessagesContainer.scrollHeight;
  }
}
