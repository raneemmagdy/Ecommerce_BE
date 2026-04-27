/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable prefer-const */
/* eslint-disable @typescript-eslint/no-unsafe-return */
import { Injectable } from "@nestjs/common"
import { Cloudinary } from "../Cloudinary/cloudinary.config"
import { UploadApiOptions, UploadApiResponse } from "cloudinary"

@Injectable()
export class FileUploadService{
    constructor(){}
    private _cloudinary=Cloudinary()
    async uploadFile(file:Express.Multer.File,options?:UploadApiOptions):Promise<UploadApiResponse>{
        return await this._cloudinary.uploader.upload(file.path,options)
    }
    async destroyFile(public_id:string){
        return await this._cloudinary.uploader.destroy(public_id)
    }
    async uploadFiles(files:Express.Multer.File[],options?:UploadApiOptions){
        let attachemnts:{secure_url:string,public_id:string}[]=[]
        for (const file of files) {
            const {secure_url,public_id}=await this.uploadFile(file,options)
            attachemnts.push({secure_url,public_id})
            
        }
        return attachemnts
         
    }
    async destroyFolder(filePath:string){
         await this.destroyFolderAssets(filePath)
         await this._cloudinary.api.delete_folder(filePath)
      
    }
    async destroyFolderAssets(path:string):Promise<void>{
        return await this._cloudinary.api.delete_resources_by_prefix(path)
    }
}