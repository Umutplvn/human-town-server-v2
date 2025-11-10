const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 465,
  secure: true,
  auth: {
    user: 'howtosell.leads@gmail.com',
    pass: process.env.pass
  },
  tls: {
    rejectUnauthorized: false
  },
  connectionTimeout: 1 * 60 * 1000
});

const sendEmail = async (
  email,
  name,
  lastName,
  phone,
  insta,
  companyName,
  companyWebsite,
  role,
  teamSize,
  goal,
  challenge,
  urgency,
  investment,
  when
) => {
  const mailOptions = {
    from: 'howtosell.leads@gmail.com',
    to: "babaraskary@gmail.com",
    subject: 'New Customer Form Submission',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border-radius: 10px;">
        <p style="margin-bottom: 15px; font-size: 16px;">Hello Babar,</p>
        <p style="margin-bottom: 15px; font-size: 16px;">There is a potential client for you! Please find their details below.</p>

        ${name ? `<p style="margin-bottom: 10px; font-size: 16px;"><strong>• First Name</strong><br>${name}</p>` : ''}
        ${lastName ? `<p style="margin-bottom: 10px; font-size: 16px;"><strong>• Last Name </strong><br>${lastName}</p>` : ''}
        ${email ? `<p style="margin-bottom: 10px; font-size: 16px;"><strong>• Email</strong><br>${email}</p>` : ''}
        ${phone ? `<p style="margin-bottom: 10px; font-size: 16px;"><strong>• Phone Number</strong><br>${phone}</p>` : ''}
        ${insta ? `<p style="margin-bottom: 10px; font-size: 16px;"><strong>• Instagram Handle</strong><br>${insta}</p>` : ''}
        ${companyName ? `<p style="margin-bottom: 10px; font-size: 16px;"><strong>• Company Name</strong><br>${companyName}</p>` : ''}
        ${companyWebsite ? `<p style="margin-bottom: 10px; font-size: 16px;"><strong>• Company Website</strong><br>${companyWebsite}</p>` : ''}
        ${role ? `<p style="margin-bottom: 10px; font-size: 16px;"><strong>• Which best describes you?</strong><br>${role}</p>` : ''}
        ${teamSize ? `<p style="margin-bottom: 10px; font-size: 16px;"><strong>• Sales Team Size</strong><br>${teamSize}</p>` : ''}
        ${goal ? `<p style="margin-bottom: 10px; font-size: 16px;"><strong>• Main Objective with Sales Training</strong><br>${goal}</p>` : ''}
        ${challenge ? `<p style="margin-bottom: 10px; font-size: 16px;"><strong>• Biggest Sales Challenge</strong><br>${challenge}</p>` : ''}
        ${urgency ? `<p style="margin-bottom: 10px; font-size: 16px;"><strong>• Why is now the right time?</strong><br>${urgency}</p>` : ''}
        ${investment ? `<p style="margin-bottom: 10px; font-size: 16px;"><strong>• Investment Range</strong><br>${investment}</p>` : ''}
        ${when ? `<p style="margin-bottom: 10px; font-size: 16px;"><strong>• When would you like to start?</strong><br>${when}</p>` : ''}

        <p style="font-size: 16px;">Good Luck!</p>
        <p style="margin-top: 20px; font-size: 14px; color: #666; text-align: center;">Best regards,<br>How To Sell Team</p>
        <p style="font-size: 12px; color: #888; text-align: center; margin-top: 10px;">Dublin, Ireland</p>
      </div>`
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent: ' + info.response);
  } catch (error) {
    console.error('Error sending email: ', error);
    throw error;  
  }
};

module.exports = sendEmail;
