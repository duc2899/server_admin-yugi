import type { Response, NextFunction, Request } from 'express';

import { createTournamentOnLobby, getAllTournamentsService, getTournamentDetailService } from '../services/tournament.service';
import { getTournamentSchema, getTournamentDetail } from '../schemas/tournamentSchema';
import { ApiResponse } from '../utils/api-response';


const getAllTournamentController = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const parsed = getTournamentSchema.parse(req.query);
        const data = await getAllTournamentsService(req.models.Tournament, parsed);
        return ApiResponse.ok(res, "Tournaments fetched successfully", data)
    } catch (error) {
        next(error);
    }
};

const getTournamentDetailController = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const parsed = getTournamentDetail.parse(req.params);
        const data = await getTournamentDetailService(req.models.Tournament, parsed);
        return ApiResponse.ok(res, "Tournaments fetched successfully", data)
    } catch (error) {
        next(error);
    }
};

const createTournamentController = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const data = await createTournamentOnLobby(req.dataEnv, req.body);
        return ApiResponse.ok(res, "Tournament created", data);
    } catch (error) {
        next(error);
    }
};

export { getAllTournamentController, getTournamentDetailController, createTournamentController };