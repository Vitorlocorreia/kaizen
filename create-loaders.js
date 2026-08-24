const fs = require('fs');
const routes = ['dashboard', 'agenda', 'customers', 'finance', 'commissions', 'analytics', 'notifications', 'settings', 'team', 'services'];

routes.forEach(r => {
  const p = 'src/app/(app)/' + r + '/loading.tsx';
  if (!fs.existsSync(p)) {
    fs.writeFileSync(p, 'import { PageSkeleton } from "@/components/ui/page-skeleton"\n\nexport default function Loading() {\n  return <PageSkeleton />\n}');
    console.log('Created ' + p);
  }
});

const publicRoute = 'src/app/[orgSlug]/loading.tsx';
if (!fs.existsSync(publicRoute)) {
  fs.writeFileSync(publicRoute, 'import { PageSkeleton } from "@/components/ui/page-skeleton"\n\nexport default function Loading() {\n  return <div className="p-4 sm:p-6 max-w-screen-md mx-auto"><PageSkeleton /></div>\n}');
  console.log('Created ' + publicRoute);
}
