/* eslint-disable prettier/prettier */
import { FilterQuery, Model, PopulateOptions, Types, UpdateQuery } from "mongoose";
import { IfindOptions } from "src/Common/Types/db.types";

export abstract class DatabaseRepository<TDocument> {
    constructor(private readonly _model: Model<TDocument>) { }
    async create(data: Partial<TDocument>): Promise<TDocument> {
        return this._model.create(data)
    }
    async findOne(query: FilterQuery<TDocument>,populate?:PopulateOptions[]): Promise<TDocument | null> {
        return this._model.findOne(query).populate(populate||[])
    }
    async findById(id: Types.ObjectId): Promise<TDocument | null> {
        return this._model.findById(id)
    }
    async findOneAndUpdate(query: FilterQuery<TDocument>, data: Partial<TDocument>): Promise<TDocument | null> {
        return this._model.findOneAndUpdate(query, data, { new: true })
    }
    async findOneAndDelete(query: FilterQuery<TDocument>): Promise<TDocument | null> {
        return this._model.findOneAndDelete(query)
    }
    async find({ filter = {}, populate = [], page = 1, sort = '', select = '' }: IfindOptions<TDocument>) {
        const query = this._model.find(filter)
        if (populate) {
            query.populate(populate)
        }
        if (sort) {
            query.sort(sort.replaceAll(',', ' '))

        }
        if (select) {
            query.select(select.replaceAll(',', ' '))

        }
        if (!page) {
            return query
        }

        const limit = 2
        const skip = (page - 1) * limit
        const total = await this._model.countDocuments(filter);
        const result = await query.skip(skip).limit(limit)

        return {
          result,
          total,
          page:Number(page),
          limit
        };
    }
    async updateMany(query: FilterQuery<TDocument>, data: UpdateQuery<TDocument>): Promise<void> {
        await this._model.updateMany(query, data);
    }
    async deleteMany(query: FilterQuery<TDocument>): Promise<void> {
        await this._model.deleteMany(query);
    }

}