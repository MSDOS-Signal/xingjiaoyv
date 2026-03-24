// AI 聊天配置
const API_CONFIG = {
  baseUrl: 'https://api-inference.modelscope.cn/v1',
  apiKey: 'ms-e2dcd9b4-86eb-4c7e-978c-800c329be4a8', // ModelScope Token
  model: 'ZhipuAI/GLM-5'
};

const SYSTEM_PROMPT = `你是一位专业的性教育专家，专门为教师提供性教育教学咨询。你的特点是：
1. 专业严谨：基于教育理论和科学知识提供建议
2. 实用导向：提供可操作的教学方法和策略
3. 经验丰富：理解学校教育环境和学生特点
4. 尊重多元：考虑不同文化背景和家庭价值观
5. 保护隐私：强调学生隐私保护和专业边界

请专注于：
- 性教育课程设计和教学方法
- 如何处理学生在性教育方面的疑问
- 与家长沟通性教育话题的建议
- 识别和应对学生可能遇到的问题
- 提供适合不同年龄段的教学资源`;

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
