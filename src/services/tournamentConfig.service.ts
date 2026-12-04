import { Model } from "mongoose";
import { IConfig } from "../models/config";

export const PRIZE_CONFIG_ID = "tournament.prize.default";
export const BANISH_CONFIG_ID = "tournament.global.banish";

const prizeDefaults = {
    rank1: 1000,
    rank2: 500,
    rank3: 250,
    rank4: 100,
    rank5to8: 50,
    rank9to16: 20,
    qualifier: 10,
    betMultiplier: 5,
    checkInSeconds: 180,
    betMin: 10,
    betMax: 1000,
};

export const getPrizeConfig = async (Config: Model<IConfig>) => {
    const doc = await Config.findById(PRIZE_CONFIG_ID).lean();
    return { ...prizeDefaults, ...(doc?.data || {}) };
};

export const savePrizeConfig = async (Config: Model<IConfig>, data: Record<string, number>) => {
    const saved = await Config.findByIdAndUpdate(
        PRIZE_CONFIG_ID,
        { data },
        { new: true, upsert: true, setDefaultsOnInsert: true }
    ).lean();
    return saved?.data || data;
};

export const getGlobalBanish = async (Config: Model<IConfig>) => {
    const doc = await Config.findById(BANISH_CONFIG_ID).lean();
    const data = (doc?.data || {}) as { version?: number; cardCodes?: string[] };
    return {
        version: data.version || 0,
        cardCodes: data.cardCodes || [],
    };
};

export const saveGlobalBanish = async (Config: Model<IConfig>, cardCodes: string[]) => {
    const current = await getGlobalBanish(Config);
    const data = {
        version: (current.version || 0) + 1,
        cardCodes,
    };
    await Config.findByIdAndUpdate(
        BANISH_CONFIG_ID,
        { data },
        { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    return data;
};
