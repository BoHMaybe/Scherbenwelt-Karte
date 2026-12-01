const fs=require('fs');eval(fs.readFileSync(process.argv[2],'utf8')+';global.v1102Pdf=v1102Pdf');
const t0=Date.now();const L=v1102Pdf(fs.readFileSync(process.argv[3]));console.log('Felder',L.length,'ms',Date.now()-t0);
fs.writeFileSync(process.argv[4],JSON.stringify(L));
