// Nodemailer email utility
import nodemailer from 'nodemailer';

// Configure transporter (use your real credentials in production)
const transporter = nodemailer.createTransport({
  service: 'gmail', // or another email service
  auth: {
    user: process.env.EMAIL_USER, // set in .env
    pass: process.env.EMAIL_PASS  // set in .env
  }
});

/**
 * Send an email to a user
 * @param {string} to - recipient email
 * @param {string} subject - email subject
 * @param {string} text - email body
 */
export async function sendEmail(to, subject, text) {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to,
    subject,
    text,
    html: text // If you want to send different HTML, pass as a separate param
  };
  try {
    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent:', info.response);
    return info;
  } catch (err) {
    console.error('Email send error:', err);
    throw err;
  }
}
