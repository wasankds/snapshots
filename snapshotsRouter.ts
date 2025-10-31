// index.ts

import express, { type Request, type Response, Router } from 'express';
import { spawn } from 'child_process';
import * as path from 'path';
import { DateTime } from 'luxon';
const router: Router = express.Router();
const PATH_MAIN: string = '/snapshot';

//================================
router.get(PATH_MAIN, async (req: Request, res: Response) => {
  // console.log(`------ ${req.originalUrl} ------`);

  try {
    const snapshotPath: string | null = await takeSnapshot();
    if (snapshotPath) {
      // ส่งไฟล์ภาพแบบ base64 กลับไป
      const imageBuffer = await Bun.file(snapshotPath).arrayBuffer();
      const base64Image = Buffer.from(imageBuffer).toString('base64');
      res.json({
        image: base64Image,
        timestamp: new Date().toISOString(),
      });
    } else {
      res.status(500).json({
        error: 'ไม่สามารถจับภาพได้',
        timestamp: new Date().toISOString(),
      });
    }
  } catch (error) {
    console.error('Error taking snapshot:', error);
    res.status(500).json({
      error: 'เกิดข้อผิดพลาดในการจับภาพ',
      timestamp: new Date().toISOString(),
    });
  }
});

export default router;

/************************************************
  ฟังก์ชันสำหรับจับภาพเดียวจาก RTSP โดยใช้ FFmpeg
*************************************************/
async function takeSnapshot(): Promise<string | null> {
  return new Promise((resolve, reject) => {
    // รูปแบบ yyyy-MM-dd_HH-mm-ss
    const timestamp = DateTime.now().toFormat('yyyy-MM-dd_HH-mm-ss');
    const outputFileName = path.join(global.SNAPSHOTS_DIR, `snapshot-${timestamp}.jpg`);
    // console.log(`📸 กำลังจับภาพและบันทึกลง: ${outputFileName}`);

    // คำสั่ง FFmpeg
    const ffmpegCommand = 'ffmpeg';
    const ffmpegArgs = [
      '-i', global.RTSP_URL,       // กำหนด Input Stream เป็น RTSP URL  
      '-ss', '00:00:01',    // Seek ไปที่วินาทีที่ 1 เพื่อความรวดเร็ว
      '-vframes', '1',      // จับภาพเพียง 1 เฟรม (snapshot)
      '-f', 'image2',       // กำหนด Format output เป็นภาพ
      '-q:v', '2',          // กำหนดคุณภาพของภาพ (ค่า 1 คือคุณภาพสูงสุด)
      '-y',                 // Overwrite ไฟล์หากมีชื่อซ้ำ
      outputFileName        // ชื่อไฟล์ Output
    ];

    const child = spawn(ffmpegCommand, ffmpegArgs, {
      stdio: 'inherit' // แสดงผลลัพธ์ของ FFmpeg ใน Console ของ Bun ด้วย
    });

    child.on('error', (err) => {
      console.error(`❌ เกิดข้อผิดพลาดในการรัน FFmpeg: ${err.message}`);
      // console.error('โปรดตรวจสอบว่าได้ติดตั้ง FFmpeg ในระบบแล้ว');
      reject(err);
    });

    child.on('close', (code) => {
      if (code === 0) {
        console.log(`✅ จับภาพสำเร็จ! บันทึกไฟล์ ${outputFileName}`);
        resolve(outputFileName);
      } else {
        console.error(`❌ FFmpeg จบการทำงานด้วยรหัสข้อผิดพลาด: ${code}`);
        resolve(null);
      }
    });

  });
}
