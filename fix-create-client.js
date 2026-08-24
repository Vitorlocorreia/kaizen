const fs = require('fs');
const path = require('path');

function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach((file) => {
    file = path.join(dir, file);
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) {
      results = results.concat(walk(file));
    } else {
      if (file.endsWith('.ts') || file.endsWith('.tsx')) {
        results.push(file);
      }
    }
  });
  return results;
}

const files = walk('./src/app');
let modifiedCount = 0;

for (const file of files) {
  let content = fs.readFileSync(file, 'utf8');
  if (content.includes("from '@/lib/supabase/server'") || content.includes("from \"@/lib/supabase/server\"")) {
    const originalContent = content;
    // Replace createClient() with await createClient() but only if it's not already awaited
    content = content.replace(/(\bconst\s+\w+\s*=\s*)(?<!await\s+)createClient\(\)/g, '$1await createClient()');
    
    if (content !== originalContent) {
      fs.writeFileSync(file, content, 'utf8');
      console.log('Modified:', file);
      modifiedCount++;
    }
  }
}

console.log('Total files modified:', modifiedCount);
