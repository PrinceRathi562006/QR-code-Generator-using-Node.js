const express = require('express');
const QRCode = require('qrcode');
const path = require('path');

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));

// Generate QR code as data URL
app.post('/generate', async (req, res) => {
  const { text, size, color, bgColor, errorLevel } = req.body;

  if (!text || text.trim() === '') {
    return res.status(400).json({ error: 'Text or URL is required' });
  }

  try {
    const options = {
      width: parseInt(size) || 300,
      margin: 2,
      color: {
        dark: color || '#000000',
        light: bgColor || '#ffffff',
      },
      errorCorrectionLevel: errorLevel || 'M',
    };

    const dataUrl = await QRCode.toDataURL(text.trim(), options);
    res.json({ qr: dataUrl, text: text.trim() });
  } catch (err) {
    res.status(500).json({ error: 'Failed to generate QR code: ' + err.message });
  }
});

// Download QR code as PNG
app.post('/download', async (req, res) => {
  const { text, size, color, bgColor, errorLevel } = req.body;

  if (!text || text.trim() === '') {
    return res.status(400).json({ error: 'Text or URL is required' });
  }

  try {
    const options = {
      width: parseInt(size) || 300,
      margin: 2,
      color: {
        dark: color || '#000000',
        light: bgColor || '#ffffff',
      },
      errorCorrectionLevel: errorLevel || 'M',
    };

    const buffer = await QRCode.toBuffer(text.trim(), options);
    res.set({
      'Content-Type': 'image/png',
      'Content-Disposition': 'attachment; filename="qrcode.png"',
    });
    res.send(buffer);
  } catch (err) {
    res.status(500).json({ error: 'Failed to generate QR code' });
  }
});

app.listen(PORT, () => {
  console.log(`QR Code Generator running at http://localhost:${PORT}`);
});
