const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 465,
  secure: true,
  auth: {
    user: "howtosell.leads@gmail.com",
    pass: process.env.pass,
  },
  tls: {
    rejectUnauthorized: false,
  },
  connectionTimeout: 1 * 60 * 1000,
});

const capitalizeFirstLetter = (string) => {
  if (!string) return "";
  return string.charAt(0).toUpperCase() + string.slice(1).toLowerCase();
};

const confirmationEmail = async (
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
  const formattedName = capitalizeFirstLetter(name);

  const mailOptions = {
    from: "howtosell.leads@gmail.com",
    to: email,
    subject: "New Customer Form Submission",
    html: `
      <!DOCTYPE html>
      <html lang="en">
        <head>
          <meta charset="UTF-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          <title>Confirmation Email</title>
        </head>
        <body>
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border-radius: 10px; color: black;">
            <p style="margin-bottom: 15px; font-size: 16px;">Hi ${formattedName},</p>
            <p style="margin-bottom: 15px; font-size: 16px;">Thank you for reaching out and submitting your application.</p>
            <p style="margin-bottom: 15px; font-size: 16px; font-weight: bold;">Here’s what will happen next:</p>
            <p style="margin-bottom: 15px; font-size: 16px;">1. We’ll review your information to see if what we do aligns with your goals and challenges.</p>
            <p style="margin-bottom: 15px; font-size: 16px;">2. If it’s a match, we’ll be in touch within 24 hours to schedule a call to discuss how we can help.</p>
            <p style="margin-bottom: 15px; font-size: 16px;">
              In the meantime, feel free to explore some of our sales resources here: 
              <a href="https://www.youtube.com/@babaraskary" style="text-decoration: underline; color: #007bff;">https://www.youtube.com/@babaraskary</a>
            </p>
            <p style="margin-bottom: 15px; font-size: 16px;">
              And connect with me on LinkedIn here: 
              <a href="https://www.linkedin.com/in/askary/" style="text-decoration: underline; color: #007bff;">https://www.linkedin.com/in/askary/</a>
            </p>
            <p style="margin-bottom: 15px; font-size: 16px; color:black;">For your reference, here’s a summary of the details you shared:</p>
            
            ${name ? `<p style="margin: 1px; color:black; font-size: 16px;"><strong>• First Name: </strong>${name}</p>` : ""}
            ${lastName ? `<p style="margin: 1px; color:black; font-size: 16px;"><strong>• Last Name: </strong>${lastName}</p>` : ""}
            ${email ? `<p style="margin: 1px; color:black; font-size: 16px;"><strong>• Email: </strong>${email}</p>` : ""}
            ${phone ? `<p style="margin: 1px; color:black; font-size: 16px;"><strong>• Phone Number: </strong>${phone}</p>` : ""}
            ${insta ? `<p style="margin: 1px; color:black; font-size: 16px;"><strong>• Instagram Handle: </strong>${insta}</p>` : ""}
            ${companyName ? `<p style="margin: 1px; color:black; font-size: 16px;"><strong>• Company Name: </strong>${companyName}</p>` : ""}
            ${companyWebsite ? `<p style="margin: 1px; color:black; font-size: 16px;"><strong>• Company Website: </strong>${companyWebsite}</p>` : ""}
            ${role ? `<p style="margin: 1px; color:black; font-size: 16px;"><strong>• Which best describes you?: </strong>${role}</p>` : ""}
            ${teamSize ? `<p style="margin: 1px; color:black; font-size: 16px;"><strong>• Sales Team Size: </strong>${teamSize}</p>` : ""}
            ${goal ? `<p style="margin: 1px; color:black; font-size: 16px;"><strong>• What are you aiming to achieve?: </strong>${goal}</p>` : ""}
            ${challenge ? `<p style="margin: 1px; color:black; font-size: 16px;"><strong>• Biggest sales challenge: </strong>${challenge}</p>` : ""}
            ${urgency ? `<p style="margin: 1px; color:black; font-size: 16px;"><strong>• What makes now the right time?: </strong>${urgency}</p>` : ""}
            ${investment ? `<p style="margin: 1px; color:black; font-size: 16px;"><strong>• Investment range: </strong>${investment}</p>` : ""}
            ${when ? `<p style="margin: 1px; color:black; font-size: 16px;"><strong>• When would you like to start?: </strong>${when}</p>` : ""}

            <br/>
            <p style="font-size: 16px;">Looking forward to reviewing your application and connecting with you soon!</p>
            <br/>
            <p style="font-size: 16px;">Best, <br/> Babar Askary</p>
          </div>
        </body>
      </html>`,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log("Email sent: " + info.response);
  } catch (error) {
    console.error("Error sending email: ", error);
    throw error;
  }
};

module.exports = confirmationEmail;
