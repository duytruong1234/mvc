import multer from "multer";

// Cấu hình mặc định an toàn cho upload files
const storage = multer.memoryStorage();

// Kiểm tra file đơn giản
const fileFilter = (req, file, cb) => {
  console.log("File received:", file.originalname);
  
  // Chấp nhận tất cả file ảnh
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error("Only image files are allowed!"), false);
  }
};

// Cấu hình upload với các thiết lập mặc định
const upload = multer({
  storage: storage,
  limits: { 
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: fileFilter
});

export default upload;
