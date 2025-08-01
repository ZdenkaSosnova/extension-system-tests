// DOM Elements
const startButton = document.getElementById('startRecording');
const stopButton = document.getElementById('stopRecording');
const exportButton = document.getElementById('exportRecording');
const statusDiv = document.getElementById('status');

// Check recording state when popup opens
document.addEventListener('DOMContentLoaded', () => {
  chrome.storage.local.get(['isRecording', 'steps'], (result) => {
    if (result.isRecording) {
      startButton.disabled = true;
      stopButton.disabled = false;
      document.body.classList.add('recording');
      statusDiv.textContent = 'Recording in progress...';
    }
    
    if (result.steps && result.steps.length > 0) {
      exportButton.disabled = false;
      statusDiv.textContent += ` (${result.steps.length} steps recorded)`;
    }
  });
});

// Start recording
startButton.addEventListener('click', () => {
  chrome.storage.local.set({ isRecording: true, steps: [] });
  
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    chrome.tabs.sendMessage(tabs[0].id, { action: 'startRecording' });
  });
  
  startButton.disabled = true;
  stopButton.disabled = false;
  document.body.classList.add('recording');
  statusDiv.textContent = 'Recording started...';
});

// Stop recording
stopButton.addEventListener('click', () => {
  chrome.storage.local.set({ isRecording: false });
  
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    chrome.tabs.sendMessage(tabs[0].id, { action: 'stopRecording' });
  });
  
  startButton.disabled = false;
  stopButton.disabled = true;
  document.body.classList.remove('recording');
  
  // Get the latest number of steps
  chrome.storage.local.get(['steps'], (result) => {
    const count = result.steps ? result.steps.length : 0;
    statusDiv.textContent = `Recording stopped. ${count} steps recorded.`;
    
    if (count > 0) {
      exportButton.disabled = false;
    }
  });
});

// Export recording
exportButton.addEventListener('click', () => {
  chrome.storage.local.get(['steps'], (result) => {
    if (!result.steps || result.steps.length === 0) {
      statusDiv.textContent = 'No steps to export';
      return;
    }
    
    const blob = new Blob([JSON.stringify(result.steps, null, 2)], 
                          { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'recording.json';
    a.click();
    URL.revokeObjectURL(url);
    
    statusDiv.textContent = 'Recording exported';
  });
});