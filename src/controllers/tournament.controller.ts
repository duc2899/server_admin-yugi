import type { Response, NextFunction, Request } from 'express';

import { createTournamentOnLobby, getAllTournamentsService, getTournamentDetailService } from '../services/tournament.service';
import { getGlobalBanish, getPrizeConfig, saveGlobalBanish, savePrizeConfig } from '../services/tournamentConfig.service';
import { getTournamentSchema, getTournamentDetail, prizeConfigSchema, globalBanishSchema } from '../schemas/tournamentSchema';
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

const getPrizeConfigController = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const data = await getPrizeConfig(req.models.Config);
        return ApiResponse.ok(res, "Prize config fetched", data);
    } catch (error) {
        next(error);
    }
};

const savePrizeConfigController = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const parsed = prizeConfigSchema.parse(req.body);
        const data = await savePrizeConfig(req.models.Config, parsed);
        return ApiResponse.ok(res, "Prize config saved", data);
    } catch (error) {
        next(error);
    }
};

const getGlobalBanishController = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const data = await getGlobalBanish(req.models.Config);
        return ApiResponse.ok(res, "Global banish fetched", data);
    } catch (error) {
        next(error);
    }
};

const saveGlobalBanishController = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const parsed = globalBanishSchema.parse(req.body);
        const data = await saveGlobalBanish(req.models.Config, parsed.cardCodes);
        return ApiResponse.ok(res, "Global banish saved", data);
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

export {
    getAllTournamentController,
    getTournamentDetailController,
    createTournamentController,
    getPrizeConfigController,
    savePrizeConfigController,
    getGlobalBanishController,
    saveGlobalBanishController,
};