import { env } from '../config/env.js';

let resendClient = null;

async function getResend() {
  if (resendClient) return resendClient;
  if (!env.mail.resendApiKey) return null;
  const { Resend } = await import('resend');
  resendClient = new Resend(env.mail.resendApiKey);
  return resendClient;
}

async function send({ to, subject, html }) {
  const client = await getResend();
  
  if (!client) {
    console.log('\n─────────────── ✉ DEV EMAIL (Resend not configured) ───────────────');
    console.log('To     :', to);
    console.log('From   :', env.mail.from);
    console.log('Subject:', subject);
    console.log('Body   :');
    console.log(html.replace(/<[^>]+>/g, '').trim());
    console.log('───────────────────────────────────────────────────────────────────\n');
    return { dev: true };
  }
  
  const result = await client.emails.send({ 
    from: env.mail.from, 
    to, 
    subject, 
    html 
  });
  return result;
}

// ── Base Email Layout ──
const layout = (body) => `
  <div style="font-family: Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px; background-color: #F7F3EC; color: #1A1715;">
    
    <!-- Header -->
    <div style="text-align: center; margin-bottom: 32px;">
      <h1 style="font-family: Georgia, serif; font-style: italic; font-size: 32px; margin: 0; color: #1A1715;">Retro Poshak</h1>
      <p style="color: #b33a3a; font-size: 11px; letter-spacing: 2px; text-transform: uppercase; margin: 8px 0 0;">Pehno Yaadein · Est. 2026</p>
    </div>

    <!-- Main Content Card -->
    <div style="background-color: #FCFAF5; border: 1px solid #E5E5E5; border-radius: 16px; padding: 32px; box-shadow: 0 10px 30px rgba(0,0,0,0.05);">
      ${body}
    </div>

    <!-- Footer -->
    <div style="text-align: center; margin-top: 32px;">
      <p style="color: #7A7A7A; font-size: 12px; margin: 0;">Same streets. Different generations. Same feelings.</p>
      <p style="color: #9A9A9A; font-size: 11px; margin: 8px 0 0;">If you have any questions, reply to this email or contact us at <a href="mailto:retroposhak2026@gmail.com" style="color: #b33a3a; text-decoration: none;">retroposhak2026@gmail.com</a></p>
    </div>
  </div>
`;

// ── Password Reset Email ──
export async function sendPasswordResetEmail(toEmail, name, rawToken) {
  const resetUrl = `${env.clientOrigin}/reset-password/${rawToken}`;
  
  return send({
    to: toEmail,
    subject: 'Reset your Retro Poshak password',
    html: layout(`
      <p style="font-size: 16px; margin-top: 0;">Hi ${name},</p>
      <p style="font-size: 15px; color: #7A7A7A; line-height: 1.6;">We received a request to reset your password. Click the button below to choose a new one. This link expires in <strong>10 minutes</strong>.</p>
      
      <div style="text-align: center; margin: 32px 0;">
        <a href="${resetUrl}" style="display: inline-block; background-color: #1A1715; color: #F7F3EC; padding: 16px 32px; border-radius: 999px; text-decoration: none; font-size: 12px; font-weight: bold; letter-spacing: 1.5px; text-transform: uppercase;">Reset Password</a>
      </div>
      
      <p style="color: #9A9A9A; font-size: 13px;">If you didn't request this, you can safely ignore this email.</p>
    `),
  });
}

// ── Order Confirmation Email ──
export async function sendOrderConfirmationEmail(toEmail, name, order) {
  const itemsHtml = order.items.map((item) => {
    // Ensure the image URL is absolute. If it's a relative path, prefix with the production client origin.
    let imageUrl = item.image || '';
    if (imageUrl && !imageUrl.startsWith('http')) {
      // Strip leading slash if present to avoid double slashes
      const cleanPath = imageUrl.startsWith('/') ? imageUrl.slice(1) : imageUrl;
      imageUrl = `${env.clientOrigin}/${cleanPath}`;
    }

    return `
      <tr>
        <td style="padding: 16px 0; border-bottom: 1px solid #E5E5E5;">
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="width: 80px; vertical-align: top;">
                <img src="${imageUrl}" alt="${item.name}" style="width: 64px; height: 80px; object-fit: cover; border-radius: 8px; background-color: #EBE4D8; display: block;" />
              </td>
              <td style="vertical-align: top; padding-left: 16px;">
                <p style="margin: 0; font-family: Georgia, serif; font-size: 16px; font-weight: bold; color: #1A1715;">${item.name}</p>
                <p style="margin: 4px 0 0; font-size: 12px; color: #7A7A7A;">Size: ${item.size} · Colour: ${item.colour}</p>
                <p style="margin: 4px 0 0; font-size: 12px; color: #7A7A7A;">Qty: ${item.quantity}</p>
              </td>
              <td style="vertical-align: top; text-align: right;">
                <p style="margin: 0; font-size: 14px; font-weight: bold; color: #1A1715;">₹${(item.unitPrice * item.quantity).toLocaleString('en-IN')}</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    `;
  }).join('');

  // ✅ Link to the public Track Order page with the ID pre-filled in the query string
  const orderLink = `${env.clientOrigin}/track-order?orderId=${order.orderId}`;

  return send({
    to: toEmail,
    subject: `Order #${order.orderId} confirmed — Retro Poshak`,
    html: layout(`
      <p style="font-size: 16px; margin-top: 0;">Hi ${name},</p>
      <p style="font-size: 15px; color: #7A7A7A; line-height: 1.6;">Thank you for your order! We are preparing it with care and will notify you as soon as it ships.</p>
      
      <div style="background-color: #F0EBE1; padding: 16px; border-radius: 12px; margin: 24px 0; text-align: center;">
        <p style="margin: 0; font-size: 11px; text-transform: uppercase; letter-spacing: 1.5px; color: #7A7A7A;">Order Number</p>
        <p style="margin: 4px 0 0; font-size: 20px; font-family: Georgia, serif; font-weight: bold; color: #1A1715;">#${order.orderId}</p>
        <p style="margin: 8px 0 0; font-size: 12px; color: #9A9A9A;">Placed on ${new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
      </div>

      <table style="width: 100%; border-collapse: collapse; margin-bottom: 24px;">
        <tbody>
          ${itemsHtml}
        </tbody>
      </table>

      <div style="border-top: 1px solid #E5E5E5; padding-top: 16px;">
        <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
          <tr>
            <td style="padding: 4px 0; color: #7A7A7A;">Subtotal</td>
            <td style="padding: 4px 0; text-align: right; color: #1A1715;">₹${order.subtotal.toLocaleString('en-IN')}</td>
          </tr>
          <tr>
            <td style="padding: 4px 0; color: #7A7A7A;">Shipping</td>
            <td style="padding: 4px 0; text-align: right; color: #1A1715;">${order.shipping === 0 ? 'FREE' : `₹${order.shipping.toLocaleString('en-IN')}`}</td>
          </tr>
          ${order.discount > 0 ? `
          <tr>
            <td style="padding: 4px 0; color: #b33a3a;">Discount</td>
            <td style="padding: 4px 0; text-align: right; color: #b33a3a;">−₹${order.discount.toLocaleString('en-IN')}</td>
          </tr>
          ` : ''}
          <tr>
            <td style="padding: 12px 0 0; font-size: 18px; font-family: Georgia, serif; font-weight: bold; color: #1A1715; border-top: 1px solid #E5E5E5;">Total</td>
            <td style="padding: 12px 0 0; text-align: right; font-size: 18px; font-family: Georgia, serif; font-weight: bold; color: #1A1715; border-top: 1px solid #E5E5E5;">₹${order.total.toLocaleString('en-IN')}</td>
          </tr>
        </table>
        <p style="margin: 8px 0 0; font-size: 12px; text-align: right; color: #9A9A9A;">Paid via ${order.paymentMethod}</p>
      </div>

      <div style="text-align: center; margin-top: 32px;">
        <a href="${orderLink}" style="display: inline-block; background-color: #1A1715; color: #F7F3EC; padding: 16px 32px; border-radius: 999px; text-decoration: none; font-size: 12px; font-weight: bold; letter-spacing: 1.5px; text-transform: uppercase;">Track Your Order</a>
      </div>
    `),
  });
}

// Add this to the bottom of server/services/emailService.js

export async function sendNewsletterSubscriptionAlert(adminEmail, subscriberEmail) {
  return send({
    to: adminEmail,
    subject: `New Subscriber: ${subscriberEmail}`,
    html: layout(`
      <p style="font-size: 16px; margin-top: 0;">Hello Admin,</p>
      <p style="font-size: 15px; color: #7A7A7A; line-height: 1.6;">A new user has just subscribed to the Retro Poshak newsletter from the website footer.</p>
      
      <div style="background-color: #F0EBE1; padding: 24px; border-radius: 12px; margin: 24px 0; text-align: center;">
        <p style="margin: 0; font-size: 11px; text-transform: uppercase; letter-spacing: 1.5px; color: #7A7A7A;">New Subscriber Email</p>
        <p style="margin: 8px 0 0; font-size: 20px; font-family: Georgia, serif; font-weight: bold; color: #1A1715;">${subscriberEmail}</p>
      </div>
      
      <p style="color: #9A9A9A; font-size: 13px;">They have been added to the database successfully.</p>
    `),
  });
}

// Add this to the bottom of server/services/emailService.js

export async function sendWelcomeNewsletterEmail(toEmail, toPhone) {
  return send({
    to: toEmail,
    subject: 'Welcome to the Retro Poshak Club!',
    html: layout(`
      <p style="font-size: 16px; margin-top: 0;">Hello there,</p>
      <p style="font-size: 15px; color: #7A7A7A; line-height: 1.6;">
        Thank you for joining the Retro Poshak club! You are now on the list to receive early access to new drops, nostalgic stories, and exclusive discount coupons.
      </p>
      
      <div style="background-color: #F0EBE1; padding: 24px; border-radius: 12px; margin: 24px 0; text-align: center;">
        <p style="margin: 0; font-size: 11px; text-transform: uppercase; letter-spacing: 1.5px; color: #7A7A7A;">Subscribed Email</p>
        <p style="margin: 4px 0 0; font-size: 18px; font-family: Georgia, serif; font-weight: bold; color: #1A1715;">${toEmail}</p>
        
        <p style="margin: 16px 0 0; font-size: 11px; text-transform: uppercase; letter-spacing: 1.5px; color: #7A7A7A;">WhatsApp Number</p>
        <p style="margin: 4px 0 0; font-size: 18px; font-family: Georgia, serif; font-weight: bold; color: #1A1715;">${toPhone}</p>
      </div>
      
      <p style="color: #9A9A9A; font-size: 13px;">Keep an eye out for our next big sale drop!</p>
      
      <div style="text-align: center; margin-top: 32px;">
        <a href="${env.clientOrigin}/shop" style="display: inline-block; background-color: #1A1715; color: #F7F3EC; padding: 16px 32px; border-radius: 999px; text-decoration: none; font-size: 12px; font-weight: bold; letter-spacing: 1.5px; text-transform: uppercase;">Shop the Collection</a>
      </div>
    `),
  });
}