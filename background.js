// Initialize storage when extension is installed
chrome.runtime.onInstalled.addListener(() => {
    chrome.storage.local.set({ isRecording: false, steps: [] });
  });
  
  // Listen for messages from content script
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.action === 'addStep') {
      chrome.storage.local.get(['steps'], (result) => {
        const steps = result.steps || [];
        steps.push(message.step);
        chrome.storage.local.set({ steps: steps });
      });
    }
  });