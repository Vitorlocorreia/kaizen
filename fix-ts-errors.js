const fs = require('fs');

// 1. next.config.ts
let nextConfig = fs.readFileSync('next.config.ts', 'utf8');
nextConfig = nextConfig.replace(/hideSourceMaps: true,?/g, '');
fs.writeFileSync('next.config.ts', nextConfig);

// 2. tsconfig.json
let tsConfig = fs.readFileSync('tsconfig.json', 'utf8');
if (!tsConfig.includes('"esModuleInterop": true')) {
  tsConfig = tsConfig.replace(/"compilerOptions": \{/, '"compilerOptions": {\n    "esModuleInterop": true,');
  fs.writeFileSync('tsconfig.json', tsConfig);
}

// 3. layout.tsx
let layout = fs.readFileSync('src/app/layout.tsx', 'utf8');
layout = layout.replace(/\{ children \}: LayoutProps/g, '{ children }: { children: React.ReactNode }');
fs.writeFileSync('src/app/layout.tsx', layout);

// 4. e2e spec
let e2e = fs.readFileSync('e2e/sprint-9-onboarding.spec.ts', 'utf8');
e2e = e2e.replace(/user\.user\./g, 'user?.user?.');
fs.writeFileSync('e2e/sprint-9-onboarding.spec.ts', e2e);
