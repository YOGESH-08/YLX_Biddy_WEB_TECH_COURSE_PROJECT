"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const adminController_1 = require("../controllers/adminController");
const auth_1 = require("../middleware/auth");
const router = express_1.default.Router();
// Apply middleware to all admin routes
router.use(auth_1.ensureAuth);
router.use(auth_1.ensureAdmin);
router.get('/users', adminController_1.getAllUsers);
router.put('/warn/:userId', adminController_1.warnUser);
router.put('/ban/:userId', adminController_1.banUser);
router.put('/unban/:userId', adminController_1.unbanUser);
exports.default = router;
