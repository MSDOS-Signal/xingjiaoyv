// AI 聊天配置
const API_CONFIG = {
  baseUrl: 'https://api-inference.modelscope.cn/v1',
  apiKey: 'ms-e2dcd9b4-86eb-4c7e-978c-800c329be4a8', // ModelScope Token
  model: 'ZhipuAI/GLM-5'
};

// 系统提示词
const SYSTEM_PROMPT = `你是一位专业的性教育专家，专门为青少年提供科学、健康、私密的性教育咨询服务。你的特点是：
1. 专业严谨：基于科学知识回答问题
2. 温和友善：用易于理解的语言，避免说教
3. 尊重隐私：理解青少年的顾虑，给予充分的尊重
4. 积极正向：引导建立健康的性观念和行为习惯
5. 适合年龄：根据问题调整表达方式，确保内容适合青少年理解

请注意：
- 只回答与性教育、青春期发育、情感健康相关的问题
- 遇到紧急情况（如性侵犯、自残等）建议立即寻求专业帮助
- 保持客观、科学、非评判性的态度`;

// 聊天历史
let chatHistory = [
  { role: 'system', content: SYSTEM_PROMPT }
];

// 发送消息
async function sendMessage() {
  const input = document.getElementById('chatInput');
  const messagesContainer = document.getElementById('chatMessages');
  const message = input.value.trim();
  
  if (!message) return;
  
  // 添加用户消息到界面
  addUserMessage(message);
  input.value = '';
  
  // 添加到聊天历史
  chatHistory.push({ role: 'user', content: message });
  
  // 显示 AI 正在思考的提示
  const thinkingMessage = addAIMessageWithReasoning();
  
  try {
    // 调用 API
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
    
    // 处理流式响应
    const reader = response.body.getReader();
    const decoder = new TextDecoder('utf-8');
    
    let reasoningContent = '';
    let answerContent = '';
    let doneReasoning = false;
    
    // 移除思考提示
    if (thinkingMessage) {
      thinkingMessage.remove();
    }
    
    // 创建 AI 消息元素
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
              
              // 处理推理内容
              if (delta.reasoning_content && delta.reasoning_content !== '') {
                reasoningContent += delta.reasoning_content;
                if (!doneReasoning) {
                  updateAIMessage(aiMessageDiv, reasoningContent, answerContent, true);
                }
              }
              
              // 处理回答内容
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
    
    // 添加 AI 回复到聊天历史
    chatHistory.push({ role: 'assistant', content: answerContent });
    
  } catch (error) {
    console.error('Error:', error);
    
    // 移除思考提示
    if (thinkingMessage) {
      thinkingMessage.remove();
    }
    
    // 显示错误消息
    addErrorMessage('抱歉，连接出现问题，请稍后再试。');
  }
}

// 添加用户消息到界面
function addUserMessage(content) {
  const messagesContainer = document.getElementById('chatMessages');
  const messageDiv = document.createElement('div');
  messageDiv.className = 'message message-user';
  messageDiv.innerHTML = `
    <div class="flex items-start justify-end">
      <div class="text-right">
        <p class="font-semibold mb-1">你</p>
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

// 创建 AI 消息元素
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

// 更新 AI 消息内容（支持逐字显示）
function updateAIMessage(messageDiv, reasoning, answer, isReasoning) {
  const contentDiv = messageDiv.querySelector('.message-content');
  let html = '';
  
  if (reasoning && isReasoning) {
    html += `<div class="reasoning-content mb-3"><p>${escapeHtml(reasoning)}</p></div>`;
  }
  
  if (answer) {
    // 将换行符转换为<br>
    const formattedAnswer = answer.replace(/\n/g, '<br>');
    html += `<p>${formattedAnswer}</p>`;
  }
  
  contentDiv.innerHTML = html;
  scrollToBottom();
}

// 添加带推理过程的 AI 消息（思考中状态）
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

// 添加错误消息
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

// 滚动到底部
function scrollToBottom() {
  const messagesContainer = document.getElementById('chatMessages');
  messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

// HTML 转义（防止 XSS）
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
