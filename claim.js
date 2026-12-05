const UUID = process.env.EVO_UUID;
const PACKS = [
    { id: 1, name: 'Gold Free (40,000)' },
    { id: 3, name: 'Gems Free (32)' }
];

// Thời gian nghỉ giữa mỗi lần nhận: 5 phút (300,000 ms)
const INTERVAL_MS = 5 * 60 * 1000; 
// Số lần lặp lại trong 1 phiên chạy của GitHub (6 lần x 5 phút = 30 phút)
const MAX_LOOPS = 6; 

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function claimOnce(loopIndex) {
    const timeStr = new Date().toLocaleTimeString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' });
    console.log(`\n--- [${timeStr}] Lần nhận thứ ${loopIndex}/${MAX_LOOPS} ---`);

    const headers = {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Origin': 'https://evowars.io',
        'Referer': 'https://evowars.io/'
    };

    try {
        // Đồng bộ lại /profile trước khi nhận quà
        await fetch('https://master.evo.pixelhorns.com/api/client/user/profile', {
            method: 'POST',
            headers,
            body: `uuid=${UUID}`
        });

        // Gửi yêu cầu nhận đồng thời Gold và Gems
        const tasks = PACKS.map(async (pack) => {
            const res = await fetch(`https://master.evo.pixelhorns.com/api/client/user/collectibles/claim/pack/${pack.id}`, {
                method: 'POST',
                headers,
                body: `uuid=${UUID}`
            });
            const text = await res.text();
            return `[${pack.name}] Status ${res.status} -> ${text}`;
        });

        const results = await Promise.all(tasks);
        console.log(results.join('\n'));
    } catch (err) {
        console.log('⚠️ Lỗi mạng:', err.message);
    }
}

async function startBot() {
    if (!UUID) {
        console.error('❌ Chưa có EVO_UUID trong GitHub Secrets!');
        process.exit(1);
    }

    for (let i = 1; i <= MAX_LOOPS; i++) {
        await claimOnce(i);
        if (i < MAX_LOOPS) {
            console.log(`⏳ Đang đợi 5 phút cho lượt tiếp theo...`);
            await sleep(INTERVAL_MS);
        }
    }
    console.log('\n✅ Hoàn thành chu kỳ 30 phút, chờ GitHub gọi phiên tiếp theo.');
}

startBot();
