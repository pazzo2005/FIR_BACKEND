// src/routes/firRoutes.js
import express from 'express';
import multer from 'multer';
import {
  uploadFIR,
  confirmFIR,
  listFIRs,
  getFIR,
  getFIRFile
} from '../controllers/firController.js'; // <-- keep .js extension

const router = express.Router();

// ✅ Use memory storage instead of writing to disk
const upload = multer({ storage: multer.memoryStorage() });

router.post('/upload', upload.single('file'), uploadFIR);
router.post('/:id/confirm', confirmFIR);
router.get('/list', listFIRs);
router.get('/:id', getFIR);
router.get('/:id/file', getFIRFile);

export default router;
