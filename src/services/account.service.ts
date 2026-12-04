import { Model } from "mongoose";
import { IAccount } from "../models/account";
import { GetAccountsOptions } from "../types/account";
import throwError from "../utils/throwError";
import { STATUS_CODES } from "../constants/status-codes";

const getAllAccounts = async (Account: Model<IAccount>, options: GetAccountsOptions) => {
    const { page = 1, limit = 10, key } = options;
    const skip = (page - 1) * limit;

    const query: any = {};

    if (key?.trim()) {
        const k = key.trim();

        query.$or = [
            { displayName: { $regex: k, $options: "i" } },
            { email: { $regex: k, $options: "i" } },
            { code: { $regex: k, $options: "i" } },
        ];
    }

    const [data, total] = await Promise.all([
        Account.find(query)
            .sort({ createdTime: -1 })
            .select("-password")
            .skip(skip)
            .limit(limit)
            .lean(),
        Account.countDocuments(query)
    ]);
    return {
        data,
        pagination: {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit)
        }
    };
}

const setTournamentHost = async (Account: Model<IAccount>, id: string, canHostTournament: boolean) => {
    const updated = await Account.findByIdAndUpdate(
        id,
        { canHostTournament },
        { new: true }
    ).select("_id canHostTournament").lean();
    if (!updated) {
        const numeric = Number(id);
        if (!Number.isNaN(numeric)) {
            const second = await Account.findByIdAndUpdate(
                numeric,
                { canHostTournament },
                { new: true }
            ).select("_id canHostTournament").lean();
            if (second) {
                return second;
            }
        }
        return throwError("Account not found", STATUS_CODES.NOT_FOUND);
    }
    return updated;
};

export { getAllAccounts, setTournamentHost };