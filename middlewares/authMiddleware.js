const express = require("express");
const { requestNonce, verifySignature } = require("../controllers/authController");

const router = express.Router();

router.post("/request-nonce", requestNonce);
router.post("/verify-signature", verifySignature);

module.exports = router;
