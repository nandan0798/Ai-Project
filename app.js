let selectedFile = null;

document.addEventListener('DOMContentLoaded', () => {

  // UPLOAD BOXES
  document.querySelectorAll('.image, .pdf, .data').forEach(box => {

    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.style.cssText = `
      position:absolute;
      width:100%;
      height:100%;
      opacity:0;
      cursor:pointer;
      z-index:5;
      top:0;
      left:0;
    `;

    if (box.classList.contains('image')) fileInput.accept = 'image/*';
    else if (box.classList.contains('pdf')) fileInput.accept = '.pdf';
    else fileInput.accept = '.xlsx,.xls,.csv';

    box.appendChild(fileInput);

    fileInput.addEventListener('change', (e) => {
      if (e.target.files[0]) {
        selectedFile = e.target.files[0];
        box.querySelector('p').textContent = selectedFile.name;
        console.log('✅ File selected:', selectedFile.name);

       showBadge(selectedFile);
      }
    });
  });

  // PLUS BUTTON
  document.querySelector('.plus-container').addEventListener('click', () => {
    const tempInput = document.createElement('input');
    tempInput.type = 'file';
    tempInput.accept = 'image/*,.pdf,.xlsx,.xls,.csv';
    tempInput.style.display = 'none';

    tempInput.onchange = (e) => {
      if (e.target.files[0]) {
        selectedFile = e.target.files[0];
        console.log('✅ Plus file selected:', selectedFile.name);
        showBadge(selectedFile);
      }
      tempInput.remove();
    };

    document.body.appendChild(tempInput);
    tempInput.click();
  });

  document.getElementById('sendButton').onclick = sendToAPI;
  document.getElementById('queryInput').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') sendToAPI();
  });

});

function showBadge(file) {
  const badge = document.getElementById('fileBadge');
  badge.innerHTML = '';

  // preview
  if (file.type.startsWith('image/')) {
    const img = document.createElement('img');
    img.src = URL.createObjectURL(file);
    badge.appendChild(img);
  } 
  else if (file.type === 'application/pdf') {
    const icon = document.createElement('i');
    icon.className = 'bi bi-filetype-pdf';
    badge.appendChild(icon);
  } 
  else {
    const icon = document.createElement('i');
    icon.className = 'bi bi-file-spreadsheet-fill';
    badge.appendChild(icon);
  }

  // file name
  const nameSpan = document.createElement('span');
  nameSpan.className = 'file-name';
  nameSpan.textContent = file.name;
  badge.appendChild(nameSpan);

  // ❌ cancel button
  const removeBtn = document.createElement('span');
  removeBtn.className = 'file-remove';
  removeBtn.innerHTML = '&times;';

  removeBtn.onclick = () => {
    selectedFile = null;
    badge.innerHTML = '';
    badge.style.display = 'none';
  };

  badge.appendChild(removeBtn);

  badge.style.display = 'flex';
}

  badge.appendChild(nameSpan);
  badge.style.display = 'flex';


function clearBadge() {
  const badge = document.getElementById('fileBadge');
  badge.textContent = '';
  badge.style.display = 'none';
}

function addMessage(content, sender) {
  const chat = document.getElementById('chatContainer');

  const msg = document.createElement('div');
  msg.classList.add('message', sender);
  msg.innerText = content;

  chat.appendChild(msg);
  chat.scrollTop = chat.scrollHeight;

  return msg;
}

async function sendToAPI() {
  const input = document.getElementById('queryInput');
  const btn = document.getElementById('sendButton');
  const query = input.value.trim();

  
if (selectedFile && !query) {
  alert('Please provide the info');
  return;
}

if (query && !selectedFile) {
  alert('Please upload the document');
  return;
}


  // show user message
  addMessage(query || selectedFile.name, 'user');

  
  input.value = '';

  const loadingMsg = addMessage('Thinking...', 'ai');

  const origIcon = btn.innerHTML;
  btn.innerHTML = '<i class="bi bi-hourglass-split"></i>';
  btn.disabled = true;

  try {
    const formData = new FormData();
    formData.append('query', query || 'Analyze this file');
    if (selectedFile) formData.append('file', selectedFile);

    const res = await fetch('https://denisha-somber-ewa.ngrok-free.dev/askQuestions', {
      method: 'POST',
      body: formData
    });

    const result = await res.json();

    loadingMsg.innerText =
      result.status === 'success'
        ? result.answer
        : 'Error: ' + result.answer;

  } catch (e) {
    loadingMsg.innerText = 'Network error: ' + e.message;

  } finally {
    btn.innerHTML = origIcon;
    btn.disabled = false;
    selectedFile = null;
    clearBadge();
  }
}
