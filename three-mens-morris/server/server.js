"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
Object.defineProperty(exports, "__esModule", { value: true });
var express = require("express");
var http = require("http");
var socket_io_1 = require("socket.io");
var userDataModel_1 = require("../src/databases/userDataModel");
var app = express();
var server = http.createServer(app);
var io = new socket_io_1.Server(server, {
    cors: {
        origin: "http://192.168.88.30:6200",
    },
});
var connectedUsers = new Map();
var onlineUsers = new Map();
io.on("connection", function (socket) { return __awaiter(void 0, void 0, void 0, function () {
    return __generator(this, function (_a) {
        console.log("✅ Client connected:", socket.id);
        socket.on("signup", function (data) { return __awaiter(void 0, void 0, void 0, function () {
            var username, password, is_exists, newUser;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        console.log("New signup:", data);
                        username = data.username;
                        password = data.password;
                        if (!connectedUsers.has(socket.id)) {
                            connectedUsers.set(socket.id, username);
                        }
                        return [4 /*yield*/, userDataModel_1.default.findOne({ username: username })];
                    case 1:
                        is_exists = _a.sent();
                        console.log("Checking if user exists:", is_exists);
                        if (is_exists) {
                            socket.emit("signup_response", { success: false, message: "Username already exists" });
                            return [2 /*return*/];
                        }
                        newUser = new userDataModel_1.default({ username: username, password: password, active: true });
                        newUser.save()
                            .then(function () { return __awaiter(void 0, void 0, void 0, function () {
                            var all_players;
                            return __generator(this, function (_a) {
                                switch (_a.label) {
                                    case 0:
                                        socket.emit("signup_response", { success: true, message: "Signup successful", username: username });
                                        return [4 /*yield*/, userDataModel_1.default.find({}).select({ _id: 0, password: 0, __v: 0 }).sort({ active: -1 })];
                                    case 1:
                                        all_players = _a.sent();
                                        socket.broadcast.emit("user_signup_notice_send", { username: username, all_players: all_players });
                                        connectedUsers.set(socket.id, username);
                                        socket.emit("c", { username: username });
                                        return [2 /*return*/];
                                }
                            });
                        }); })
                            .catch(function (error) {
                            console.error("Error saving user:", error);
                            socket.emit("signup_response", { success: false, message: "Signup failed" });
                        });
                        return [2 /*return*/];
                }
            });
        }); });
        socket.on('login', function (data) { return __awaiter(void 0, void 0, void 0, function () {
            var username, password, user, isPasswordValid, all_players;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        username = data.username;
                        password = data.password;
                        if (!connectedUsers.has(socket.id)) {
                            connectedUsers.set(socket.id, username);
                        }
                        console.log("Connected users:", connectedUsers);
                        return [4 /*yield*/, userDataModel_1.default.findOne({ username: username })];
                    case 1:
                        user = _a.sent();
                        if (!user) {
                            console.log("1");
                            socket.emit("login_response", { success: false, message: "User not found, Sign Up first" });
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, userDataModel_1.default.findOne({ username: username, password: password })];
                    case 2:
                        user = _a.sent();
                        isPasswordValid = (user === null || user === void 0 ? void 0 : user.password) === password;
                        if (!isPasswordValid) return [3 /*break*/, 5];
                        console.log("2");
                        socket.emit("login_response", { success: true, message: "Login successful", username: username });
                        return [4 /*yield*/, userDataModel_1.default.updateOne({ username: username }, { active: true })];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, userDataModel_1.default.find({}).select({ _id: 0, password: 0, __v: 0 }).sort({ active: -1 })];
                    case 4:
                        all_players = _a.sent();
                        socket.broadcast.emit("user_login_notice_send", { username: username, all_players: all_players });
                        connectedUsers.set(socket.id, username);
                        socket.emit("iamlogin", { username: username });
                        return [3 /*break*/, 6];
                    case 5:
                        console.log("3");
                        socket.emit("login_response", { success: false, message: "Wrong password" });
                        _a.label = 6;
                    case 6: return [2 /*return*/];
                }
            });
        }); });
        socket.on("player-list", function (current_user) { return __awaiter(void 0, void 0, void 0, function () {
            var all_players;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        console.log("Player list request received:", current_user);
                        return [4 /*yield*/, userDataModel_1.default.updateOne({ username: current_user }, { active: true })];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, userDataModel_1.default.find({}).select({ _id: 0, password: 0, __v: 0 }).sort({ active: -1 })];
                    case 2:
                        all_players = _a.sent();
                        //emit all players without user
                        socket.emit("player-list_response", { players: all_players, current_user: current_user });
                        socket.broadcast.emit("player-list_response_2", { players: all_players });
                        connectedUsers.set(socket.id, current_user);
                        return [2 /*return*/];
                }
            });
        }); });
        // socket.on("playerDisconnected", async (username) => {
        //   console.log("User disconnected:      ", username);
        //   if (connectedUsers.has(socket.id)) {
        //     //connectedUsers.delete(socket.id);
        //     await userDataModel.updateOne({ username: username }, { active: false });
        //     socket.broadcast.emit("user_logout_notice_send", { username: username, playedHistory: [], active: false });
        //   }
        // });
        socket.on("new_game", function (data) {
            var _a, _b;
            var currentPlayer = data.currentPlayer, opponent = data.opponent;
            var opponentID = (_a = Array.from(connectedUsers.entries()).find(function (_a) {
                var key = _a[0], value = _a[1];
                return value === opponent;
            })) === null || _a === void 0 ? void 0 : _a[0];
            var currentPlayerID = (_b = Array.from(connectedUsers.entries()).find(function (_a) {
                var key = _a[0], value = _a[1];
                return value === currentPlayer;
            })) === null || _b === void 0 ? void 0 : _b[0];
            console.log("opponentID:", opponentID);
            console.log("New game request from", currentPlayer, "to", opponent);
            if (opponentID) {
                io.to(opponentID).emit("new_game_notice_send", { currentPlayer: currentPlayer, currentPlayerID: currentPlayerID });
            }
            else {
                socket.emit("new_game_notice_send", { currentPlayer: "No user found" });
            }
            console.log("all connected sockets:", connectedUsers);
            console.log("all connected sockets:", Array.from(io.sockets.sockets.keys()));
        });
        socket.on("accept_game", function (data) {
            var opponentID = data.opponentID, userName = data.userName, reqFrom = data.reqFrom;
            io.to(opponentID).emit("game_accept_notice_send", { opponent: userName, currentPlayer: reqFrom });
            socket.emit("game_accept_notice_send_me", { opponent: reqFrom, currentPlayer: userName });
            socket.broadcast.emit("game_accept_notice_send_all", { opponent: reqFrom, currentPlayer: userName });
        });
        socket.on("deny_game", function (data) {
            var opponentID = data.opponentID, userName = data.userName, reqFrom = data.reqFrom;
            io.to(opponentID).emit("game_deny_notice_send", { opponent: userName, currentPlayer: reqFrom });
        });
        socket.on("no_response", function (data) {
            var opponentID = data.opponentID, userName = data.userName, reqFrom = data.reqFrom;
            io.to(opponentID).emit("game_no_response_notice_send", { opponent: userName, currentPlayer: reqFrom });
        });
        socket.on("cell_click", function (data) {
            var _a;
            var row = data.row, col = data.col, myName = data.myName, opponentName = data.opponentName;
            var opponentID = (_a = Array.from(connectedUsers.entries()).find(function (_a) {
                var key = _a[0], value = _a[1];
                return value === opponentName;
            })) === null || _a === void 0 ? void 0 : _a[0];
            if (opponentID) {
                io.to(opponentID).emit("cell_click_send", { row: 2 - row, col: 2 - col, myName: myName, opponentName: opponentName });
            }
            console.log("Cell clicked: ".concat(data.row, ", ").concat(data.col, " by ").concat(data.myName));
        });
        socket.on("check_alive", function (data) {
            var _a;
            var myName = data.myName, opponentName = data.opponentName;
            var found = (_a = Array.from(connectedUsers.entries()).find(function (_a) {
                var key = _a[0], value = _a[1];
                return value === opponentName;
            })) === null || _a === void 0 ? void 0 : _a[0];
            if (!found) {
                socket.emit("game_alive_response", { alive: false });
                console.log("Opponent not found, emitting alive: false");
            }
        });
        socket.on("finish_game", function (data) {
            var _a;
            var opponentID = (_a = Array.from(connectedUsers.entries()).find(function (_a) {
                var key = _a[0], value = _a[1];
                return value === data.opponent;
            })) === null || _a === void 0 ? void 0 : _a[0];
            io.to(opponentID).emit("finish_game_response", { whoFinished: data.currentPlayer, whoNotFinished: data.opponent });
            socket.emit("finish_game_response_me", { whoFinished: data.currentPlayer, whoNotFinished: data.opponent, whoFinishedID: opponentID });
            socket.broadcast.emit("finish_game_response_all", { whoFinished: data.currentPlayer, whoNotFinished: data.opponent, whoFinishedID: opponentID });
        });
        socket.on("disconnect", function () { return __awaiter(void 0, void 0, void 0, function () {
            var username, all_players;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        username = connectedUsers.get(socket.id);
                        console.log("User disconnected:", username);
                        if (!username) return [3 /*break*/, 3];
                        return [4 /*yield*/, userDataModel_1.default.updateOne({ username: username }, { active: false })];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, userDataModel_1.default.find({}).select({ _id: 0, password: 0, __v: 0 }).sort({ active: -1 })];
                    case 2:
                        all_players = _a.sent();
                        socket.broadcast.emit("user_logout_notice_send", { username: username, all_players: all_players });
                        socket.emit("iamlogout");
                        _a.label = 3;
                    case 3:
                        connectedUsers.delete(socket.id);
                        return [2 /*return*/];
                }
            });
        }); });
        return [2 /*return*/];
    });
}); });
server.listen(6100, function () {
    console.log("✅ Server running on http://192.168.88.30:6100");
});
