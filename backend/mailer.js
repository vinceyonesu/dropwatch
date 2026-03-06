const nodemailer = require("nodemailer");

const sendAlert = async (email, url, currentPrice, targetPrice) => {
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: "🎉 Price Drop Alert - Dropwatch",
    html: `
      <div style="font-family: monospace; background: #0a0a0f; color: #e8e0d0; padding: 40px; border-radius: 8px;">
        <h1 style="color: #ff6b00;">📉 Price Drop Detected!</h1>
        <p>Good news! A product you're tracking just hit your target price.</p>
        <table style="margin: 24px 0;">
          <tr>
            <td style="padding: 8px 16px 8px 0; color: #888;">Current Price:</td>
            <td style="color: #00e676; font-size: 24px; font-weight: bold;">$${currentPrice}</td>
          </tr>
          <tr>
            <td style="padding: 8px 16px 8px 0; color: #888;">Your Target:</td>
            <td style="color: #ff6b00;">$${targetPrice}</td>
          </tr>
        </table>
        <a href="${url}" style="background: #ff6b00; color: #0a0a0f; padding: 12px 24px; border-radius: 4px; text-decoration: none; font-weight: bold;">
          Buy Now →
        </a>
        <p style="margin-top: 32px; color: #444; font-size: 12px;">
          You're receiving this because you set up a price alert on Dropwatch.
        </p>
      </div>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`✅ Alert email sent to ${email}`);
  } catch (err) {
    console.error("Email error:", err.message);
  }
};

module.exports = { sendAlert };