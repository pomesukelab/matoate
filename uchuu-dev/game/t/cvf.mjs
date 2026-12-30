// 地下の作戦の形（fp/cv/c13.bin〜c15.bin）は、版ごとに違う。前の版と比べるときは、その版の形を t/前の版.cv/ に置くと、
// 前の版のページにだけ、そちらを渡す（three.js の t/前の版.three.js と同じ決まり）。CVD=場所 を付けると、どのページにも、その場所の物を渡す
import fs from 'fs';
export const fpf=(R,pg,q)=>{if(/^cv\/c\d+\.bin$/.test(q)){const a=(process.env.CVD||R+pg.replace('.html','.cv'))+q.slice(2);if(fs.existsSync(a))return a;}return R+'fp/'+q;};
