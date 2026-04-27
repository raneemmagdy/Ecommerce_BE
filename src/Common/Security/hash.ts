/* eslint-disable prettier/prettier */
import * as bcrypt from 'bcrypt';
export const Hash= (plainText:string,saltRound=process.env.SALT_ROUND as string ):string=>{
    return bcrypt.hashSync(plainText,Number(saltRound))
}

export const Compare=(plainText:string,hashed:string):boolean=>{
    return  bcrypt.compareSync(plainText,hashed)
}