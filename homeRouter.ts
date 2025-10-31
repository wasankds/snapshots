// index.ts
import express, { type Request, type Response, Router } from 'express';
const router: Router = express.Router();
const PATH_MAIN: string = '/';
const PATH_SNAPSHOT: string = '/snapshot';
const PATH_MANAGE_IMAGES: string = '/manage-images';

//================================
//
router.get(PATH_MAIN, (req: Request, res: Response) => {
  // console.log(`------ ${req.originalUrl} ------`);
  
  res.render('index.ejs', {
    title: 'Snap Image from RTSP Camera',
    timestamp: new Date().toISOString(),
    PATH_SNAPSHOT,
    PATH_MANAGE_IMAGES,
  });
});

export default router;
