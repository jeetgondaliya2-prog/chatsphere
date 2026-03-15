
const socket = io();


const joinScreen      = document.getElementById('join-screen');
const chatScreen      = document.getElementById('chat-screen');
const usernameInput   = document.getElementById('username-input');
const joinBtn         = document.getElementById('join-btn');
const messagesArea    = document.getElementById('messages-area');
const messageInput    = document.getElementById('message-input');
const sendBtn         = document.getElementById('send-btn');
const userCountText   = document.getElementById('user-count-text');
const currentUserLabel = document.getElementById('current-user-label');
const leaveBtn         = document.getElementById('leave-btn');

let myUsername = '';
function joinChat() {
  const name = usernameInput.value.trim();
  if (name.length < 2) {
    shakeInput(usernameInput);
    return;
  }

  myUsername = name;


  socket.emit('user_join', myUsername);

  currentUserLabel.textContent = `👤 ${myUsername}`;


  joinScreen.classList.add('hidden');
  chatScreen.classList.remove('hidden');

  messageInput.focus();
}


joinBtn.addEventListener('click', joinChat);


usernameInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') joinChat();
});



function sendMessage() {
  const text = messageInput.value.trim();
  if (!text) return; 


  socket.emit('send_message', {
    username: myUsername,
    message: text,
  });

  messageInput.value = '';
  messageInput.focus();
}
sendBtn.addEventListener('click', sendMessage);

messageInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    sendMessage();
  }
});



leaveBtn.addEventListener('click', () => {
  socket.disconnect();
  location.reload();
});

socket.on('receive_message', (data) => {
  const { username, message, timestamp, socketId } = data;

  
  const isOwn = (username === myUsername);

  const wrapper = document.createElement('div');
  wrapper.classList.add('message-wrapper', isOwn ? 'own' : 'other');

 
  const meta = document.createElement('div');
  meta.classList.add('message-meta');
  meta.textContent = isOwn ? 'You' : username;

 
  const bubble = document.createElement('div');
  bubble.classList.add('message-bubble');
  bubble.textContent = message;

  const time = document.createElement('div');
  time.classList.add('message-time');
  time.textContent = timestamp;


  wrapper.appendChild(meta);
  wrapper.appendChild(bubble);
  wrapper.appendChild(time);
  messagesArea.appendChild(wrapper);


  scrollToBottom();
});


socket.on('notification', (data) => {
  const { message } = data;

  const note = document.createElement('div');
  note.classList.add('notification');
  note.innerHTML = `<span>${message}</span>`;
  messagesArea.appendChild(note);

  scrollToBottom();
});

socket.on('user_count', (count) => {
  userCountText.textContent = `${count} online`;
});




function scrollToBottom() {
  messagesArea.scrollTop = messagesArea.scrollHeight;
}

/**
 * Add a shake animation to an input to signal invalid input.
 * @param {HTMLElement} el - The input element to shake.
 */
function shakeInput(el) {
  el.style.animation = 'none';

  
  el.style.border = '1px solid #ff6b6b';
  el.style.boxShadow = '0 0 0 3px rgba(255, 107, 107, 0.3)';

  setTimeout(() => {
    el.style.border = '';
    el.style.boxShadow = '';
  }, 800);

  el.focus();
}
