/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import * as CryptoJS from 'crypto-js'
export const Encrypt=(plainText:string,SECRET_KEY:string=process.env.SECRET_KEY_PHONE as string):string=>{
    return CryptoJS.AES.encrypt(plainText, SECRET_KEY).toString()
}
export const Decrypt=(chipherText:string,SECRET_KEY:string=process.env.SECRET_KEY_PHONE as string):string=>{
    return CryptoJS.AES.decrypt(chipherText, SECRET_KEY).toString(CryptoJS.enc.Utf8)
}