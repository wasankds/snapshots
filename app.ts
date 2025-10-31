// import express, { type Request, type Response } from 'express'; 
import express from 'express'; 
import * as path from 'path';
import router from './homeRouter'; 	
import snapshotsRouter from './snapshotsRouter'; 	
declare global {
  var folderPublic: string;
}
const app = express();
const port = 80;
const rootFolder = process.cwd();
function pathToFolder(...args: string[]): string {  
  return path.join(rootFolder, ...args);
}
global.folderPublic = pathToFolder('public');
app.set('view engine', 'ejs'); 	// ตั้งค่า EJS เป็น View Engine
app.use(express.json({limit:'50mb'}))
app.use(express.static(global.folderPublic)) 
app.use(router); // <<< ใช้งาน Router ที่สร้างขึ้น
app.use(snapshotsRouter); // <<< ใช้งาน Router ที่สร้างขึ้น
app.listen(port, () => {
  console.log(`🚀 Express Server running on http://localhost:${port}`);
});
