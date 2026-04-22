const nodemailer = require("nodemailer");
const pug = require("pug");
const { htmlToText } = require("html-to-text");
const { text } = require("express");
module.exports = class Email {
  constructor(user, url) {
    this.to = user.email;
    this.firstName = user.name.split(" ")[0];
    this.url = url;
    this.from = `Owais Niaz <${process.env.EMAIL_FROM}>`;
  }

  newTransport() {
    if (process.env.NODE_ENV === "production") {
      return nodemailer.createTransport({
        service: "SendGrid",
        auth: {
          user: process.env.SENDGRID_USERNAME,
          pass: process.env.SENDGRID_PASSWORD,
        },
      });
    }

    return nodemailer.createTransport({
      // service: "Gmail",
      host: process.env.EMAIL_HOST,
      port: process.env.EMAIL_PORT,
      auth: {
        user: process.env.EMAIL_USERNAME,
        pass: process.env.EMAIL_PASSWORD,
      },
    });
    //receives a teplate and subject and then send the email
  }
  async send(template, subject) {
    const html = pug.renderFile(`${__dirname}/../views/email/${template}.pug`, {
      firstName: this.firstName,
      url: this.url,
      subject,
    });
    const mailOptions = {
      from: this.from,
      to: this.to,
      subject,
      html,
      text: htmlToText(html),
    };
    await this.newTransport().sendMail(mailOptions);
    //  this.createTransport().sendMail({
    //1) Render HTML based on a pug template
    //2) Define email options
    //3) Create a transport and send email
  }

  async sendWelcome() {
    await this.send("welcome", "Welcome to the Natours family!");
  }
  async sendPasswordReset() {
    await this.send(
      "passwordReset",
      "Your password reset token (valid for only 10 minutes)",
    );
  }
};
// const sendEmail = async (options) => {
//   //A transporter is an object that handles the connection to your email service and sends messages on your behalf. You create one transporter and reuse it for all your emails.
//   // 1) Create a transporter

//   const transporter = nodemailer.createTransport({
//     // service: "Gmail",
//     host: process.env.EMAIL_HOST,
//     port: process.env.EMAIL_PORT,
//     auth: {
//       user: process.env.EMAIL_USERNAME,
//       pass: process.env.EMAIL_PASSWORD,
//     },
//     //Activte in gmail "less secure app options"
//     // we are going to use special development service
//     //which basically fakes to send email to real addresses but reality this email ends up trap in a developement inbox
//   });
//   // 2) Define the email options
//   const mailOptions = {
//     from: "Owais Niaz <hello@owais.io>",
//     to: options.email,
//     subject: options.subject,
//     text: options.message,
//   };
//   // 3) Actually sends the email
//   await transporter.sendMail(mailOptions);
// };

// module.exports = sendEmail;
