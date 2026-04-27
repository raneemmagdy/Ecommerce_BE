/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-call */
import {createTransport,SendMailOptions} from 'nodemailer'
export const sendEmailByNodemailer=async(data:SendMailOptions):Promise<boolean>=>{
    const transporter = createTransport({
        service:'gmail',
        auth: {
          user: process.env.EMAIL_SENDER,
          pass: process.env.PASSWORD_FOR_EMAIL_SENDER,
        },
      });
      

     const info = await transporter.sendMail({
          from: `"E-Commerce 🛒" <${process.env.EMAIL_SENDER}>`,
          ...data
     });
      
     if(info.accepted.length>0)return true
     return false
}