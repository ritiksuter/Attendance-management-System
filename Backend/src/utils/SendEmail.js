import dotenv from 'dotenv';

dotenv.config({
  path: './.env'
});

import { Resend } from 'resend';

// const resend = new Resend("re_TnbpAk4U_QJExQd2t37V97wPgrHacvXWe");
const resend = new Resend(process.env.RESEND_API_KEY);

// console.log(process.env.RESEND_API_KEY);

export const getResendClient = () => {
  if (!process.env.RESEND_API_KEY) {
    throw new Error("RESEND_API_KEY is missing!");
  }
  return new Resend(process.env.RESEND_API_KEY);
};

export const sendEmail = async ({ to, subject, html, from }) => {
  try {
    const response = await resend.emails.send({
      from: from || "Acme <onboarding@resend.dev>",
      to,
      subject,
      html,
    });

    console.log("📧 Email sent:", response);
    return response;
  } 
  catch (error) {
    console.error("Error sending email:", error);
    throw new Error("Email could not be sent");
  }
};