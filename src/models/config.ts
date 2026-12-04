import { Schema } from "mongoose";

import { createMultiDbModel } from "../utils/multiDbModel";

export interface IConfig {
    _id: string;
    data: Record<string, any> | any[]
}

const ConfigSchema: Schema = new Schema<IConfig>(
    {
        _id: { type: String, required: true },
        data: { type: Schema.Types.Mixed, required: true }
    }
)

export const Config = createMultiDbModel<IConfig>("config", ConfigSchema, "config");
