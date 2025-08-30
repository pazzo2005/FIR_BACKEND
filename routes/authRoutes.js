import express from "express";
import { requestNonce, verifySignature } from '../controllers/authController.js';
const router = express.Router();

router.post('/request-nonce', requestNonce);
router.post('/verify-signature', verifySignature);

export default router;