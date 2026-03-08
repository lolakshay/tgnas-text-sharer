const fs = require('fs');
['index.html', 'why.html', 'faq.html', 'security.html', 'legal.html'].forEach(file => {
    let content = fs.readFileSync(file, 'utf8');
    content = content.replace(/href="index\.html"/g, 'href="/"');
    content = content.replace(/href="why\.html"/g, 'href="/why"');
    content = content.replace(/href="faq\.html"/g, 'href="/faq"');
    content = content.replace(/href="security\.html"/g, 'href="/security"');
    content = content.replace(/href="legal\.html"/g, 'href="/legal"');
    fs.writeFileSync(file, content);
});
console.log('All links updated!');
