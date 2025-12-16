 // backend/services/emailService.js

import transporter from '../config/email.js';

// Email templates
const templates = {
  signup: ({ name, email, role }) => ({
    subject: 'Welcome to FoodBridge!',
    html: `
      <h2>Welcome to FoodBridge, ${name}!</h2>
      <p>Thank you for joining our food distribution network as a <strong>${role}</strong>.</p>
      <p><strong>Your login credentials:</strong></p>
      <ul>
        <li>Username: ${email}</li>
        <li>Role: ${role}</li>
      </ul>
      <p>Together, we can reduce food waste and feed those in need.</p>
      <p>Best regards,<br>The FoodBridge Team</p>
    `,
  }),

  ngoConfirmed: ({ donor, ngo, donation }) => ({
    subject: 'NGO Confirmed Your Donation',
    html: `
      <h2>Great News, ${donor.name}!</h2>
      <p><strong>${ngo.name}</strong> has confirmed your donation.</p>
      <p><strong>Donation Details:</strong></p>
      <ul>
        ${donation.items.map(item => `<li>${item.name} - ${item.quantity}${item.unit}</li>`).join('')}
      </ul>
      <p>We're now finding a volunteer to transport the food.</p>
      <p><strong>NGO Contact:</strong></p>
      <ul>
        <li>Name: ${ngo.name}</li>
        <li>Phone: ${ngo.phone}</li>
        <li>Email: ${ngo.email}</li>
      </ul>
    `,
  }),

  volunteerAssigned: ({ donor, ngo, volunteer, donation }) => ({
    subject: 'Volunteer Assigned to Your Donation',
    html: `
      <h2>Volunteer Found!</h2>
      <p><strong>${volunteer.name}</strong> will pick up your donation and deliver it to ${ngo.name}.</p>
      <p><strong>Volunteer Contact:</strong></p>
      <ul>
        <li>Name: ${volunteer.name}</li>
        <li>Phone: ${volunteer.phone}</li>
        <li>Email: ${volunteer.email}</li>
      </ul>
      <p>Please have the food ready for pickup.</p>
    `,
  }),

  volunteerRequest: ({ volunteer, donor, ngo, pickupAddress, deliveryAddress, items }) => ({
    subject: 'New Food Delivery Request',
    html: `
      <h2>New Service Request, ${volunteer.name}!</h2>
      <p>A food donation needs to be transported:</p>
      <p><strong>Pickup Location:</strong> ${pickupAddress}</p>
      <p><strong>Delivery Location:</strong> ${deliveryAddress}</p>
      <p><strong>Items:</strong></p>
      <ul>
        ${items.map(item => `<li>${item.name} - ${item.quantity}${item.unit}</li>`).join('')}
      </ul>
      <p><strong>Donor:</strong> ${donor.name} (${donor.phone})</p>
      <p><strong>NGO:</strong> ${ngo.name} (${ngo.phone})</p>
      <p>Please log in to FoodBridge to accept this request.</p>
    `,
  }),

  pickupConfirmed: ({ donor, ngo, volunteer }) => ({
    subject: 'Food Picked Up Successfully',
    html: `
      <h2>Pickup Confirmed!</h2>
      <p><strong>${volunteer.name}</strong> has successfully picked up the donation from ${donor.name}.</p>
      <p>The food is now on its way to <strong>${ngo.name}</strong>.</p>
      <p>Thank you for your contribution!</p>
    `,
  }),

  deliveryComplete: ({ donor, ngo, volunteer }) => ({
    subject: 'Delivery Complete - Thank You!',
    html: `
      <h2>Delivery Successful!</h2>
      <p>The food donation has been successfully delivered to <strong>${ngo.name}</strong>.</p>
      <p><strong>Thank you for making a difference:</strong></p>
      <ul>
        <li>Donor: ${donor.name}</li>
        <li>NGO: ${ngo.name}</li>
        <li>Volunteer: ${volunteer.name}</li>
      </ul>
      <p>Together, we're reducing food waste and feeding those in need!</p>
      <p>Best regards,<br>The FoodBridge Team</p>
    `,
  }),
};

// Send email function - NOW ACCEPTS SINGLE DATA OBJECT
export const sendEmail = async (to, templateName, data) => {
  try {
    if (!templates[templateName]) {
      throw new Error(`Email template '${templateName}' not found`);
    }

    const { subject, html } = templates[templateName](data);

    const mailOptions = {
      from: `FoodBridge <${process.env.SMTP_USER}>`,
      to,
      subject,
      html,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`✅ Email sent to ${to}: ${info.messageId}`);
    return info;
  } catch (error) {
    console.error(`❌ Email send failed to ${to}:`, error.message);
    throw error;
  }
};

// Bulk email function for notifying all volunteers
export const sendBulkEmail = async (recipients, templateName, dataArray) => {
  const promises = recipients.map((email, index) =>
    sendEmail(email, templateName, dataArray[index])
  );
  return await Promise.allSettled(promises);
};
