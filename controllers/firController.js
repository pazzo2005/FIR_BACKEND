// src/controllers/firController.js
import { success, error } from '../utils/response.js';
import * as pinataService from '../services/PinataService.js';
import * as contractService from '../services/contractService.js';
import { ethers } from 'ethers';

// Upload FIR draft
// Upload FIR draft
export async function uploadFIR(req, res) {
  try {
    const file = req.file;
    const { victim } = req.body; // victim wallet must come from frontend

    if (!file) return error(res, 'No file uploaded', 400);
    if (!victim) return error(res, 'Victim address required', 400);

    // Upload to IPFS
    const cid = await pinataService.uploadFile(file);

    // Compute keccak256 hash of file buffer
    const contentHash = ethers.keccak256(file.buffer);

    // Call smart contract
    const { firId, txHash } = await contractService.submitDraftFIR(
      victim,
      contentHash,
      cid
    );

    return success(res, 'FIR uploaded', { firId, cid, txHash });
  } catch (err) {
    return error(res, err.message);
  }
}


// Confirm FIR with EIP-712 signature
export async function confirmFIR(req, res) {
  try {
    const { id } = req.params;
    const { wallet, signature } = req.body;

    const valid = await contractService.confirmFIR(id, wallet, signature);
    if (!valid) return error(res, 'Invalid confirmation', 400);

    return success(res, 'FIR confirmed', { id, wallet });
  } catch (err) {
    return error(res, err.message);
  }
}

// Get all FIRs
export async function listFIRs(req, res) {
  try {
    const firs = await contractService.getAllFIRs();
    return success(res, 'FIR list retrieved', firs);
  } catch (err) {
    return error(res, err.message);
  }
}

// Get single FIR details
export async function getFIR(req, res) {
  try {
    const { id } = req.params;
    const fir = await contractService.getFIR(id);
    return success(res, 'FIR retrieved', fir);
  } catch (err) {
    return error(res, err.message);
  }
}

// Download FIR file from IPFS
export async function getFIRFile(req, res) {
  try {
    const { id } = req.params;
    const fir = await contractService.getFIR(id);
    const file = await pinataService.downloadFile(fir.cid);

    res.setHeader('Content-Type', 'application/pdf');
    return res.send(file);
  } catch (err) {
    return error(res, err.message);
  }
}
