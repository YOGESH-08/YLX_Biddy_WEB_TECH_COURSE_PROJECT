"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const moderationController_1 = require("../controllers/moderationController");
const auth_1 = require("../middleware/auth");
const router = express_1.default.Router();
// Report (User)
router.post('/report/:productId', auth_1.ensureAuth, moderationController_1.reportProduct);
// Admin Routes
router.get('/flagged', auth_1.ensureAuth, auth_1.ensureAdmin, moderationController_1.getFlaggedProducts);
router.post('/review/:productId', auth_1.ensureAuth, auth_1.ensureAdmin, moderationController_1.reviewProduct);
exports.default = router;
