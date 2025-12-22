 // backend/services/emailService.js
import transporter from '../config/email.js';

// Email templates using simple positional arguments
const templates = {
  // signup(name, email, role)
  signup: (name, email, role) => {
    const safeName = name || 'FoodBridge User';
    const rawRole = role || 'member';

    const prettyRole =
      rawRole === 'donor'
        ? 'Donor'
        : rawRole === 'ngo'
        ? 'NGO Partner'
        : rawRole === 'volunteer'
        ? 'Volunteer'
        : rawRole === 'admin'
        ? 'Administrator'
        : rawRole;

    return {
      subject: 'Welcome to FoodBridge!',
      html: `
        <h2>Welcome to FoodBridge, ${safeName}!</h2>
        <p>Thank you for joining our food distribution network as a <strong>${prettyRole}</strong>.</p>
        ${
          email
            ? `
        <p><strong>Your login credentials</strong></p>
        <ul>
          <li>Username: ${email}</li>
          <li>Role: ${prettyRole}</li>
        </ul>
        `
            : ''
        }
        <p>Together, we can reduce food waste and feed those in need.</p>
        <p>Best regards,<br>The FoodBridge Team</p>
      `,
    };
  },

  // ngoConfirmed(donor, ngo, donation)
  ngoConfirmed: (donor = {}, ngo = {}, donation = {}) => {
    const donorName = donor.name || 'Donor';
    const ngoName = ngo.name || 'our NGO partner';
    const items = Array.isArray(donation.items) ? donation.items : [];

    const itemsHtml =
      items.length > 0
        ? `
      <p><strong>Donation Details</strong></p>
      <ul>
        ${items
          .map(
            (item) =>
              `<li>${item.name || 'Item'} - ${item.quantity || ''} ${item.unit || ''}</li>`,
          )
          .join('')}
      </ul>
    `
        : '';

    return {
      subject: 'NGO Confirmed Your Donation',
      html: `
        <h2>Great News, ${donorName}!</h2>
        <p><strong>${ngoName}</strong> has confirmed your donation.</p>
        ${itemsHtml}
        <p>We're now finding a volunteer to transport the food.</p>
        <p><strong>NGO Contact</strong></p>
        <ul>
          <li>Name: ${ngoName}</li>
          <li>Phone: ${ngo.phone || 'Not provided'}</li>
          <li>Email: ${ngo.email || 'Not provided'}</li>
        </ul>
      `,
    };
  },

  // volunteerAssigned(donor, ngo, volunteer, donation)
  volunteerAssigned: (donor = {}, ngo = {}, volunteer = {}, donation = {}) => {
    const volunteerName = volunteer.name || 'Volunteer';
    const ngoName = ngo.name || 'the NGO';
    const items = Array.isArray(donation.items) ? donation.items : [];

    const itemsHtml =
      items.length > 0
        ? `
      <p><strong>Donation Details</strong></p>
      <ul>
        ${items
          .map(
            (item) =>
              `<li>${item.name || 'Item'} - ${item.quantity || ''} ${item.unit || ''}</li>`,
          )
          .join('')}
      </ul>
    `
        : '';

    return {
      subject: 'Volunteer Assigned to Your Donation',
      html: `
        <h2>Volunteer Found!</h2>
        <p><strong>${volunteerName}</strong> will pick up your donation and deliver it to ${ngoName}.</p>
        ${itemsHtml}
        <p><strong>Volunteer Contact:</strong></p>
        <ul>
          <li>Name: ${volunteerName}</li>
          <li>Phone: ${volunteer.phone || 'Not provided'}</li>
          <li>Email: ${volunteer.email || 'Not provided'}</li>
        </ul>
        <p>Please have the food ready for pickup.</p>
      `,
    };
  },

  // volunteerRequest(volunteer, donor, ngo, pickupAddress, deliveryAddress, items)
  volunteerRequest: (
    volunteer = {},
    donor = {},
    ngo = {},
    pickupAddress,
    deliveryAddress,
    items = [],
  ) => {
    const volunteerName = volunteer.name || 'Volunteer';

    const itemsHtml =
      Array.isArray(items) && items.length
        ? `
      <p><strong>Items</strong></p>
      <ul>
        ${items
          .map(
            (item) =>
              `<li>${item.name || 'Item'} - ${item.quantity || ''} ${item.unit || ''}</li>`,
          )
          .join('')}
      </ul>
    `
        : '';

    return {
      subject: 'New Food Delivery Request',
      html: `
        <h2>New Service Request, ${volunteerName}!</h2>
        <p>A food donation needs to be transported.</p>
        <p><strong>Pickup Location</strong><br>${pickupAddress || 'Not provided'}</p>
        <p><strong>Delivery Location</strong><br>${deliveryAddress || 'Not provided'}</p>
        ${itemsHtml}
        <p><strong>Donor</strong><br>${donor.name || ''} ${donor.phone || ''}</p>
        <p><strong>NGO</strong><br>${ngo.name || ''} ${ngo.phone || ''}</p>
        <p>Please log in to FoodBridge to accept this request.</p>
      `,
    };
  },

  // pickupConfirmed(donor, ngo, volunteer)
  pickupConfirmed: (donor = {}, ngo = {}, volunteer = {}) => {
    return {
      subject: 'Food Picked Up Successfully',
      html: `
        <h2>Pickup Confirmed!</h2>
        <p><strong>${volunteer.name || 'Volunteer'}</strong> has successfully picked up the donation from ${
        donor.name || 'the donor'
      }.</p>
        <p>The food is now on its way to <strong>${ngo.name || 'the NGO'}</strong>.</p>
        <p>Thank you for your contribution!</p>
      `,
    };
  },

  // deliveryComplete(donor, ngo, volunteer)
  deliveryComplete: (donor = {}, ngo = {}, volunteer = {}) => {
    return {
      subject: 'Delivery Complete - Thank You!',
      html: `
        <h2>Delivery Successful!</h2>
        <p>The food donation has been successfully delivered to <strong>${
          ngo.name || 'the NGO'
        }</strong>.</p>
        <p><strong>Thank you for making a difference</strong></p>
        <ul>
          <li>Donor: ${donor.name || 'Donor'}</li>
          <li>NGO: ${ngo.name || 'NGO'}</li>
          <li>Volunteer: ${volunteer.name || 'Volunteer'}</li>
        </ul>
        <p>Together, we're reducing food waste and feeding those in need!</p>
        <p>Best regards,<br>The FoodBridge Team</p>
      `,
    };
  },
};

// Simple sendEmail with positional args
export const sendEmail = async (to, templateName, ...args) => {
  try {
    const templateFn = templates[templateName];
    if (!templateFn) {
      throw new Error(`Email template '${templateName}' not found`);
    }

    const { subject, html } = templateFn(...args);

    const mailOptions = {
      from: `FoodBridge <${process.env.SMTP_USER || process.env.SMTPUSER}>`,
      to,
      subject,
      html,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`✅ Email sent to ${to}: ${info.messageId}`);
    return info;
  } catch (error) {
    console.error(`❌ Email send failed to ${to}: ${error.message}`);
    throw error;
  }
};

// Bulk email for volunteers: dataArray entries are *arrays* of args
export const sendBulkEmail = async (recipients, templateName, dataArray) => {
  const promises = recipients.map((email, index) =>
    sendEmail(email, templateName, ...(dataArray[index] || [])),
  );
  return Promise.allSettled(promises);
};

export default sendEmail;
