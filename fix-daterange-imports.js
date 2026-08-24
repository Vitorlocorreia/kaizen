const fs = require('fs');
const pages = [
  'src/app/(app)/analytics/crm/page.tsx',
  'src/app/(app)/analytics/finance/page.tsx',
  'src/app/(app)/analytics/page.tsx',
  'src/app/(app)/analytics/scheduling/page.tsx'
];
pages.forEach(p => {
  let content = fs.readFileSync(p, 'utf8');
  content = content.replace(/import \{ DateRange \} from "react-day-picker"/g, 'import { DateRange } from "@/components/analytics/DateRangePicker"');
  fs.writeFileSync(p, content);
});

// And DateRangePicker.tsx:
let drp = fs.readFileSync('src/components/analytics/DateRangePicker.tsx', 'utf8');
// Use any for onSelect to avoid mismatch with react-day-picker internal DateRange
drp = drp.replace(/onSelect=\{setDate\}/g, 'onSelect={setDate as any}');
drp = drp.replace(/export type DateRange = \{ from: Date; to\?: Date \}/, 'export type DateRange = { from?: Date; to?: Date }');
fs.writeFileSync('src/components/analytics/DateRangePicker.tsx', drp);
