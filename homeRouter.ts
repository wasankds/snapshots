// index.ts
import express, { type Request, type Response, Router } from 'express';
const router: Router = express.Router();
const PATH_MAIN: string = '/';
const PATH_SNAPSHOT: string = '/snapshot';

//================================
//
router.get(PATH_MAIN, (req: Request, res: Response) => {
  console.log(`------ ${req.originalUrl} ------`);
  
  res.render('index.ejs', {
    title: 'Snap Image from RTSP Camera',
    message: 'Welcome to the Snap Image from RTSP Camera Application!',
    timestamp: new Date().toISOString(),

    PATH_SNAPSHOT
  });
});

export default router;
