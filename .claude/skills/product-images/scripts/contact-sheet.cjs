// Build a labelled contact sheet (4 per row) to compare candidate previews in one image.
// Usage: node contact-sheet.cjs <dir> <out.jpg> <path-to-UPWeb> <name1> <name2> ...  (names without .jpg)
const path=require("path"),fs=require("fs"),{createRequire}=require("module");
const [dir,out,upweb,...names]=process.argv.slice(2);
const sharp=createRequire(path.join(upweb,"package.json"))("sharp");
const W=420,H=315,cols=4;
(async()=>{const tiles=[];
for(const [i,n] of names.entries()){
 const img=await sharp(path.join(dir,n+".jpg")).resize(W,H,{fit:"contain",background:"#222"}).toBuffer();
 const label=Buffer.from(`<svg width="${W}" height="28"><rect width="100%" height="100%" fill="black" opacity="0.7"/><text x="6" y="20" font-size="18" fill="yellow" font-family="Arial">${n}</text></svg>`);
 tiles.push({input:img,left:(i%cols)*W,top:Math.floor(i/cols)*H},{input:label,left:(i%cols)*W,top:Math.floor(i/cols)*H});}
const rows=Math.ceil(names.length/cols);
await sharp({create:{width:cols*W,height:rows*H,channels:3,background:"#111"}}).composite(tiles).jpeg({quality:80}).toFile(out);})();
