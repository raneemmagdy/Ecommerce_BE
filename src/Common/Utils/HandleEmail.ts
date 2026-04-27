/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-misused-promises */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable prefer-const */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
import { EventEmitter } from 'node:events';
import { sendEmailByNodemailer,emailTemplate } from '../Email/index';
import { BadRequestException } from '@nestjs/common';
class MyEmitter extends EventEmitter {}
export const emailEvent = new MyEmitter();
emailEvent.on("ConfirmEmail", async (data) => {
  let { name, email,otp } = data;
  const success = await sendEmailByNodemailer({to:email,subject:"Confirm Email",
    html:emailTemplate(
        "Confirm Email",
        name,
        `<p>Thank you for joining <strong>E-Commerce App</strong>! Use the code below to verify your email address:</p>
         <div class="otp-box">${otp}</div>
         <p>If you didn’t request this, please ignore this email or contact support if you have questions.</p>
         <p>Best,<br>The E-Commerce App Team</p>`
      )
  });
  if(!success ){new BadRequestException('Error in Sending Email')}

});
emailEvent.on("ForgetPassword", async (data) => {
  let { name, email,otp } = data;
  const success = await sendEmailByNodemailer({to:email,subject:"Forget Password",
    html:emailTemplate(
        "Forget Password Email ",
        name,
        `<p>We received a request to reset the password for your account. Use the code below to reset your password:</p>
         <div class="otp-box">${otp}</div>
         <p>If you didn’t request this, please ignore this email or contact support if you have any concerns.</p>
         <p>Best regards,<br>The E-Commerce App Team</p>`
      )
  });
  if(!success ){new BadRequestException('Error in Sending Email')}

});
