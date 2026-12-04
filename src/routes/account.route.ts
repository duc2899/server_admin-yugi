import router from "express";
import authMiddleware from "../middlewares/auth.middleware";
import { fetchAllAccounts, setTournamentHostController } from "../controllers/account.controller";
import roleMiddleware from "../middlewares/roleMiddleware";
import { RoleAccount } from "../models/accountAdmin";
import { cacheMiddleware } from "../middlewares/cache.middleware";
import { withDataEnv } from "../middlewares/withDataEnv";

const accountRoute = router.Router();

/**
 * @swagger
 * /api/v1/accounts:
 *   get:
 *     summary: Get all accounts
 *     tags: [Accounts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: key
 *         schema:
 *           type: string
 *         required: false
 *         description: Key search displayName, email and code
 * 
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
 *     responses:
 *       200:
 *         description: Success
 */
accountRoute.get(
    "/",
    authMiddleware,
    withDataEnv, // thêm ngay sau authMiddleware
    roleMiddleware(RoleAccount.ADMIN, RoleAccount.NORMAL),
    cacheMiddleware({
        ttl: 5,
        prefix: "accounts-list",
        tag: "accounts",
        skipAuth: true,
    }),
    fetchAllAccounts
);

accountRoute.put(
    "/:id/tournament-host",
    authMiddleware,
    withDataEnv,
    roleMiddleware(RoleAccount.ADMIN),
    setTournamentHostController
);

export default accountRoute;