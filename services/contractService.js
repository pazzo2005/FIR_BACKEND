// src/services/contractService.js
import fs from "fs";
import path from "path";
import { ethers } from "ethers";
import dotenv from "dotenv";

// Load .env at the very top
dotenv.config();

// Load ABI from JSON file
const abiPath = path.resolve("./src/abi/FIRSystem.json");
if (!fs.existsSync(abiPath)) {
  throw new Error(`ABI file not found at ${abiPath}`);
}
const artifact = JSON.parse(fs.readFileSync(abiPath, "utf-8"));
const abi = artifact.abi;

// Setup provider, wallet, and contract
const privateKeyRaw = process.env.PRIVATE_KEY;
if (!privateKeyRaw) {
  throw new Error("PRIVATE_KEY is not defined in .env");
}

// Ensure private key starts with 0x
const privateKey = privateKeyRaw.startsWith("0x")
  ? privateKeyRaw
  : "0x" + privateKeyRaw;

const provider = new ethers.JsonRpcProvider(process.env.BLOCKCHAIN_RPC_URL);
const wallet = new ethers.Wallet(privateKey, provider);

if (!process.env.CONTRACT_ADDRESS) {
  throw new Error("CONTRACT_ADDRESS is not defined in .env");
}

const contract = new ethers.Contract(process.env.CONTRACT_ADDRESS, abi, wallet);

/**
 * Submit draft FIR (only CID)
 * @param {string} cid
 */
export async function submitDraftFIR(victim, contentHash, ipfsCid) {
  try {
    const tx = await contract.submitDraftFIR(victim, contentHash, ipfsCid);
    const receipt = await tx.wait();

    // Extract FIRSubmitted event
    const event = receipt.logs
      .map((log) => {
        try {
          return contract.interface.parseLog(log);
        } catch {
          return null;
        }
      })
      .find((e) => e && e.name === "FIRSubmitted");

    return {
      txHash: receipt.transactionHash,
      firId: event?.args?.firId?.toString() || null,
    };
  } catch (err) {
    console.error("submitDraftFIR error:", err);
    throw err;
  }
}
/**
 * Get FIR struct from contract
 * @param {string|number} firId
 */
export async function getFIR(firId) {
  try {
    const fir = await contract.getFIR(firId); // <-- changed from contract.firs(firId)

    return {
      exists: fir.exists,
      id: firId,
      ipfsCid: fir.ipfsCid,
      contentHash: fir.contentHash,
      confirmNonce: fir.confirmNonce,
      victim: fir.victim,
      createdBy: fir.createdBy,
      status: fir.status,
      createdAt: fir.createdAt,
      updatedAt: fir.updatedAt,
    };
  } catch (err) {
    console.error("getFIR error:", err);
    throw err;
  }
}

/**
 * Confirm FIR (victim signature relay)
 * @param {string|number} firId
 * @param {string} victim
 * @param {string} signature
 */
export async function confirmFIR(firId, victim, signature) {
  try {
    const tx = await contract.confirmFIR(firId, victim, signature);
    const receipt = await tx.wait();

    return {
      txHash: receipt.transactionHash,
      blockNumber: receipt.blockNumber,
    };
  } catch (err) {
    console.error("confirmFIR error:", err);
    throw err;
  }
}

/**
 * Get all FIRs (optional helper)
 */
export async function getAllFIRs() {
  try {
    const total = await contract.totalFIRs();
    const firs = [];
    for (let i = 0; i < Number(total); i++) {
      firs.push(await getFIR(i));
    }
    return firs;
  } catch (err) {
    console.error("getAllFIRs error:", err);
    throw err;
  }
}
