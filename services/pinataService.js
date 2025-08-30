import fs from "fs";
import path from "path";
import PinataSDK from "@pinata/sdk";

const useJwt = !!process.env.PINATA_JWT;

const pinata = useJwt
  ? new PinataSDK({ pinataJWTKey: process.env.PINATA_JWT })
  : new PinataSDK({
    pinataApiKey: process.env.PINATA_API_KEY,
    pinataSecretApiKey: process.env.PINATA_API_SECRET,
  });

const GATEWAY_BASE = process.env.PINATA_GATEWAY_BASE || "https://gateway.pinata.cloud/ipfs";

/**
 * Upload a Buffer as a file to Pinata/IPFS.
 * @param {Buffer} buffer
 * @param {string} fileName
 * @returns {Promise<string>} CID string
 */
export async function uploadBufferToIPFS(buffer, fileName = "file.pdf") {
  const tmpPath = path.join(process.cwd(), `.tmp_${Date.now()}_${fileName}`);
  await fs.promises.writeFile(tmpPath, buffer);
  try {
    const result = await pinata.pinFileToIPFS(fs.createReadStream(tmpPath), {
      pinataMetadata: { name: fileName },
    });
    return result.IpfsHash; // CID (CIDv0 or v1 depending on backend)
  } finally {
    fs.promises.unlink(tmpPath).catch(() => { });
  }
}

/**
 * Fetch bytes from gateway by CID (simple + reliable).
 * @param {string} cid
 * @returns {Promise<Buffer>}
 */
export async function fetchFromGateway(cid) {
  const axios = (await import("axios")).default;
  const url = `${GATEWAY_BASE}/${cid}`;
  const res = await axios.get(url, { responseType: "arraybuffer" });
  return Buffer.from(res.data);
}

/** Build a public gateway URL you can show in the UI */
export function buildGatewayUrl(cid) {
  return `${GATEWAY_BASE}/${cid}`;
}
