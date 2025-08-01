let isRecording = false;
// Check if we're already recording
chrome.storage.local.get(['isRecording'], (result) => {
  isRecording = result.isRecording === true;
  if (isRecording) {
    setupRecording();
    // Record initial navigation
    recordStep({
      type: 'navigation',
      url: window.location.href,
      timestamp: Date.now()
    });
  }
});

// Listen for messages from popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'startRecording') {
    isRecording = true;
    setupRecording();
    // Record navigation
    recordStep({
      type: 'navigation',
      url: window.location.href,
      timestamp: Date.now()
    });
  }
  else if (message.action === 'stopRecording') {
    isRecording = false;
    removeRecording();
  }
});

// Record a step
function recordStep(step) {
  chrome.runtime.sendMessage({
    action: 'addStep',
    step: step
  });
}

// Get the HTML of the element with its parent context
function getParentContext(element, levels) {
  let current = element;
  // Go up to the specified number of levels
  for (let i = 0; i < levels; i++) {
    if (current.parentElement) {
      current = current.parentElement;
    } else {
      break;
    }
  }
  // Return the HTML of the highest parent we reached
  return current.outerHTML;
}

// Handle clicks
function handleClick(event) {
  if (!isRecording) return;
  const element = event.target;
  recordStep({
    type: 'click',
    selector: getSimpleSelector(element),
    tagName: element.tagName.toLowerCase(),
    text: element.textContent ? element.textContent.trim().substring(0, 50) : '',
    timestamp: Date.now(),
    html: getParentContext(element, 3)
  });
}

// Handle input changes
function handleInput(event) {
  if (!isRecording) return;
  const element = event.target;
  const value = element.type === 'password' ? '********' : element.value;
  recordStep({
    type: 'input',
    selector: getSimpleSelector(element),
    value: value,
    timestamp: Date.now(),
    html: getParentContext(element, 3)
  });
}

// Get a simple CSS selector
function getSimpleSelector(element) {
  if (element.id) {
    return `#${element.id}`;
  }
  if (element.name) {
    return `${element.tagName.toLowerCase()}[name="${element.name}"]`;
  }
  if (element.className && typeof element.className === 'string' && element.className.trim()) {
    return `${element.tagName.toLowerCase()}.${element.className.trim().replace(/\s+/g, '.')}`;
  }
  return element.tagName.toLowerCase();
}

// Set up event listeners
function setupRecording() {
  document.addEventListener('click', handleClick, true);
  document.addEventListener('input', handleInput, true);
}

// Remove event listeners
function removeRecording() {
  document.removeEventListener('click', handleClick, true);
  document.removeEventListener('input', handleInput, true);
}