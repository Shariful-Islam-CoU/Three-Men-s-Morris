"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var userDatabase_1 = require("./userDatabase");
var userDataSchema = new userDatabase_1.default.Schema({
    username: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true
    },
    active: {
        type: Boolean,
        default: false
    },
    playedHistory: [
        {
            opponentName: {
                type: String,
                required: true
            },
            userPoint: {
                type: Number,
                required: true
            },
            opponentPoint: {
                type: Number,
                required: true
            }
        }
    ]
});
exports.default = userDataSchema;
