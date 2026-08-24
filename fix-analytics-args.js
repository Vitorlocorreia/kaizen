const fs = require('fs');

const pages = [
  'src/app/(app)/analytics/crm/page.tsx',
  'src/app/(app)/analytics/finance/page.tsx',
  'src/app/(app)/analytics/page.tsx',
  'src/app/(app)/analytics/scheduling/page.tsx'
];

pages.forEach(p => {
  let content = fs.readFileSync(p, 'utf8');
  // Replace `{ from: dateRange.from as Date, to: dateRange.to as Date }`
  // with `{ start: dateRange.from as Date, end: dateRange.to as Date }`
  content = content.replace(/from: (.*?) as Date,/g, 'start: $1 as Date,');
  content = content.replace(/to: (.*?) as Date/g, 'end: $1 as Date');
  
  // also fix in case it's not "as Date"
  content = content.replace(/from: dateRange\.from,/g, 'start: dateRange.from,');
  content = content.replace(/to: dateRange\.to/g, 'end: dateRange.to');

  fs.writeFileSync(p, content);
});
