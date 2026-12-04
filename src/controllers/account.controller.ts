import type { Response, NextFunction, Request } from "express";

import { getAllAccounts, setTournamentHost } from "../services/account.service";
import { getAccountsSchema } from "../schemas/accountSchema";
import { tournamentHostSchema } from "../schemas/tournamentSchema";
import { ApiResponse } from "../utils/api-response";

const fetchAllAccounts = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const parsed = getAccountsSchema.parse(req.query);
        const data = await getAllAccounts(req.models.Account, parsed);
        ApiResponse.ok(res, "Accounts fetched successfully", data)
    } catch (error) {
        next(error);
    }
};

const setTournamentHostController = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const parsed = tournamentHostSchema.parse(req.body);
        const data = await setTournamentHost(req.models.Account, String(req.params.id), parsed.canHostTournament);
        return ApiResponse.ok(res, "Tournament host updated", data);
    } catch (error) {
        next(error);
    }
};

export { fetchAllAccounts, setTournamentHostController };