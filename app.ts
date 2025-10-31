// import express, { type Request, type Response } from 'express'; 
import express from 'express'; 
import * as path from 'path';
import homeRouter from './homeRouter'; 	
import snapshotsRouter from './snapshotsRouter';
import manageImagesRouter from './manageImagesRouter';
declare global {
  var folderPublic: string;
  var RTSP_URL: string;
  var projectDir: string;
  var SNAPSHOTS_DIR: string;
}
const app = express();
const port = 80;
const rootFolder = process.cwd();
function pathToFolder(...args: string[]): string {  
  return path.join(rootFolder, ...args);
}
global.folderPublic = pathToFolder('public');
global.RTSP_URL = 'rtsp://rtsp:12345678@192.168.1.125:554/av_stream/ch0';
global.projectDir = process.cwd();
global.SNAPSHOTS_DIR = path.join(global.projectDir, 'snapshots');
app.set('view engine', 'ejs'); 	// ตั้งค่า EJS เป็น View Engine
app.use(express.json({limit:'50mb'}))
app.use(express.static(global.folderPublic)) 
app.use(homeRouter); // <<< ใช้งาน Router ที่สร้างขึ้น
app.use(snapshotsRouter); // <<< ใช้งาน Router ที่สร้างขึ้น
app.use(manageImagesRouter); // <<< ใช้งาน Router ที่สร้างขึ้น
app.listen(port, () => {
  console.log(`🚀 Express Server running on http://localhost:${port}`);
});
