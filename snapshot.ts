// index.ts

import { spawn } from 'child_process';
import * as path from 'path';

// ข้อมูลกล้อง RTSP ของคุณ
const RTSP_URL = 'rtsp://rtsp:12345678@192.168.1.125:554/av_stream/ch0';



// กำหนดตำแหน่งที่จะบันทึกภาพ
const projectDir = process.cwd();
const SNAPSHOTS_DIR = path.join(projectDir, 'snapshots');

/**
 * ฟังก์ชันสำหรับจับภาพเดียวจาก RTSP โดยใช้ FFmpeg
 */
function takeSnapshot() {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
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
  });

  child.on('close', (code) => {
    if (code === 0) {
      console.log(`✅ จับภาพสำเร็จ! บันทึกไฟล์ ${outputFileName}`);
    } else {
      console.error(`❌ FFmpeg จบการทำงานด้วยรหัสข้อผิดพลาด: ${code}`);
    }
  });
}

// เริ่มต้นการทำงาน (เรียกฟังก์ชันจับภาพ)
takeSnapshot();

// หากต้องการให้จับภาพเป็นระยะเวลา:
// setInterval(takeSnapshot, 10000); // ทุก 10 วินาที