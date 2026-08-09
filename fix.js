const fs = require('fs');
let data = fs.readFileSync('src/js/main.js', 'utf8');

data = data.replace(/entity:\s*"MicroFlow<br>.*/, 'entity: "MicroFlow<br>🧠",');
data = data.replace(/entity:\s*"3.*National Hackathon Winner",/, 'entity: "3× National Hackathon Winner",');
data = data.replace(/entity:\s*"50\+ Active Users<br>.*/, 'entity: "50+ Active Users<br>🚀",');
data = data.replace(/entity:\s*"WorthIt<br>.*/, 'entity: "WorthIt<br>🛍️",');
data = data.replace(/entity:\s*"4 Production Projects<br>.*/, 'entity: "4 Production Projects<br>💻",');

fs.writeFileSync('src/js/main.js', data, 'utf8');
