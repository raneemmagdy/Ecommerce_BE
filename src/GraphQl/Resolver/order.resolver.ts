/* eslint-disable prettier/prettier */
import { Query, Resolver } from "@nestjs/graphql";
import { OrderService } from "src/Modules/order/order.service";
import { OrderTypes } from "../Types/order.types";

@Resolver()
export class OrderResolver{
    constructor(private readonly _orderService:OrderService){}
    @Query(()=>OrderTypes,
    {name:'listOfOrders',description:"List Of Orders"}
    )
    async listOfOrders(){
        return await this._orderService.getAllOrders()
    }
}