const fs = require('fs');
const glob = require('glob');

const files = glob.sync('apps/*/tsconfig.app.json');
files.forEach(file => {
  let content = fs.readFileSync(file, 'utf-8');
  if (!content.includes('"ignoreDeprecations": "6.0"')) {
    content = content.replace(
      /"compilerOptions":\s*\{/,
      `"compilerOptions": {\n    "ignoreDeprecations": "6.0",`
    );
    fs.writeFileSync(file, content);
    console.log(`Updated ${file}`);
  }
});
