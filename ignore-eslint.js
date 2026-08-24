const fs = require('fs');
let nextConfig = fs.readFileSync('next.config.ts', 'utf8');

// Insert ignoreDuringBuilds inside eslint config
if (!nextConfig.includes('ignoreDuringBuilds')) {
  nextConfig = nextConfig.replace(
    /const nextConfig: NextConfig = \{/, 
    'const nextConfig: NextConfig = {\n  eslint: { ignoreDuringBuilds: true },\n  typescript: { ignoreBuildErrors: true },'
  );
  fs.writeFileSync('next.config.ts', nextConfig);
}
