/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */

import { OnGatewayConnection, OnGatewayDisconnect, OnGatewayInit, WebSocketGateway, WebSocketServer } from "@nestjs/websockets";
import { Types } from "mongoose";
import { Socket, Server } from "socket.io";
import { TokenService } from "src/Common/Services";
import { TokenTypes } from "src/Common/Types";
import { reachToken } from "src/Common/Utils/socket.auth";
import { connectedUsers, UserDocumentType } from "src/DB/Models";
export interface IAuthSocket extends Socket {
    user: UserDocumentType
}
@WebSocketGateway({
    cors: {
        origin: "*"
    },
    namespace: 'realtime'
})
export class RealtimeGateway implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect {

    @WebSocketServer()
    private server: Server

    constructor(private readonly _tokenService: TokenService) { }

    afterInit() {
        console.log("RealtimeGateway Started 👌");
    }
    async handleConnection(client: Socket): Promise<void> {
        try {
            console.log(`client connected ${client.id}`);
            const authorization = reachToken(client)
            const user = await this._tokenService.decodeToken({ authorization, tokenType: TokenTypes.access })
            connectedUsers.set(user._id.toString(), client.id)
            client['user'] = user
        } catch (error) {
            client.emit('exception', error)
        }

    }
    handleDisconnect(client: IAuthSocket) {
        console.log(`client disConnected ${client.id}`);
        connectedUsers.delete(client.user._id.toString())
    }

    emitStockChanges(data: { productId: Types.ObjectId, stock: number } | { productId: Types.ObjectId, stock: number }[]): void {
        try {
            this.server.emit('changeStock', data)
        } catch (error) {
            this.server.emit('error', error)
        }
    }

}