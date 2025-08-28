// Live WiFi Card Generator JavaScript - Enhanced with Small Card Sharing
class LiveWiFiCardGenerator {
    constructor() {
        this.qrCode = null;
        this.debounceTimer = null;
        this.isGenerating = false;
        this.lastQRData = '';
        this.init();
    }

    init() {
        this.bindEvents();
        this.updateLiveStatus('Ready');
    }

    bindEvents() {
        // Real-time input listeners with debouncing
        const inputs = document.querySelectorAll('input, select');
        inputs.forEach(input => {
            input.addEventListener('input', (e) => {
                this.handleInputChange(e);
            });

            input.addEventListener('change', (e) => {
                this.handleInputChange(e);
            });
        });

        document.getElementById('hidden-network').addEventListener('change', () => {
            this.generateQRCodeLive(100);
        });

        document.getElementById('encryption').addEventListener('change', () => {
            this.generateQRCodeLive(100);
        });

        document.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.generateQRCodeLive(0);
            }
        });
    }

    handleInputChange(event) {
        const input = event.target;
        this.validateInput(input);
        this.generateQRCodeLive();
    }

    validateInput(input) {
        const statusElement = document.getElementById(input.id + '-status');
        if (!statusElement) return;

        switch (input.id) {
            case 'network-name':
                if (input.value.trim().length === 0) {
                    this.setInputStatus(statusElement, '', '');
                } else if (input.value.trim().length < 2) {
                    this.setInputStatus(statusElement, 'Network name should be at least 2 characters', 'invalid');
                } else if (input.value.trim().length > 32) {
                    this.setInputStatus(statusElement, 'Network name too long (max 32 characters)', 'invalid');
                } else {
                    this.setInputStatus(statusElement, '✓ Valid network name', 'valid');
                }
                break;

            case 'password':
                if (input.value.length === 0) {
                    this.setInputStatus(statusElement, 'Open network (no password)', 'info');
                } else if (input.value.length < 8) {
                    this.setInputStatus(statusElement, 'Weak password (recommended: 8+ characters)', 'invalid');
                } else {
                    this.setInputStatus(statusElement, '✓ Strong password', 'valid');
                }
                break;
        }
    }

    setInputStatus(element, message, type) {
        element.textContent = message;
        element.className = `input-status status-${type}`;
    }

    escapeSpecialChars(str) {
        if (!str) return '';
        return str.replace(/\\/g, '\\\\')
                 .replace(/;/g, '\\;')
                 .replace(/,/g, '\\,')
                 .replace(/"/g, '\\"')
                 .replace(/:/g, '\\:');
    }

    generateQRCodeLive(delay = 500) {
        if (this.debounceTimer) {
            clearTimeout(this.debounceTimer);
        }

        this.debounceTimer = setTimeout(() => {
            this.performQRGeneration();
        }, delay);
    }

    performQRGeneration() {
        const networkName = document.getElementById('network-name').value.trim();
        const password = document.getElementById('password').value;
        const encryption = document.getElementById('encryption').value;
        const isHidden = document.getElementById('hidden-network').checked;

        if (!networkName) {
            this.clearQRCode();
            this.updateLiveStatus('Enter network name');
            return;
        }

        const escapedSSID = this.escapeSpecialChars(networkName);
        const escapedPassword = this.escapeSpecialChars(password);
        const qrText = `WIFI:S:${escapedSSID};T:${encryption};P:${escapedPassword};H:${isHidden ? 'true' : 'false'};;`;

        if (qrText === this.lastQRData && this.qrCode) {
            return;
        }

        this.lastQRData = qrText;
        this.isGenerating = true;
        this.updateLiveStatus('Generating...', 'updating');

        console.log('Generated WiFi QR Text:', qrText);

        try {
            const qrContainer = document.getElementById('qr-container');
            qrContainer.innerHTML = '';
            qrContainer.classList.add('has-qr');

            this.qrCode = new QRCode(qrContainer, {
                text: qrText,
                width: 220,
                height: 220,
                colorDark: '#000000',
                colorLight: '#ffffff',
                correctLevel: QRCode.CorrectLevel.M
            });

            this.displayCardInfo(networkName, encryption, password, isHidden);

            document.getElementById('action-buttons').style.display = 'flex';
            document.getElementById('qr-stats').style.display = 'flex';

            this.updateStats(qrText.length);
            this.displayDebugInfo(qrText);

            this.updateLiveStatus('Live & Ready', 'ready');
            this.isGenerating = false;

        } catch (error) {
            console.error('Error generating QR code:', error);
            this.updateLiveStatus('Generation failed', 'error');
            this.isGenerating = false;
        }
    }

    displayDebugInfo(qrText) {
        const debugElement = document.getElementById('debug-info');
        if (debugElement) {
            debugElement.innerHTML = `
                <strong>QR Code Data:</strong><br>
                <code style="font-family: monospace; background: #f0f0f0; padding: 5px; border-radius: 3px; word-break: break-all;">
                    ${qrText}
                </code>
            `;
        }
    }

    clearQRCode() {
        const qrContainer = document.getElementById('qr-container');
        qrContainer.innerHTML = `
            <div class="placeholder">
                <div class="placeholder-icon">📱</div>
                <p>Start typing network name to generate QR code automatically</p>
            </div>
        `;
        qrContainer.classList.remove('has-qr');

        document.getElementById('card-info').style.display = 'none';
        document.getElementById('action-buttons').style.display = 'none';
        document.getElementById('qr-stats').style.display = 'none';

        const debugElement = document.getElementById('debug-info');
        if (debugElement) debugElement.innerHTML = '';

        this.qrCode = null;
        this.lastQRData = '';
    }

    displayCardInfo(ssid, encryption, password, hidden) {
        const cardInfo = document.getElementById('card-info');
        const displaySsid = document.getElementById('display-ssid');
        const displayEncryption = document.getElementById('display-encryption');
        const displayPassword = document.getElementById('display-password');

        displaySsid.textContent = ssid;

        let encryptionText = 'Open Network';
        if (encryption === 'WPA') encryptionText = 'WPA/WPA2';
        else if (encryption === 'WEP') encryptionText = 'WEP';

        if (hidden) encryptionText += ' (Hidden)';

        displayEncryption.textContent = encryptionText;

        if (password) {
            displayPassword.textContent = password.substring(0, 3) + '•'.repeat(Math.max(0, password.length - 3));
        } else {
            displayPassword.textContent = 'No password';
        }

        cardInfo.style.display = 'block';
    }

    updateLiveStatus(message, type = 'ready') {
        const statusElement = document.getElementById('live-status');
        const dotElement = document.getElementById('live-dot');

        statusElement.textContent = message;
        dotElement.className = `indicator-dot ${type}`;
    }

    updateStats(qrSize) {
        document.getElementById('qr-size').textContent = `${qrSize} chars`;
        document.getElementById('last-updated').textContent = new Date().toLocaleTimeString();
    }

    copyCredentials() {
        const networkName = document.getElementById('network-name').value.trim();
        const password = document.getElementById('password').value;
        const encryption = document.getElementById('encryption').value;

        if (!networkName) {
            this.showMessage('Please enter a network name first!', 'error');
            return;
        }

        let credentials = `WiFi Network: ${networkName}\n`;
        credentials += `Password: ${password || 'No password (Open network)'}\n`;
        credentials += `Security: ${encryption || 'None'}`;

        if (navigator.clipboard) {
            navigator.clipboard.writeText(credentials).then(() => {
                this.showMessage('Credentials copied to clipboard!', 'success');
            }).catch(() => {
                this.fallbackCopyTextToClipboard(credentials);
            });
        } else {
            this.fallbackCopyTextToClipboard(credentials);
        }
    }

    copyQRData() {
        if (!this.lastQRData) {
            this.showMessage('No QR code generated yet!', 'error');
            return;
        }

        if (navigator.clipboard) {
            navigator.clipboard.writeText(this.lastQRData).then(() => {
                this.showMessage('QR code data copied for debugging!', 'success');
            });
        }
    }

    fallbackCopyTextToClipboard(text) {
        const textArea = document.createElement('textarea');
        textArea.value = text;
        textArea.style.top = '0';
        textArea.style.left = '0';
        textArea.style.position = 'fixed';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();

        try {
            const successful = document.execCommand('copy');
            if (successful) {
                this.showMessage('Credentials copied to clipboard!', 'success');
            } else {
                this.showMessage('Failed to copy credentials', 'error');
            }
        } catch (err) {
            console.error('Fallback: Oops, unable to copy', err);
            this.showMessage('Failed to copy credentials', 'error');
        }

        document.body.removeChild(textArea);
    }

    downloadQRCode() {
        const qrCanvas = document.querySelector('#qr-container canvas');
        if (!qrCanvas) {
            this.showMessage('Please enter network details first!', 'error');
            return;
        }

        try {
            const networkName = document.getElementById('network-name').value.trim();
            const link = document.createElement('a');
            const timestamp = new Date().toISOString().split('T')[0];
            link.download = `wifi-${networkName.replace(/[^a-zA-Z0-9]/g, '-')}-${timestamp}.png`;
            link.href = qrCanvas.toDataURL('image/png');
            link.click();

            this.showMessage('QR code downloaded successfully!', 'success');
        } catch (error) {
            console.error('Error downloading QR code:', error);
            this.showMessage('Error downloading QR code', 'error');
        }
    }

    // ENHANCED: Create and share a small WiFi card
    shareQR() {
        const networkName = document.getElementById('network-name').value.trim();
        const password = document.getElementById('password').value;

        if (!networkName) {
            this.showMessage('Please enter network details first!', 'error');
            return;
        }

        this.showMessage('Generating WiFi card...', 'success');

        // Create a small card for sharing
        this.generateSmallCard().then((cardDataUrl) => {
            const shareText = `WiFi Network: ${networkName}${password ? '\nPassword: ' + password : '\n(No password required)'}\n\nScan the QR code to connect automatically!`;

            if (navigator.share && navigator.canShare && navigator.canShare({files: [new File([''], 'test.png', {type: 'image/png'})]})) {
                // Try to share with image if supported
                this.dataURLtoFile(cardDataUrl, `wifi-card-${networkName}.png`).then(file => {
                    navigator.share({
                        title: `WiFi: ${networkName}`,
                        text: shareText,
                        files: [file]
                    }).then(() => {
                        this.showMessage('WiFi card shared successfully!', 'success');
                    }).catch((error) => {
                        console.log('Error sharing with image:', error);
                        this.fallbackShare(shareText, cardDataUrl);
                    });
                }).catch(() => {
                    this.fallbackShare(shareText, cardDataUrl);
                });
            } else {
                // Fallback for browsers without native sharing
                this.fallbackShare(shareText, cardDataUrl);
            }
        }).catch((error) => {
            console.error('Error generating small card:', error);
            this.showMessage('Error creating card for sharing', 'error');
        });
    }

    // Generate a small WiFi card for sharing
    async generateSmallCard() {
        return new Promise((resolve, reject) => {
            const networkName = document.getElementById('network-name').value.trim();
            const password = document.getElementById('password').value;
            const encryption = document.getElementById('encryption').value;
            const isHidden = document.getElementById('hidden-network').checked;

            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');

            canvas.width = 400;
            canvas.height = 280;

            // Create gradient background
            const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
            gradient.addColorStop(0, '#667eea');
            gradient.addColorStop(1, '#764ba2');
            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            // Add white card background
            ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
            this.roundRect(ctx, 20, 20, canvas.width - 40, canvas.height - 40, 15);
            ctx.fill();

            // Add border
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
            ctx.lineWidth = 2;
            this.roundRect(ctx, 20, 20, canvas.width - 40, canvas.height - 40, 15);
            ctx.stroke();

            // Add title
            ctx.fillStyle = '#2c3e50';
            ctx.font = 'bold 18px -apple-system, BlinkMacSystemFont, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('📶 WiFi Access Card', canvas.width / 2, 50);

            // Add network name
            ctx.font = 'bold 16px -apple-system, BlinkMacSystemFont, sans-serif';
            ctx.fillStyle = '#4CAF50';
            const maxWidth = canvas.width - 60;
            this.fillTextWithWrap(ctx, networkName, canvas.width / 2, 75, maxWidth, 20);

            // Generate QR code for the small card
            const tempQRContainer = document.createElement('div');
            tempQRContainer.style.position = 'absolute';
            tempQRContainer.style.left = '-9999px';
            document.body.appendChild(tempQRContainer);

            const escapedSSID = this.escapeSpecialChars(networkName);
            const escapedPassword = this.escapeSpecialChars(password);
            const qrText = `WIFI:S:${escapedSSID};T:${encryption};P:${escapedPassword};H:${isHidden ? 'true' : 'false'};;`;

            const tempQR = new QRCode(tempQRContainer, {
                text: qrText,
                width: 120,
                height: 120,
                colorDark: '#000000',
                colorLight: '#ffffff',
                correctLevel: QRCode.CorrectLevel.M
            });

            // Wait for QR code to be generated
            setTimeout(() => {
                const qrCanvas = tempQRContainer.querySelector('canvas');
                if (qrCanvas) {
                    // Draw QR code on card
                    ctx.drawImage(qrCanvas, canvas.width / 2 - 60, 90, 120, 120);

                    // Add network details
                    ctx.font = '12px -apple-system, BlinkMacSystemFont, sans-serif';
                    ctx.fillStyle = '#6c757d';
                    ctx.textAlign = 'left';

                    let yPos = 230;

                    // Security info
                    let securityText = 'Open Network';
                    if (encryption === 'WPA') securityText = 'WPA/WPA2';
                    else if (encryption === 'WEP') securityText = 'WEP';
                    if (isHidden) securityText += ' (Hidden)';

                    ctx.fillText(`Security: ${securityText}`, 30, yPos);

                    // Password info (masked)
                    if (password) {
                        const maskedPassword = password.substring(0, 2) + '•'.repeat(Math.max(0, password.length - 2));
                        ctx.fillText(`Password: ${maskedPassword}`, 30, yPos + 15);
                    } else {
                        ctx.fillText('Password: None required', 30, yPos + 15);
                    }

                    // Add instructions
                    ctx.font = '10px -apple-system, BlinkMacSystemFont, sans-serif';
                    ctx.fillStyle = '#888';
                    ctx.textAlign = 'center';
                    ctx.fillText('Scan with camera app to connect', canvas.width / 2, canvas.height - 10);

                    // Add timestamp
                    const now = new Date();
                    ctx.font = '8px -apple-system, BlinkMacSystemFont, sans-serif';
                    ctx.textAlign = 'right';
                    ctx.fillText(now.toLocaleDateString(), canvas.width - 25, canvas.height - 5);
                }

                // Clean up
                document.body.removeChild(tempQRContainer);

                // Convert to data URL
                resolve(canvas.toDataURL('image/png', 0.9));
            }, 500);
        });
    }

    // Helper function to draw rounded rectangles
    roundRect(ctx, x, y, width, height, radius) {
        ctx.beginPath();
        ctx.moveTo(x + radius, y);
        ctx.lineTo(x + width - radius, y);
        ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
        ctx.lineTo(x + width, y + height - radius);
        ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
        ctx.lineTo(x + radius, y + height);
        ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
        ctx.lineTo(x, y + radius);
        ctx.quadraticCurveTo(x, y, x + radius, y);
        ctx.closePath();
    }

    // Helper function to wrap text
    fillTextWithWrap(ctx, text, x, y, maxWidth, lineHeight) {
        const words = text.split(' ');
        let line = '';
        let currentY = y;

        for (let n = 0; n < words.length; n++) {
            const testLine = line + words[n] + ' ';
            const metrics = ctx.measureText(testLine);
            const testWidth = metrics.width;

            if (testWidth > maxWidth && n > 0) {
                ctx.fillText(line, x, currentY);
                line = words[n] + ' ';
                currentY += lineHeight;
            } else {
                line = testLine;
            }
        }
        ctx.fillText(line, x, currentY);
    }

    // Helper function to convert data URL to File
    async dataURLtoFile(dataurl, filename) {
        const arr = dataurl.split(',');
        const mime = arr[0].match(/:(.*?);/)[1];
        const bstr = atob(arr[1]);
        let n = bstr.length;
        const u8arr = new Uint8Array(n);
        while(n--) {
            u8arr[n] = bstr.charCodeAt(n);
        }
        return new File([u8arr], filename, {type: mime});
    }

    fallbackShare(text, cardDataUrl = null) {
        this.showShareModal(text, cardDataUrl);
    }

    // Show share modal with multiple options
    showShareModal(text, cardDataUrl = null) {
        const existingModal = document.querySelector('.share-modal');
        if (existingModal) {
            existingModal.remove();
        }

        const modal = document.createElement('div');
        modal.className = 'share-modal';
        modal.innerHTML = `
            <div class="share-modal-overlay" onclick="this.parentElement.remove()"></div>
            <div class="share-modal-content">
                <div class="share-modal-header">
                    <h3>📤 Share WiFi Card</h3>
                    <button class="share-modal-close" onclick="this.closest('.share-modal').remove()">×</button>
                </div>
                <div class="share-modal-body">
                    ${cardDataUrl ? `
                        <div class="share-preview">
                            <img src="${cardDataUrl}" alt="WiFi Card" class="share-card-image">
                        </div>
                    ` : ''}
                    <div class="share-options">
                        <button class="btn share-btn" onclick="liveWifiGenerator.copyToClipboard(\`${text.replace(/`/g, '\`')}\`); this.closest('.share-modal').remove();">
                            📋 Copy Text
                        </button>
                        ${cardDataUrl ? `
                            <button class="btn share-btn" onclick="liveWifiGenerator.downloadCard(\`${cardDataUrl}\`); this.closest('.share-modal').remove();">
                                💾 Download Card
                            </button>
                        ` : ''}
                        <button class="btn share-btn" onclick="liveWifiGenerator.shareViaEmail(\`${text.replace(/`/g, '\`')}\`); this.closest('.share-modal').remove();">
                            ✉️ Email
                        </button>
                        <button class="btn share-btn" onclick="liveWifiGenerator.shareViaSMS(\`${text.replace(/`/g, '\`')}\`); this.closest('.share-modal').remove();">
                            💬 SMS
                        </button>
                        <button class="btn share-btn secondary" onclick="this.closest('.share-modal').remove();">
                            Cancel
                        </button>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        setTimeout(() => {
            modal.classList.add('show');
        }, 10);

        setTimeout(() => {
            if (modal.parentNode) {
                modal.classList.remove('show');
                setTimeout(() => modal.remove(), 300);
            }
        }, 30000);
    }

    // Helper functions for share modal
    copyToClipboard(text) {
        if (navigator.clipboard) {
            navigator.clipboard.writeText(text).then(() => {
                this.showMessage('WiFi details copied to clipboard!', 'success');
            });
        } else {
            this.fallbackCopyTextToClipboard(text);
        }
    }

    downloadCard(dataUrl) {
        const networkName = document.getElementById('network-name').value.trim();
        const link = document.createElement('a');
        const timestamp = new Date().toISOString().split('T')[0];
        link.download = `wifi-card-${networkName.replace(/[^a-zA-Z0-9]/g, '-')}-${timestamp}.png`;
        link.href = dataUrl;
        link.click();
        this.showMessage('WiFi card downloaded!', 'success');
    }

    shareViaEmail(text) {
        const networkName = document.getElementById('network-name').value.trim();
        const subject = encodeURIComponent(`WiFi Access: ${networkName}`);
        const body = encodeURIComponent(text);
        window.open(`mailto:?subject=${subject}&body=${body}`);
        this.showMessage('Opening email client...', 'success');
    }

    shareViaSMS(text) {
        const body = encodeURIComponent(text);
        window.open(`sms:?body=${body}`);
        this.showMessage('Opening SMS app...', 'success');
    }

    printCard() {
        const networkName = document.getElementById('network-name').value.trim();

        if (!networkName) {
            this.showMessage('Please enter network details first!', 'error');
            return;
        }

        const originalTitle = document.title;
        document.title = `WiFi Card - ${networkName}`;

        setTimeout(() => {
            window.print();
            document.title = originalTitle;
        }, 500);
    }

    clearForm() {
        document.getElementById('network-name').value = '';
        document.getElementById('password').value = '';
        document.getElementById('encryption').value = 'WPA';
        document.getElementById('hidden-network').checked = false;

        document.getElementById('ssid-status').textContent = '';
        document.getElementById('password-status').textContent = '';

        this.clearQRCode();
        this.updateLiveStatus('Ready');

        this.showMessage('Form cleared! Start typing to generate QR code.', 'success');
    }

    previewMode() {
        const qrContainer = document.getElementById('qr-container');
        const canvas = qrContainer.querySelector('canvas');

        if (!canvas) {
            this.showMessage('Please generate a QR code first!', 'error');
            return;
        }

        if (qrContainer.classList.contains('preview-mode')) {
            qrContainer.classList.remove('preview-mode');
            canvas.style.transform = 'scale(1)';
            this.showMessage('Exited preview mode', 'success');
        } else {
            qrContainer.classList.add('preview-mode');
            canvas.style.transform = 'scale(1.5)';
            this.showMessage('Preview mode activated - click again to exit', 'success');
        }
    }

    testQRCode() {
        if (!this.lastQRData) {
            this.showMessage('Generate a QR code first!', 'error');
            return;
        }

        const testResults = [];

        if (this.lastQRData.startsWith('WIFI:S:')) {
            testResults.push('✓ Correct format (starts with WIFI:S:)');
        } else {
            testResults.push('✗ Invalid format (should start with WIFI:S:)');
        }

        if (this.lastQRData.endsWith(';;')) {
            testResults.push('✓ Proper termination (ends with ;;)');
        } else {
            testResults.push('✗ Missing double semicolon termination');
        }

        const hasSSID = this.lastQRData.includes(';S:');
        const hasType = this.lastQRData.includes(';T:');
        const hasPassword = this.lastQRData.includes(';P:');
        const hasHidden = this.lastQRData.includes(';H:');

        testResults.push(`✓ Fields present: SSID(${hasSSID}) TYPE(${hasType}) PASSWORD(${hasPassword}) HIDDEN(${hasHidden})`);

        alert('QR Code Test Results:\n\n' + testResults.join('\n'));
    }

    showMessage(message, type = 'info') {
        const existingMessages = document.querySelectorAll('.message');
        existingMessages.forEach(msg => msg.remove());

        const messageElement = document.createElement('div');
        messageElement.className = `message ${type === 'success' ? 'success-message' : 'error-message'}`;
        messageElement.textContent = message;

        if (type === 'error') {
            messageElement.style.background = '#f8d7da';
            messageElement.style.color = '#721c24';
            messageElement.style.border = '1px solid #f5c6cb';
        }

        const container = document.querySelector('.form-container');
        container.insertBefore(messageElement, container.firstChild);

        setTimeout(() => {
            if (messageElement.parentNode) {
                messageElement.remove();
            }
        }, 3000);
    }
    
}

// Utility functions for global access
function togglePassword() {
    const passwordInput = document.getElementById('password');
    const toggleButton = document.querySelector('.toggle-password');

    if (passwordInput.type === 'password') {
        passwordInput.type = 'text';
        toggleButton.textContent = '🙈';
    } else {
        passwordInput.type = 'password';
        toggleButton.textContent = '👁️';
    }
}

function clearForm() {
    liveWifiGenerator.clearForm();
}

function copyCredentials() {
    liveWifiGenerator.copyCredentials();
}

function copyQRData() {
    liveWifiGenerator.copyQRData();
}

function downloadQRCode() {
    liveWifiGenerator.downloadQRCode();
}

function shareQR() {
    liveWifiGenerator.shareQR();
}

function printCard() {
    liveWifiGenerator.printCard();
}

function previewMode() {
    liveWifiGenerator.previewMode();
}

function testQRCode() {
    liveWifiGenerator.testQRCode();
}

// Initialize the live application when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    window.liveWifiGenerator = new LiveWiFiCardGenerator();

    setTimeout(() => {
        document.getElementById('network-name').focus();
    }, 500);
});

// Handle URL parameters for quick setup
document.addEventListener('DOMContentLoaded', function() {
    const urlParams = new URLSearchParams(window.location.search);
    const ssid = urlParams.get('ssid');
    const password = urlParams.get('password');
    const encryption = urlParams.get('encryption');

    if (ssid) {
        document.getElementById('network-name').value = ssid;
        liveWifiGenerator.generateQRCodeLive(100);
    }
    if (password) {
        document.getElementById('password').value = password;
    }
    if (encryption) {
        document.getElementById('encryption').value = encryption;
    }
});
