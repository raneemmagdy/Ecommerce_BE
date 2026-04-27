/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-function-type */
import { BadRequestException } from "@nestjs/common";
import { MulterOptions } from "@nestjs/platform-express/multer/interfaces/multer-options.interface";
import { Request } from "express";
import { diskStorage } from "multer";


export const cloudMulterOptions = ({ validation = [], fileSize = 1024 * 1024 }: { path?: string, validation?: string[], fileSize?: number }): MulterOptions => {
   
    const storage = diskStorage({})
    const limits = {fileSize}
    const fileFilter = (req: Request, file: Express.Multer.File, cb: Function) => {
        if (!validation.includes(file.mimetype)) {
            return cb(new BadRequestException("Invalid file format"), false);
        }
        return cb(null, true);

    }
    return { storage, limits, fileFilter }
}
