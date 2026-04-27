/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */

import { ApolloDriver, ApolloDriverConfig } from "@nestjs/apollo";
import { Module } from "@nestjs/common";
import { GraphQLModule } from "@nestjs/graphql";
import { OrderResolver } from "./Resolver/order.resolver";
import { OrderModule } from "src/Modules";

@Module({
    imports:[
        GraphQLModule.forRoot<ApolloDriverConfig>({
            driver:ApolloDriver,
            autoSchemaFile:'src/schema.gql',
            context: ({ req, res }) => ({ req, res }),
        }),
        OrderModule
    ],

    providers:[OrderResolver]
})
export class GraphQlConfigModule{
    
}