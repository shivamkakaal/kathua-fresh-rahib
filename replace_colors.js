const fs = require('fs');
let content = fs.readFileSync('app/components/Navbar.tsx', 'utf8');

// Replacements
content = content.replace(/linear-gradient\(135deg, #FFF8F0 0%, #FFF3E4 40%, #FFEBD4 100%\)/g, 'linear-gradient(135deg, #F0FDF4 0%, #DCFCE7 40%, #BBF7D0 100%)');
content = content.replace(/linear-gradient\(180deg, #FFF8F0 0%, #FFF3E4 50%, #FFEBD4 100%\)/g, 'linear-gradient(180deg, #F0FDF4 0%, #DCFCE7 50%, #BBF7D0 100%)');

content = content.replace(/rgba\(180, 120, 60, 0\.10\)/g, 'rgba(34, 197, 94, 0.10)');
content = content.replace(/rgba\(255,165,0,0\.08\)/g, 'rgba(34, 197, 94, 0.08)');
content = content.replace(/rgba\(200,130,50,0\.18\)/g, 'rgba(34, 197, 94, 0.18)');
content = content.replace(/rgba\(255,165,0,0\.12\)/g, 'rgba(34, 197, 94, 0.12)');
content = content.replace(/rgba\(255,165,0,0\.2\)/g, 'rgba(34, 197, 94, 0.2)');
content = content.replace(/rgba\(200,130,50,0\.15\)/g, 'rgba(34, 197, 94, 0.15)');
content = content.replace(/rgba\(255,165,0,0\.15\)/g, 'rgba(34, 197, 94, 0.15)');
content = content.replace(/rgba\(255,165,0,0\.3\)/g, 'rgba(34, 197, 94, 0.3)');
content = content.replace(/rgba\(200,130,50,0\.06\)/g, 'rgba(34, 197, 94, 0.06)');

content = content.replace(/#2D1B00/g, '#064E3B');
content = content.replace(/#B08050/g, '#059669');
content = content.replace(/#E8D5C0/g, '#86EFAC');
content = content.replace(/#F5E0C8/g, '#bbf7d0');
content = content.replace(/#DEC4A8/g, '#86EFAC');
content = content.replace(/#6B4520/g, '#065F46');
content = content.replace(/#4A3320/g, '#064E3B');

fs.writeFileSync('app/components/Navbar.tsx', content);
console.log('Done!');
