import router from "express";
import { createTournamentController, getAllTournamentController, getGlobalBanishController, getPrizeConfigController, getTournamentDetailController, saveGlobalBanishController, savePrizeConfigController } from "../controllers/tournament.controller";
import { clearCacheAfterSuccess } from "../middlewares/clearCacheAfter.middleware";
import roleMiddleware from "../middlewares/roleMiddleware";
import { RoleAccount } from "../models/accountAdmin";
import authMiddleware from "../middlewares/auth.middleware";
import { cacheMiddleware } from "../middlewares/cache.middleware";
import { withDataEnv } from "../middlewares/withDataEnv";

const tournamentRoute = router.Router();

tournamentRoute.post(
    "/",
    authMiddleware,
    withDataEnv,
    roleMiddleware(RoleAccount.ADMIN),
    clearCacheAfterSuccess("tournaments"),
    createTournamentController
);
tournamentRoute.get("/config/prizes", authMiddleware, withDataEnv, roleMiddleware(RoleAccount.ADMIN, RoleAccount.NORMAL), getPrizeConfigController);
tournamentRoute.put("/config/prizes", authMiddleware, withDataEnv, roleMiddleware(RoleAccount.ADMIN), savePrizeConfigController);
tournamentRoute.get("/config/global-banish", authMiddleware, withDataEnv, roleMiddleware(RoleAccount.ADMIN, RoleAccount.NORMAL), getGlobalBanishController);
tournamentRoute.put("/config/global-banish", authMiddleware, withDataEnv, roleMiddleware(RoleAccount.ADMIN), saveGlobalBanishController);

/**
 * @swagger
 * /api/v1/tournaments:
 *   get:
 *     summary: Get all tournaments
 *     tags: [Tournaments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: number
 *           default: 1
 *         required: false
 *         description: Page number
 *
 *       - in: query
 *         name: limit
 *         schema:
 *           type: number
 *           default: 10
 *         required: false
 *         description: Limit response
 * 
 *       - in: query
 *         name: name
 *         schema:
 *           type: string
 *         required: false
 *         description: Name of tournament
 * 
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *         required: false
 *         description: Status of tournament
 * 
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *         required: false
 *         description: Type of tournament
 * 
 *     responses:
 *       200:
 *         description: Success
 */
tournamentRoute.get(
    "/",
    authMiddleware,
    withDataEnv,
    cacheMiddleware({
        ttl: 5,
        prefix: "tournaments-list",
        tag: "tournaments",
        skipAuth: true,
    }),
    getAllTournamentController
);

/**
 * @swagger
 * /api/v1/tournaments/{id}:
 *   get:
 *     summary: Get tournament detail
 *     tags: [Tournaments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Tournament ID
 *     responses:
 *       200:
 *         description: Success
 *       404:
 *         description: Tournament not found
 */
tournamentRoute.get(
    "/:id",
    authMiddleware,
    withDataEnv,
    cacheMiddleware({
        ttl: 5,
        prefix: "tournament-detail",
        tag: "tournament-detail",
        skipAuth: true,
    }),
    getTournamentDetailController
);

export default tournamentRoute;