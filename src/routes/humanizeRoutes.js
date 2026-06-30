import express from 'express';
import multer from 'multer';
import { handleHumanize } from '../controllers/humanizeController.js';

const router = express.Router();

// Configure multer to save files in the 'uploads/' directory temporarily
const upload = multer({ dest: 'uploads/' });

// Define our POST route. 'file' is the key Flutter will use when uploading files
router.post('/humanize', upload.single('file'), handleHumanize);

export default router;