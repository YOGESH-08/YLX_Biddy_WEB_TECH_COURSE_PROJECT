"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const userController_1 = require("../controllers/userController");
const auth_1 = require("../middleware/auth");
const router = express_1.default.Router();
// All routes are protected
router.use(auth_1.ensureAuth);
router.get('/profile', userController_1.getProfile);
router.put('/profile', userController_1.updateProfile);
router.post('/like', userController_1.toggleLikeProduct);
exports.default = router;
