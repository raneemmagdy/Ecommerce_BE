/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */

import { Socket } from "socket.io"

export function reachToken(client: Socket): string {
    const authorization = client.handshake.auth?.authorization ?? client.handshake.headers?.authorization
    if (!authorization) {
        client.emit('exception', "missing token authorization")
    }
    return authorization
}