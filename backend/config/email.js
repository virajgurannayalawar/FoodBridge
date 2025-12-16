import nodemailer from 'nodemailer';

console.log('📧 SMTP Debug Check:');
console.log('User:', process.env.SMTP_USER);
console.log('Pass:', process.env.SMTP_PASS ? '✅ (Set)' : '❌ (Undefined)');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT) || 587,
  secure: false, // true for 465, false for 587
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  },
  // Add these options for Gmail
  tls: {
    rejectUnauthorized: false // Allow self-signed certificates
  }
});

// Verify connection on startup (don't crash if it fails)
transporter.verify((error, success) => {
  if (error) {
    console.error('⚠️  Email config error:', error.message);
    console.log('📧 Emails will fail until SMTP is configured properly');
  } else {
    console.log('✅ Email server ready');
  }
});

export default transporter;
