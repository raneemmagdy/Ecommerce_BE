/* eslint-disable prettier/prettier */
import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UserModule,CategoryModule, SubCategoryModule, BrandModule,CouponModule, CartModule, OrderModule,ProductModule,WishlistModule, ReviewModule, GatewayModule } from './Modules';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { Connection } from 'mongoose';
import { GlobalModule } from './global.module';
import {ThrottlerModule } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { CoreModule } from './Core/core.module';
import { GraphQlConfigModule } from './GraphQl/graphQl.config';
import { GqlThrottlerGuard } from './Common/Guards/GqlThrottlerGuard';


@Module({
  imports: [

    ThrottlerModule.forRoot([{
      name: 'short',
      ttl: 60000,
      limit: 3,
    },
    {
      name: 'medium',
      ttl: 100000,
      limit: 20
    },
    {
      name: 'long',
      ttl: 200000,
      limit: 100
    }]),
    ConfigModule.forRoot({
      envFilePath:'./config/.env',
      isGlobal:true
    }),
    MongooseModule.forRoot(process.env.MONGO_DB_URI as string,{
      onConnectionCreate:(connection:Connection)=>{
        connection.on('connected',()=>console.log('Mongo DB Connected Successfully'))
        connection.on('open',()=>console.log('Mongo DB Open Successfully'))
        connection.on('disconnected',()=>console.log('Mongo DB disConnected'))
        connection.on('reconnected',()=>console.log('Mongo DB reConnected Successfully'))
        connection.on('disconnecting',()=>console.log('Mongo DB disconnecting'))
      }
    }),
    CoreModule,
    GraphQlConfigModule,
    GlobalModule,
    UserModule,
    CategoryModule,
    SubCategoryModule,
    BrandModule,
    ProductModule,
    CouponModule,
    CartModule,
    OrderModule,
    WishlistModule,
    ReviewModule,
    GatewayModule

  
  ],
  controllers: [AppController],
  providers: [AppService, {
    provide: APP_GUARD,
    useClass: GqlThrottlerGuard,
  }],
})
export class AppModule {}
