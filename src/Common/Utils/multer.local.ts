/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-function-type */
import { BadRequestException } from "@nestjs/common";
import { MulterOptions } from "@nestjs/platform-express/multer/interfaces/multer-options.interface";
import { Request } from "express";
import { existsSync, mkdirSync } from "fs";
import { diskStorage } from "multer";
import { resolve } from "path";

export const localMulterOptions = ({ path = 'General', validation = [], fileSize = 1024 * 1024 }: { path?: string, validation?: string[], fileSize?: number }): MulterOptions => {
   
    const storage = diskStorage({
        destination: (req: Request, file: Express.Multer.File, cb) => {
            const fullPath = resolve(`./uploads/${path}`);
            if (!existsSync(fullPath)) {
                mkdirSync(fullPath, { recursive: true });
            }
            cb(null, fullPath);
        },
        filename: (req: Request, file: Express.Multer.File, cb) => {
            const originalPath = Date.now() + '_' + file.originalname;
            cb(null, originalPath);
        }
    })
    const limits = {fileSize}
    const fileFilter = (req: Request, file: Express.Multer.File, cb: Function) => {
        if (!validation.includes(file.mimetype)) {
            return cb(new BadRequestException("Invalid file format"), false);
        }
        return cb(null, true);

    }
    return { storage, limits, fileFilter }
}
