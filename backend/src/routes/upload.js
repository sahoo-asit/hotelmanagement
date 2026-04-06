import { Router } from 'express';
import multer from 'multer';
import { authenticate } from '../middleware/auth.js';

const router = Router();
router.use(authenticate);

const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only images are allowed'), false);
    }
  },
});

// Upload image (Cloudinary integration placeholder)
router.post('/image', upload.single('image'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    // TODO: Upload to Cloudinary
    // For now, return a placeholder URL
    // In production, use cloudinary.uploader.upload_stream()
    const url = `https://placeholder.com/uploads/${Date.now()}-${req.file.originalname}`;

    res.json({ url, message: 'Image uploaded successfully' });
  } catch (err) { next(err); }
});

export default router;
