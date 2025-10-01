const nodemailer = require('nodemailer')
import { OAuth2Client } from 'google-auth-library'
require('dotenv').config();  // or import 'dotenv/config' if using ES Modules


const OAUTH_PLAYGROUND = 'https://developers.google.com/oauthplayground'

const sendEmail = async(to: string, subject: string, html: string) => {
  console.log("Comming");
 console.log(to,subject,html)
  const oAuth2Client = new OAuth2Client(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    OAUTH_PLAYGROUND
  )
    let client=oAuth2Client.setCredentials({ refresh_token: process.env.GMAIL_REFRESH_TOKEN })
    console.log("Client",client,oAuth2Client);
  
  try {
    const accessToken = await oAuth2Client.getAccessToken()
     console.log(accessToken,"AccessToken");
    const transport = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        type: 'OAuth2',
        user: process.env.MAIL_SENDER_ADDRESS,
        clientId: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        refreshToken: process.env.GMAIL_REFRESH_TOKEN,
        accessToken:accessToken.token,
      }
    })
    console.log("body",transport)

    const options = {
      from: process.env.MAIL_SENDER_ADDRESS,
      to,
      subject: `Job Seek - ${subject}`,
      html
    }
    
    
    //console.log("Mail Sending");
    const result = await transport.sendMail(options)
    //console.log("Mail sent");
    
    return result
  } catch (err: any) {
    console.error("Email sending failed:", err.response?.data || err.message || err)
  }
  
}

export default sendEmail