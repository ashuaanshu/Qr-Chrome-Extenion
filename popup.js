document.getElementById('generate').addEventListener('click', generateQR);
document.getElementById('currentUrl').addEventListener('click', useCurrentUrl);
document.getElementById('download').addEventListener('click', downloadQR);
document.getElementById('text').addEventListener('keypress', (e) => {
  if (e.key === 'Enter' && e.ctrlKey) {
    generateQR();
  }
});

function showError(message) {
  const errorEl = document.getElementById('error');
  errorEl.textContent = message;
  errorEl.style.display = 'block';
  setTimeout(() => {
    errorEl.style.display = 'none';
  }, 3000);
}

function generateQR() {
  const text = document.getElementById('text').value.trim();
  
  if (!text) {
    showError('Please enter some text or URL');
    return;
  }
  
  const qrcodeDiv = document.getElementById('qrcode');
  qrcodeDiv.innerHTML = '';
  
  try {
    // Using Google Charts API as a reliable QR code generator
    const encodedText = encodeURIComponent(text);
    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodedText}`;
    
    const img = document.createElement('img');
    img.src = qrUrl;
    img.alt = 'QR Code';
    img.style.width = '250px';
    img.style.height = '250px';
    
    img.onload = () => {
      document.getElementById('download').style.display = 'block';
    };
    
    img.onerror = () => {
      qrcodeDiv.innerHTML = '<div class="empty-state">Error generating QR code</div>';
      showError('Failed to generate QR code. Please try again.');
    };
    
    qrcodeDiv.appendChild(img);
    
  } catch (error) {
    console.error('QR Generation Error:', error);
    qrcodeDiv.innerHTML = '<div class="empty-state">Error generating QR code</div>';
    showError('An error occurred. Please try again.');
  }
}

function useCurrentUrl() {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (tabs[0]?.url) {
      document.getElementById('text').value = tabs[0].url;
      generateQR();
    } else {
      showError('Could not get current URL');
    }
  });
}

function downloadQR() {
  const img = document.querySelector('#qrcode img');
  if (!img) {
    showError('Please generate a QR code first');
    return;
  }
  
  // Create a canvas and draw the image
  const canvas = document.createElement('canvas');
  canvas.width = 250;
  canvas.height = 250;
  const ctx = canvas.getContext('2d');
  
  const tempImg = new Image();
  tempImg.crossOrigin = 'anonymous';
  tempImg.src = img.src;
  
  tempImg.onload = () => {
    ctx.drawImage(tempImg, 0, 0, 250, 250);
    canvas.toBlob((blob) => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'qrcode.png';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    });
  };
}