/* eslint-disable prettier/prettier */
import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHello(): object {
    return {message:"Welcome To My E-Commerce App 💖"};
  }
}
