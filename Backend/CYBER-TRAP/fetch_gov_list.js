const https = require('https');
const fs = require('fs');
const zlib = require('zlib');

const url = 'https://xaydungchinhsach.chinhphu.vn/danh-sach-146-website-co-dau-hieu-vi-pham-phap-luat-119221209124321461.htm';

const options = {
    headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept-Encoding': 'gzip, deflate, br'
    }
};

https.get(url, options, (res) => {
    let output;
    const encoding = res.headers['content-encoding'];

    if (encoding === 'gzip') {
        output = res.pipe(zlib.createGunzip());
    } else if (encoding === 'deflate') {
        output = res.pipe(zlib.createInflate());
    } else if (encoding === 'br') {
        output = res.pipe(zlib.createBrotliDecompress());
    } else {
        output = res;
    }

    let html = '';
    output.on('data', chunk => html += chunk.toString('utf8'));
    output.on('end', () => {
        fs.writeFileSync('page.html', html, 'utf8');
        console.log("Đã tải trang HTML, độ dài:", html.length);
    });
}).on('error', (e) => {
    console.error("Lỗi:", e.message);
});
