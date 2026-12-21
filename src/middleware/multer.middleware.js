import multer from "multer";

//for using multer , we need to create a multer middleware to configure the multer to accept files.

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "./public/images");
  },

  filename: function (req, file, cb) {
    cb(null, `${Date.now()}-${file.originalname}`);
  },
});

export const upload = multer({
  storage,
  limits: {
    fileSize: 1 * 1000 * 1000, //in bytes ; thus 1 MB
  },
});
