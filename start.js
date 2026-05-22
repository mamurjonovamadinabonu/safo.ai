const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🔄 Safo AI MVP tayyorlanmoqda...');
console.log('🌐 Cloudflare Tunnel ochilmoqda...');

const npxCommand = process.platform === 'win32' ? 'npx.cmd' : 'npx';

// Cloudflare tunnel
const tunnelProcess = spawn(
    npxCommand,
    ['cloudflared', 'tunnel', '--url', 'http://localhost:3000'],
    { cwd: __dirname, shell: true }
);

let urlFound = false;

tunnelProcess.stderr.on('data', (data) => {
    const output = data.toString();
    const match = output.match(/(https:\/\/[a-zA-Z0-9-]+\.trycloudflare\.com)/);

    if (match && !urlFound) {
        urlFound = true;
        const url = match[1];
        console.log(`\n✅ Tunnel muvaffaqiyatli ochildi!\n🔗 URL: ${url}`);

        // .env yangilash
        const envPath = path.join(__dirname, '.env');
        if (fs.existsSync(envPath)) {
            let envContent = fs.readFileSync(envPath, 'utf8');
            envContent = envContent.includes('WEB_APP_URL=')
                ? envContent.replace(/WEB_APP_URL=.*/g, `WEB_APP_URL=${url}`)
                : envContent + `\nWEB_APP_URL=${url}`;
            fs.writeFileSync(envPath, envContent);
            console.log('✅ .env faylidagi WEB_APP_URL yangilandi!');
        }

        const env = { ...process.env, WEB_APP_URL: url };

        console.log('\n📦 Express Server (server.js) ishga tushirilmoqda...\n');
        const serverProcess = spawn('node', ['server.js'], {
            stdio: 'inherit', cwd: __dirname, shell: true, env
        });

        console.log('\n🤖 Telegram Bot (bot.js) ishga tushirilmoqda...\n');
        const botProcess = spawn('node', ['bot.js'], {
            stdio: 'inherit', cwd: __dirname, shell: true, env
        });

        serverProcess.on('close', () => {
            botProcess.kill();
            tunnelProcess.kill();
        });

        botProcess.on('close', () => {
            serverProcess.kill();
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
