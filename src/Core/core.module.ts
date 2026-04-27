/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/require-await */

import { createKeyv } from "@keyv/redis";
import { CacheModule } from "@nestjs/cache-manager";
import { Module } from "@nestjs/common";

@Module({
    imports:[
      CacheModule.registerAsync({
        useFactory:async ()=>{
            return{
                stores:[createKeyv(process.env.REDIS_URI)]
            }
        },
        isGlobal:true
      })
    ]
})

export class CoreModule{}