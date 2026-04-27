/* eslint-disable prettier/prettier */
import { FilterQuery,  PopulateOptions } from "mongoose";
export interface IfindOptions<TDocument> {
    filter?: FilterQuery<TDocument>;
    populate?: PopulateOptions[];
    select?:string;
    page?:number;
    sort?:string
  }