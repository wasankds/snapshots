// index.ts

import express, { type Request, type Response, Router } from 'express';
import { spawn } from 'child_process';
import * as path from 'path';
const userRouter: Router = express.Router();
// ข้อมูลกล้อง RTSP ของคุณ
const RTSP_URL = 'rtsp://rtsp:12345678@192.168.1.125:554/av_stream/ch0';
// กำหนดตำแหน่งที่จะบันทึกภาพ
const projectDir = process.cwd();
const SNAPSHOTS_DIR = path.join(projectDir, 'snapshots');
const PATH_MAIN: string = '/snapshot';
console.log(`================================`);
console.log(`SNAPSHOTS_DIR : ${SNAPSHOTS_DIR}`);
console.log(`PATH_MAIN : ${PATH_MAIN}`);

//================================
// 
// 
userRouter.get(PATH_MAIN, async (req: Request, res: Response) => {
  console.log(`------ ${req.originalUrl} ------`);

  try {
    const snapshotPath: string | null = await takeSnapshot();
    console.log(`Snapshot Path: ${snapshotPath}`);
    // D:\aWK_Research_Bun\SnapImageFromRtspCam\snapshots\snapshot-2025-10-31T06-33-13-737Z.jpg

    if (snapshotPath) {
      // ส่งไฟล์ภาพแบบ base64 กลับไป
      const imageBuffer = await Bun.file(snapshotPath).arrayBuffer();
      const base64Image = Buffer.from(imageBuffer).toString('base64');
      console.log(`Base64 Image Length: ${base64Image.length}`);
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

export default userRouter;

/**
 * ฟังก์ชันสำหรับจับภาพเดียวจาก RTSP โดยใช้ FFmpeg
 */
async function takeSnapshot(): Promise<string | null> {
  return new Promise((resolve, reject) => {
    // snapshot-2025-10-31T06-37-10-600Z.jpg
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-')
                                              .replace(/[TZ]/g, '_');
    const outputFileName = path.join(SNAPSHOTS_DIR, `snapshot-${timestamp}.jpg`);
    console.log(`📸 กำลังจับภาพและบันทึกลง: ${outputFileName}`);

    // คำสั่ง FFmpeg
    const ffmpegCommand = 'ffmpeg';
    const ffmpegArgs = [
      '-i', RTSP_URL,       // กำหนด Input Stream เป็น RTSP URL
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
      console.error('โปรดตรวจสอบว่าได้ติดตั้ง FFmpeg ในระบบแล้ว');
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
