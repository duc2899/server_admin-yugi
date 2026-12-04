import { z } from "zod";

export const getTournamentSchema = z.object({
    name: z.string().optional(),
    type: z.string().optional(),
    status: z.string().optional(),
    page: z.coerce.number().min(1).default(1),
    limit: z.coerce.number().min(1).max(100).default(10),
});

export const getTournamentDetail = z.object({
    id: z.string()
})

const prizeNumber = z.coerce.number().min(0);

export const prizeConfigSchema = z.object({
    rank1: prizeNumber,
    rank2: prizeNumber,
    rank3: prizeNumber,
    rank4: prizeNumber,
    rank5to8: prizeNumber,
    rank9to16: prizeNumber,
    qualifier: prizeNumber,
    betMultiplier: z.coerce.number().min(1),
    checkInSeconds: z.coerce.number().min(30),
    betMin: prizeNumber,
    betMax: prizeNumber,
}).refine((value) => value.betMax >= value.betMin, { message: "betMax must be >= betMin" });

export const globalBanishSchema = z.object({
    cardCodes: z.array(z.string()),
});

export const tournamentHostSchema = z.object({
    canHostTournament: z.boolean(),
});