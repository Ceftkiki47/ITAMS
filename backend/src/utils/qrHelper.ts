import QRCode from 'qrcode';
import path from 'path';

export const generateAndSaveQR = async (assetCode: string): Promise<string> => {
  try {
    const filename = `${assetCode}.png`;
    const filepath = path.join(__dirname, '..', '..', 'uploads', 'qrcodes', filename);
    
    // Generate QR containing the asset code (or URL to frontend asset detail page)
    await QRCode.toFile(filepath, assetCode, {
      width: 300,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#ffffff'
      }
    });

    // Return relative URL path
    return `/uploads/qrcodes/${filename}`;
  } catch (error) {
    console.error('Error generating QR code:', error);
    throw error;
  }
};
