/**
 * File Routes — Persistent File Uploads & Recipient Download Links
 */

import { Router } from 'express';
import { fileController } from '../controllers/file.controller';
import { authenticate } from '../middleware/auth.middleware';
import { persistentFileUpload } from '../config/multer';

const router = Router();

// Public recipient endpoints (never served as executable code)
router.get('/download/:token', fileController.download);
router.get('/inline/:token', fileController.inlineImage);

// Authenticated user file management
router.use(authenticate);
router.get('/', fileController.list);
router.post('/upload', persistentFileUpload.array('files', 10), fileController.upload);
router.patch('/:id', fileController.update);
router.put('/:id/replace', persistentFileUpload.single('file'), fileController.replace);
router.delete('/:id', fileController.remove);

export default router;
