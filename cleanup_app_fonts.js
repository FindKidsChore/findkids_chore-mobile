const fs = require('fs');
const path = require('path');

const walkSync = (dir, filelist = []) => {
  fs.readdirSync(dir).forEach(file => {
    const dirFile = path.join(dir, file);
    if (fs.statSync(dirFile).isDirectory()) {
      filelist = walkSync(dirFile, filelist);
    } else {
      if (dirFile.endsWith('.tsx') || dirFile.endsWith('.ts')) {
        filelist.push(dirFile);
      }
    }
  });
  return filelist;
};

const appFiles = walkSync(path.join(__dirname, 'app'));

appFiles.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  let original = content;
  
  // Replace property assignments
  content = content.replace(/fontFamily:\s*'[^']*_700Bold',?/g, "fontWeight: 'bold',");
  content = content.replace(/fontFamily:\s*'[^']*_600SemiBold',?/g, "fontWeight: '600',");
  content = content.replace(/fontFamily:\s*'[^']*_500Medium',?/g, "fontWeight: '500',");
  content = content.replace(/fontFamily:\s*'[^']*_400Regular',?/g, "");
  
  if (content !== original) {
    fs.writeFileSync(file, content);
    console.log(`Cleaned up ${file}`);
  }
});
