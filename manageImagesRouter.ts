// index.ts

import express, { type Request, type Response, Router } from 'express';
import * as path from 'path';
import fs from 'fs';
import { DateTime } from 'luxon';
const router: Router = express.Router();
const PATH_MAIN: string = '/manage-images';
const PATH_DELETE: string = `${PATH_MAIN}/delete`;
const PATH_VIEW: string = `${PATH_MAIN}/view`;

//================================
router.get(PATH_MAIN, async (req: Request, res: Response) => {
  // console.log(`------ ${req.originalUrl} ------`);
  // const { id } = JSON.parse(JSON.stringify(req.query)) || {}
  
  try {
    //=== อ่านไฟล์ภาพจากโฟลเดอร์ global.SNAPSHOTS_DIR และส่งไปแสดงผลในหน้า EJS
    // อ่านชื่อไฟล์, พาธไฟล์, ขนาดไฟล์
    const imageFiles = await fs.promises.readdir(global.SNAPSHOTS_DIR);
    const images = imageFiles.map(file => path.join(global.SNAPSHOTS_DIR, file));
    const imagesStats = await Promise.all(images.map(async (image) => {
      const stats = await fs.promises.stat(image);
      return {
        filename: path.basename(image),
        path: image,
        size: stats.size,
        createdAt: stats.birthtime,
      };
    }));
    imagesStats.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()); 
    // console.log('Image Stats:', imageStats);
    //   Image Stats: [
    // {
    //   filename: "snapshot-2025-10-31_06-38-57-417_.jpg",
    //   path: "D:\\aWK_Research_Bun\\SnapImageFromRtspCam\\snapshots\\snapshot-2025-10-31_06-38-57-417_.jpg",
    //   size: 385190,
    //   createdAt: 2025-10-31T06:39:02.336Z,
    // }
    res.render('manageImages', {
      title: 'จัดการภาพที่จับได้จากกล้อง',
      timestamp: DateTime.now().toFormat('yyyy-MM-dd_HH-mm-ss'),

      imagesStats, 
      PATH_DELETE,
      PATH_VIEW,
    });
  } catch (error) {
    console.error('Error taking snapshot:', error);
    res.status(500).json({
      error: 'เกิดข้อผิดพลาดในการจับภาพ',
      timestamp: new Date().toISOString(),
    });
  }
});


//================================
router.post(PATH_DELETE, async (req: Request, res: Response) => {
  // console.log(`------ ${req.originalUrl} ------`);
  const { filename } = req.body;
  // const { id } = JSON.parse(JSON.stringify(req.query)) || {}
  
  try {

    //=== ถ้าไม่มีไฟล์ภาพส่งมา 
    if (!filename) {
      return res.send({
        isDelete: false,
        msg : 'ไม่พบชื่อไฟล์ภาพที่ต้องการลบ',
      });      
    }

    //=== ลบไฟล์ภาพ
    const filePath = path.join(global.SNAPSHOTS_DIR, filename);
    if (!fs.existsSync(filePath)) {
      return res.send({
        isDelete: false,
        msg : `ไม่พบไฟล์ภาพ ${filename} ในระบบ`,
      });      
    }

    await fs.promises.unlink(filePath);
    return res.send({
      isDelete: true,
      msg : `ลบภาพ ${filename} เรียบร้อยแล้ว`,
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'เกิดข้อผิดพลาดที่ไม่ทราบสาเหตุ';
    res.send({
      isDelete: false,
      msg : errorMessage ,
    });
  }
});


router.post(PATH_VIEW, async (req: Request, res: Response) => {
   // console.log(`------ ${req.originalUrl} ------`);
  const { filename } = req.body;
  // const { id } = JSON.parse(JSON.stringify(req.query)) || {}
  
  try {

    //=== ถ้าไม่มีไฟล์ภาพส่งมา 
    if (!filename) {
      return res.send({
        isView: false,
        msg : 'ไม่พบชื่อไฟล์ภาพที่ต้องการดู',
      });      
    }

    //=== ดูไฟล์ภาพ
    const filePath = path.join(global.SNAPSHOTS_DIR, filename);
    if (!fs.existsSync(filePath)) {
      return res.send({
        isView: false,
        msg : `ไม่พบไฟล์ภาพ ${filename} ในระบบ`,
      });      
    }

    const imageBuffer = await fs.promises.readFile(filePath);
    const imageBase64 = imageBuffer.toString('base64');
    return res.send({
      isView: true,
      image: imageBase64,
    });
    
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'เกิดข้อผิดพลาดที่ไม่ทราบสาเหตุ';
    res.send({
      isView: false,
      msg : errorMessage ,
    });
  }
});  




export default router;

