const fs = require('fs');
const content = fs.readFileSync('node_modules/react-day-picker/dist/index.d.ts', 'utf8');
const match = content.match(/export type DateRange = [^;]+/);
console.log(match ? match[0] : 'Not found');
