// backend/middleware/upload.js - Ensure this file exists
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure upload directories exist
const uploadDir = './uploads';
const photosDir = './uploads/photos';
const cvsDir = './uploads/cvs';

if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
if (!fs.existsSync(photosDir)) fs.mkdirSync(photosDir, { recursive: true });
if (!fs.existsSync(cvsDir)) fs.mkdirSync(cvsDir, { recursive: true });

// Configure storage for photos
const photoStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, './uploads/photos');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'photo-' + uniqueSuffix + path.extname(file.originalname));
  },
});

// Configure storage for CVs
const cvStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, './uploads/cvs');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'cv-' + uniqueSuffix + '.pdf');
  },
});

// File filters
const imageFilter = (req, file, cb) => {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/gif'];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed (JPEG, PNG, JPG, GIF)'), false);
  }
};

const cvFilter = (req, file, cb) => {
  if (file.mimetype === 'application/pdf') {
    cb(null, true);
  } else {
    cb(new Error('Only PDF files are allowed'), false);
  }
};

// Upload middleware
const uploadPhoto = multer({ 
  storage: photoStorage, 
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: imageFilter 
}).single('photo');

const uploadCV = multer({ 
  storage: cvStorage, 
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: cvFilter 
}).single('cv');

module.exports = { uploadPhoto, uploadCV };