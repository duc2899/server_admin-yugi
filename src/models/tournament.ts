import { Schema } from "mongoose";
import { createMultiDbModel } from "../utils/multiDbModel";
interface IRegester {
    playerId: string;
    deckId: string;
    createdTime: Date;
}

export interface ITournament {
    _id: string;
    name: string;
    bannishCardCodes: string[];
    createdTime: Date;
    desc: string | null;
    image: string | null;
    limitNumberPlayers: number;
    registers: IRegester[];
    roundIndex: number;
    roundMatches: string[];
    roundPlayerIds: string[];
    roundStartedTime: Date;
    rubyFee: number;
    rubyReward: number;
    sponser: string | null;
    status: string;
    tournamentStartedTime: Date;
    type: string;
    updatedTime: Date;
    winPlayerId: string | null;
    matchFormat?: string;
    intermissionSeconds?: number;
    schemaVersion?: number;
    phase?: string;
    prizes?: Record<string, number>;
    thirdPlaceMode?: string;
    finalMode?: string;
    bettingEnabled?: boolean;
    bracketMatches?: unknown[];
}

const tournamentSchema = new Schema<ITournament>({
    _id: { type: String, required: true },
    name: { type: String, required: true },
    bannishCardCodes: { type: [String], required: true },
    createdTime: { type: Date, required: true, default: Date.now },
    desc: { type: String, default: null },
    image: { type: String, default: null },
    limitNumberPlayers: { type: Number, required: true },
    registers: { type: [{ playerId: String, deckId: String, createdTime: Date }], default: [] },
    roundIndex: { type: Number, default: 0 },
    roundMatches: { type: [String], default: [] },
    roundPlayerIds: { type: [String], default: [] },
    roundStartedTime: { type: Date },
    rubyFee: { type: Number, required: true },
    rubyReward: { type: Number, required: true },
    sponser: { type: String, default: null },
    status: { type: String, required: true },
    tournamentStartedTime: { type: Date },
    type: { type: String, required: true },
    updatedTime: { type: Date, default: Date.now },
    winPlayerId: { type: String, default: null },
    matchFormat: { type: String, default: "BO1" },
    intermissionSeconds: { type: Number, default: 120 },
    schemaVersion: { type: Number },
    phase: { type: String },
    prizes: { type: Schema.Types.Mixed },
    thirdPlaceMode: { type: String },
    finalMode: { type: String },
    bettingEnabled: { type: Boolean },
    bracketMatches: { type: [Schema.Types.Mixed], default: [] },
});

export const Tournament = createMultiDbModel<ITournament>("tournament", tournamentSchema, "tournament");
