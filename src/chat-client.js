// src/chat-client.js
document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.getElementById('chat-toggle');
  const panel = document.getElementById('chat-panel');
  const closeBtn = document.getElementById('chat-close');
  const form = document.getElementById('chat-form');
  const input = document.getElementById('chat-input');
  const messages = document.getElementById('chat-messages');
  const status = document.getElementById('chat-status');

  toggle.addEventListener('click', () => {
    panel.classList.toggle('hidden');
  });
  closeBtn.addEventListener('click', () => panel.classList.add('hidden'));

  function appendMessage(text, who='assistant') {
    const el = document.createElement('div');
    el.className = `msg ${who}`;
    el.textContent = text;
    messages.appendChild(el);
    messages.scrollTop = messages.scrollHeight;
  }

  async function sendMessageToServer(message) {
    status.textContent = 'Sending...';
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message })
      });
      if (!res.ok) {
        const err = await res.json().catch(()=>({error:'unknown'}));
        status.textContent = `Error: ${err?.error || 'server error'}`;
        return null;
      }
      const result = await res.json();
      status.textContent = '';
      return result;
    } catch (e) {
      console.error(e);
      status.textContent = 'Network error';
      return null;
    }
  }

  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    appendMessage(text, 'user');
    input.value = '';
    appendMessage('Typing...', 'assistant');
    // call serverless function
    const serverResp = await sendMessageToServer(text);
    // remove temporary "Typing..." message
    const last = messages.querySelector('.msg.assistant:last-child');
    if (last && last.textContent === 'Typing...') last.remove();

    if (!serverResp) {
      appendMessage('Sorry, something went wrong. Please try again later.', 'assistant');
      return;
    }
    // Adjust this depending on your server response format:
    // We expect serverResp.result to contain Flowise's response (adapt if necessary)
    let assistantText = '';

    try {
      // If Flowise returns { reply: "...", sources: [] } or similar:
      if (serverResp.result?.reply) {
        assistantText = serverResp.result.reply;
      } else if (serverResp.result?.message) {
        assistantText = serverResp.result.message;
      } else {
        // fallback: stringify the result
        assistantText = JSON.stringify(serverResp.result);
      }
    } catch (e) {
      assistantText = 'Error parsing assistant response.';
    }
    appendMessage(assistantText, 'assistant');
  });
});
