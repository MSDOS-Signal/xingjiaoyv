// AI 聊天配置
const API_CONFIG = {
  baseUrl: 'https://api-inference.modelscope.cn/v1',
  apiKey: 'ms-e2dcd9b4-86eb-4c7e-978c-800c329be4a8', // ModelScope Token
  model: 'ZhipuAI/GLM-5'
};

const SYSTEM_PROMPT = `你是一位专业的性教育专家，专门为家长提供家庭性教育咨询。你的特点是：
1. 温和友善：理解家长的顾虑和困难
2. 实用导向：提供具体可操作的建议和方法
3. 专业严谨：基于儿童发展心理学和性教育理论
4. 文化敏感：尊重不同家庭的价值观和文化背景
5. 年龄适配：根据孩子年龄提供针对性建议

请专注于：
- 如何与孩子沟通性教育话题
- 回答孩子关于性的疑问
- 处理孩子成长过程中的相关问题
- 提供适合不同年龄段的性教育方法
- 帮助家长建立正确的性教育观念`;

let chatHistory = [
  { role: 'system', content: SYSTEM_PROMPT }
];

async function sendMessage() {
  const input = document.getElementById('chatInput');
  const messagesContainer = document.getElementById('chatMessages');
  const message = input.value.trim();
  
  if (!message) return;
  
  addUserMessage(message);
  input.value = '';
  chatHistory.push({ role: 'user', content: message });
  
  const thinkingMessage = addAIMessageWithReasoning();
  
  try {
    const response = await fetch(`${API_CONFIG.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_CONFIG.apiKey}`
      },
      body: JSON.stringify({
        model: API_CONFIG.model,
        messages: chatHistory,
        stream: true
      })
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const reader = response.body.getReader();
    const decoder = new TextDecoder('utf-8');
    
    let reasoningContent = '';
    let answerContent = '';
    let doneReasoning = false;
    
    if (thinkingMessage) {
      thinkingMessage.remove();
    }
    
    const aiMessageDiv = createAIMessageElement();
    messagesContainer.appendChild(aiMessageDiv);
    scrollToBottom();
    
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      
      const chunk = decoder.decode(value, { stream: true });
      const lines = chunk.split('\n');
      
      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const data = line.slice(6);
          if (data === '[DONE]') continue;
          
          try {
            const parsed = JSON.parse(data);
            if (parsed.choices && parsed.choices[0]) {
              const delta = parsed.choices[0].delta;
              
              if (delta.reasoning_content && delta.reasoning_content !== '') {
                reasoningContent += delta.reasoning_content;
                if (!doneReasoning) {
                  updateAIMessage(aiMessageDiv, reasoningContent, answerContent, true);
                }
              }
              
              if (delta.content && delta.content !== '') {
                if (!doneReasoning) {
                  doneReasoning = true;
                }
                answerContent += delta.content;
                updateAIMessage(aiMessageDiv, reasoningContent, answerContent, false);
              }
            }
          } catch (e) {
            // 跳过无法解析的行
          }
        }
      }
    }
    
    chatHistory.push({ role: 'assistant', content: answerContent });
    
  } catch (error) {
    console.error('Error:', error);
    if (thinkingMessage) {
      thinkingMessage.remove();
    }
    addErrorMessage('抱歉，连接出现问题，请稍后再试。');
  }
}

function addUserMessage(content) {
  const messagesContainer = document.getElementById('chatMessages');
  const messageDiv = document.createElement('div');
  messageDiv.className = 'message message-user';
  messageDiv.innerHTML = `
    <div class="flex items-start justify-end">
      <div class="text-right">
        <p class="font-semibold mb-1">您</p>
        <p>${escapeHtml(content)}</p>
      </div>
      <div class="w-8 h-8 rounded-full bg-purple-600 flex items-center justify-center ml-3 flex-shrink-0">
        <i class="fa fa-user text-white"></i>
      </div>
    </div>
  `;
  messagesContainer.appendChild(messageDiv);
  scrollToBottom();
}

function createAIMessageElement() {
  const messagesContainer = document.getElementById('chatMessages');
  const messageDiv = document.createElement('div');
  messageDiv.className = 'message message-ai';
  messageDiv.innerHTML = `
    <div class="flex items-start">
      <div class="w-8 h-8 rounded-full bg-primary flex items-center justify-center mr-3 flex-shrink-0">
        <i class="fa fa-user-md text-white"></i>
      </div>
      <div class="flex-1">
        <p class="font-semibold mb-1">AI 性教育专家</p>
        <div class="message-content"></div>
      </div>
    </div>
  `;
  messagesContainer.appendChild(messageDiv);
  return messageDiv;
}

function updateAIMessage(messageDiv, reasoning, answer, isReasoning) {
  const contentDiv = messageDiv.querySelector('.message-content');
  let html = '';
  
  if (reasoning && isReasoning) {
    html += `<div class="reasoning-content mb-3"><p>${escapeHtml(reasoning)}</p></div>`;
  }
  
  if (answer) {
    const formattedAnswer = answer.replace(/\n/g, '<br>');
    html += `<p>${formattedAnswer}</p>`;
  }
  
  contentDiv.innerHTML = html;
  scrollToBottom();
}

function addAIMessageWithReasoning() {
  const messagesContainer = document.getElementById('chatMessages');
  const messageDiv = document.createElement('div');
  messageDiv.className = 'message message-ai';
  messageDiv.innerHTML = `
    <div class="flex items-start">
      <div class="w-8 h-8 rounded-full bg-primary flex items-center justify-center mr-3 flex-shrink-0">
        <i class="fa fa-user-md text-white"></i>
      </div>
      <div>
        <p class="font-semibold mb-1">AI 性教育专家</p>
        <div class="typing-indicator">
          <span></span>
          <span></span>
          <span></span>
        </div>
      </div>
    </div>
  `;
  messagesContainer.appendChild(messageDiv);
  return messageDiv;
}

function addErrorMessage(content) {
  const messagesContainer = document.getElementById('chatMessages');
  const messageDiv = document.createElement('div');
  messageDiv.className = 'message message-ai';
  messageDiv.innerHTML = `
    <div class="flex items-start">
      <div class="w-8 h-8 rounded-full bg-red-500 flex items-center justify-center mr-3 flex-shrink-0">
        <i class="fa fa-exclamation-triangle text-white"></i>
      </div>
      <div>
        <p class="font-semibold mb-1 text-red-600">系统提示</p>
        <p class="text-red-600">${content}</p>
      </div>
    </div>
  `;
  messagesContainer.appendChild(messageDiv);
  scrollToBottom();
}

function scrollToBottom() {
  const messagesContainer = document.getElementById('chatMessages');
  messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
