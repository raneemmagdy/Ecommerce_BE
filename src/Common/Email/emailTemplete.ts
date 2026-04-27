/* eslint-disable prettier/prettier */
export const emailTemplate = (emailSubject: string, name: string, body: string) => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    body {
      font-family: 'Inter', sans-serif;
      background-color: #0d0d0d;
      color: #eaeaea;
      margin: 0;
      padding: 0;
    }
    .email-container {
      max-width: 600px;
      margin: 40px auto;
      background-color: #1a1a2e;
      border-radius: 12px;
      box-shadow: 0 4px 15px rgba(58, 12, 163, 0.4);
      overflow: hidden;
    }
    .header {
      background: linear-gradient(135deg, #ff007f, #590fb7, #1e90ff);
      color: #ffffff;
      padding: 40px 30px;
      text-align: center;
    }
    .header h1 {
      margin: 0;
      font-size: 26px;
      font-weight: 600;
      letter-spacing: -0.5px;
    }
    .content {
      padding: 30px;
    }
    .content p {
      margin: 20px 0;
      font-size: 16px;
      line-height: 1.6;
      color: #c0c0c0;
    }
    .highlight {
      color: #ff007f;
      font-weight: 600;
    }
    .footer {
      background-color: #222;
      text-align: center;
      padding: 20px;
      font-size: 14px;
      color: #aaaaaa;
      border-top: 1px solid #333;
    }
    .otp-box {
      margin: 20px 0;
      padding: 15px;
      background-color:rgba(58, 12, 163, 0.4);
      border-radius: 8px;
      text-align: center;
      font-size: 24px;
      font-weight: bold;
      color: #fff;  
      letter-spacing: 4px;
    }
    .footer a {
      color: #1e90ff;
      text-decoration: none;
      font-weight: 500;
    }
    .footer a:hover {
      text-decoration: underline;
    }
  </style>
</head>
<body>
  <div class="email-container">
    <div class="header">
      <h1>${emailSubject}</h1>
    </div>
    <div class="content">
      <p>Hi <span class="highlight">${name}</span>,</p>
      ${body}
    </div>
    <div class="footer">
      <p>&copy; 2024 E-Commerce. All rights reserved.</p>
      <p><a href="#">Unsubscribe</a> | <a href="#">Privacy Policy</a></p>
    </div>
  </div>
</body>
</html>
`;
