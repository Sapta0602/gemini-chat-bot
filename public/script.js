const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');
 
// The backend is stateless, so we manage conversation history on the client.
const chatHistory = [];
 
form.addEventListener('submit', async function (e) {
  e.preventDefault();
 
  const userMessage = input.value.trim();
  if (!userMessage) return;
 
  appendMessage('user', userMessage);
  // Add user message to history for context
  chatHistory.push({ role: 'user', content: userMessage });
  input.value = '';
 
  // Show a temporary "Thinking..." bot message and get a reference to it
  const thinkingMessage = appendMessage('bot', 'Gemini is thinking...');
 
  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      // Send the chat history to the backend
      body: JSON.stringify({ messages: chatHistory }),
    });
 
    const data = await response.json();
 
    if (!response.ok) {
      // Use the error message from the backend if available, otherwise use a default
      throw new Error(data.error || 'Failed to get response from server.');
    }
 
    if (data && data.result) {
      // Use 'marked' to parse Markdown to HTML for rich formatting
      thinkingMessage.innerHTML = marked.parse(data.result);

      // Add AI response to history for future context
      // Per the Gemini API, the model's role is 'model' 
      chatHistory.push({ role: 'model', content: data.result }); 
    } 
    else {
      // Handle cases where the response is ok, but there's no result
      thinkingMessage.textContent = 'Sorry, no response received.';
    }
  } catch (error) { 
    // Now this will correctly update the "Thinking..." message with the error
    thinkingMessage.textContent = 'Error: ' + error.message;
  } 
});

function appendMessage(sender, text) {
  const msg = document.createElement('div');
  msg.classList.add('message', sender);
  msg.textContent = text;
  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
  // Return the created element so it can be updated later
  return msg;
}
