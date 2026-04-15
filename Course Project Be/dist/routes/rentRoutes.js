"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const rentController_1 = require("../controllers/rentController");
const auth_1 = require("../middleware/auth");
const router = express_1.default.Router();
router.post('/start', auth_1.ensureAuth, rentController_1.startRent);
router.post('/end', auth_1.ensureAuth, rentController_1.endRent);
exports.default = router;
