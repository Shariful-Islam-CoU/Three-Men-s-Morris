"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var userDatabase_1 = require("./userDatabase");
var userDataSchema_1 = require("./userDataSchema");
var UserDataModel = userDatabase_1.default.model("UserData", userDataSchema_1.default);
exports.default = UserDataModel;
