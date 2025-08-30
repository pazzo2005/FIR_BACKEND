import { success, error } from '../utils/response.js';
import { ethers } from 'ethers';

let nonces = {}; // temporary, replace with DB

// Step 1: Generate nonce
export function requestNonce(req, res) {
  const { wallet } = req.body;
  if (!wallet) return error(res, 'Wallet is required', 400);

  const nonce = Math.floor(Math.random() * 1000000).toString();
  nonces[wallet.toLowerCase()] = nonce;

  return success(res, 'Nonce generated', { wallet, nonce });
}

// Step 2: Verify signed nonce
export function verifySignature(req, res) {
  const { wallet, signature } = req.body;
  if (!wallet || !signature) return error(res, 'Wallet and signature required', 400);

  const nonce = nonces[wallet.toLowerCase()];
  if (!nonce) return error(res, 'No nonce found. Request nonce first.', 400);

  const message = `Login nonce: ${nonce}`;
  const recovered = ethers.verifyMessage(message, signature);

  if (recovered.toLowerCase() !== wallet.toLowerCase()) {
    return error(res, 'Invalid signature', 401);
  }

  delete nonces[wallet.toLowerCase()]; // nonce used
  return success(res, 'Login successful', { wallet });
}
