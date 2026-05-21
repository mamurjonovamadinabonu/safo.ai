const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🔄 Safo AI MVP tayyorlanmoqda...');
console.log('🌐 Internetga ulash uchun yengil va tezkor Cloudflare Tunnel ochilmoqda...');

const npxCommand = process.platform === 'win32' ? 'npx.cmd' : 'npx';

// Cloudflare tunnelini ishga tushirish (Splash screen va 503 xatolarisiz ishlashi uchun)
const tunnelProcess = spawn(npxCommand, ['cloudflared', 'tunnel', '--url', 'http://localhost:3000'], { cwd: __dirname, shell: true });

let urlFound = false;

// Cloudflared chiqishlarni asosan stderr'ga yozadi
tunnelProcess.stderr.on('data', (data) => {
    const output = data.toString();
    const match = output.match(/(https:\/\/[a-zA-Z0-9-]+\.trycloudflare\.com)/);
    
    if (match && !urlFound) {
        urlFound = true;
        const url = match[1];
        console.log(`\n✅ Tunnel muvaffaqiyatli ochildi!\n🔗 URL: ${url}`);
        console.log(`✨ Endi Telegram ilovasida "503 - Bad Gateway" yoki "Tunnel Unavailable" xatolari bo'lmaydi!`);
        
        const envPath = path.join(__dirname, '.env');
        if (fs.existsSync(envPath)) {
            let envContent = fs.readFileSync(envPath, 'utf8');
            if (envContent.includes('WEB_APP_URL=')) {
                envContent = envContent.replace(/WEB_APP_URL=.*/g, `WEB_APP_URL=${url}`);
            } else {
                envContent += `\nWEB_APP_URL=${url}`;
            }
            fs.writeFileSync(envPath, envContent);
            console.log('✅ .env faylidagi WEB_APP_URL yangilandi!');
        }
        
        console.log('\n🤖 Telegram bot va server ishga tushirilmoqda...\n');
        const botProcess = spawn('node', ['bot.js'], { 
            stdio: 'inherit', 
            cwd: __dirname, 
            shell: true,
            env: { ...process.env, WEB_APP_URL: url }
        });
        
        botProcess.on('close', (code) => {
            tunnelProcess.kill();
        });
    }
});

tunnelProcess.on('close', (code) => {
    console.log(`Tunnel yopildi. Kod: ${code}`);
});

process.on('SIGINT', () => {
    console.log('\nJarayon to\'xtatilmoqda...');
    tunnelProcess.kill();
    process.exit();
});
