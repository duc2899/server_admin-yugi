import axios from "axios";
import { Model } from "mongoose";
import { ITournament } from "../models/tournament";
import { GetTournamentOptions, GetTournamentDetail } from "../types/tournament";
import { DataEnv } from "../types/common";
import { STATUS_CODES } from "../constants/status-codes";
import throwError from "../utils/throwError";

// Lobby HTTP (servlet port), not the socket.io port. Create must hit this process:
// its Mongo DB is yugi_dev or yugi. The admin UI list already follows x-data-env.
const lobbyHttp = (dataEnv: DataEnv) =>
    dataEnv === "dev"
        ? process.env.LOBBY_HTTP_DEV || "http://128.199.130.222:8611"
        : process.env.LOBBY_HTTP_LIVE || "http://128.199.130.222:8511";

const getAllTournamentsService = async (Tournament: Model<ITournament>, options: GetTournamentOptions) => {
    const { page = 1, limit = 10, name, type, status } = options;
    const skip = (page - 1) * limit;

    const query: any = {};
    if (name) query.name = { $regex: name.trim(), $options: "i" };
    if (type) query.type = type;
    if (status) query.status = status;

    const [data, total] = await Promise.all([
        Tournament.find(query)
            .sort({ createdTime: -1 })
            .select("-roundMatches -roundPlayerIds")
            .skip(skip)
            .limit(limit)
            .lean(),
        Tournament.countDocuments(query)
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

const getTournamentDetailService = async (Tournament: Model<ITournament>, { id }: GetTournamentDetail) => {
    const converId = Number(id);

    const [tournament] = await Tournament.aggregate([
        { $match: { _id: converId } },

        {
            $lookup: {
                from: "account",
                localField: "registers.playerId",
                foreignField: "_id",
                as: "registerPlayers"
            }
        },

        {
            $lookup: {
                from: "account",
                localField: "roundPlayerIds",
                foreignField: "_id",
                as: "roundPlayers"
            }
        },

        {
            $project: {
                name: 1,
                bannishCardCodes: 1,
                createdTime: 1,
                desc: 1,
                image: 1,
                limitNumberPlayers: 1,
                roundIndex: 1,
                roundStartedTime: 1,
                rubyFee: 1,
                rubyReward: 1,
                sponser: 1,
                status: 1,
                tournamentStartedTime: 1,
                type: 1,
                updatedTime: 1,
                winPlayerId: 1,
                schemaVersion: 1,
                phase: 1,
                prizes: 1,
                thirdPlaceMode: 1,
                finalMode: 1,
                finalScheduledTime: 1,
                bettingEnabled: 1,
                betMultiplier: 1,
                betMin: 1,
                betMax: 1,
                checkInSeconds: 1,
                useGlobalBanish: 1,
                registrationStart: 1,
                registrationEnd: 1,
                bracketMatches: 1,

                registers: {
                    $map: {
                        input: "$registers",
                        as: "r",
                        in: {
                            playerId: "$$r.playerId",
                            deckId: "$$r.deckId",
                            displayName: {
                                $first: {
                                    $map: {
                                        input: {
                                            $filter: {
                                                input: "$registerPlayers",
                                                as: "p",
                                                cond: { $eq: ["$$p._id", "$$r.playerId"] }
                                            }
                                        },
                                        as: "p",
                                        in: "$$p.displayName"
                                    }
                                }
                            },
                            avatarImage: {
                                $first: {
                                    $map: {
                                        input: {
                                            $filter: {
                                                input: "$registerPlayers",
                                                as: "p",
                                                cond: { $eq: ["$$p._id", "$$r.playerId"] }
                                            }
                                        },
                                        as: "p",
                                        in: "$$p.avatarImage"
                                    }
                                }
                            },
                            coverImage: {
                                $first: {
                                    $map: {
                                        input: {
                                            $filter: {
                                                input: "$registerPlayers",
                                                as: "p",
                                                cond: { $eq: ["$$p._id", "$$r.playerId"] }
                                            }
                                        },
                                        as: "p",
                                        in: "$$p.coverImage"
                                    }
                                }
                            }
                        }
                    }
                },

                roundPlayers: {
                    $map: {
                        input: "$roundPlayers",
                        as: "p",
                        in: {
                            _id: "$$p._id",
                            displayName: "$$p.displayName",
                            avatarImage: "$$p.avatarImage",
                            coverImage: "$$p.coverImage"
                        }
                    }
                }
            }
        }
    ]);
    if (!tournament) {
        return throwError('Tournament not found', 404)
    }

    return tournament;
}

const createTournamentOnLobby = async (dataEnv: DataEnv, body: unknown) => {
    const url = `${lobbyHttp(dataEnv)}/test-tournament/createTournament`;
    let response;
    try {
        response = await axios.post(url, body, {
            headers: { "Content-Type": "application/json" },
            timeout: 20000,
            validateStatus: () => true,
        });
    } catch (err) {
        throwError(`Lobby ${dataEnv} unreachable`, STATUS_CODES.BAD_GATEWAY);
    }
    const data = response?.data;
    if (!response || response.status >= 400 || data?.error) {
        const message = data?.error || data?.message || "Create tournament failed";
        throwError(String(message), STATUS_CODES.BAD_REQUEST);
    }
    return data;
};

export { getAllTournamentsService, getTournamentDetailService, createTournamentOnLobby };