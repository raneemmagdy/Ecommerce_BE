/* eslint-disable prettier/prettier */
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { config } from 'dotenv'
import { resolve } from 'path'
import * as express from 'express'
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';

config({ path: resolve('config/.env') })
async function bootstrap() {

  const app = await NestFactory.create(AppModule);
  app.use('/uploads', express.static(resolve('./uploads')))
  const port = process.env.PORT ?? 8000
  //***************************helmet */
  app.use(helmet());
  //***************************Cors */
  app.enableCors();
  
  //***************************swagger */
  const swagger = new DocumentBuilder()
    .setTitle('E-Commerce APIs')
    .setDescription('This API provides a complete backend for an E-Commerce platform, including user authentication, product and brand management, category handling, and order processing. It supports role-based access control for admins and users, data validation, and secure operations with encrypted sensitive fields.')
    .addServer(`http://localhost:${port}`)
    .setVersion('1.0')
    .addSecurity('user-token', {
      type: 'apiKey',
      in: 'header',
      name: 'Authorization',
      description: 'Enter token with **Bearer** prefix, e.g., Bearer <JWT>',
    })
    .addSecurity('admin-token', {
      type: 'apiKey',
      in: 'header',
      name: 'Authorization',
      description: 'Enter token with **Admin** prefix, e.g., Admin <JWT>',
    })
    .build()
  const documentation = SwaggerModule.createDocument(app, swagger)
  SwaggerModule.setup('swagger', app, documentation)

  //***************************Server */
  await app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
  });
}
bootstrap();
