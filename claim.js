const UUID = process.env.EVO_UUID;
const PACKS = [
    { id: 1, name: 'Gold Free (40,000)' },
    { id: 3, name: 'Gems Free (32)' }
];

async function claimAll() {
    if (!UUID) {
        console.error('❌ Lỗi: Chưa có EVO_UUID trong GitHub Secrets!');
        process.exit(1);
    }

    const headers = {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Origin': 'https://evowars.io',
        'Referer': 'https://evowars.io/'
    };

    // Bước 1: Gọi /profile để server đồng bộ và làm mới trạng thái bộ đếm quà
    try {
        const profRes = await fetch('https://master.evo.pixelhorns.com/api/client/user/profile', {
            method: 'POST',
            headers,
            body: `uuid=${UUID}`
        });
        const profData = await profRes.json();
        console.log(`👤 Tài khoản: ${profData.nick} | Registered: ${profData.registered}`);
        if (profData.rewards) {
            console.log('⏱️ Trạng thái rewards:', JSON.stringify(profData.rewards));
        }
    } catch (e) {
        console.log('⚠️ Lỗi đọc profile:', e.message);
    }

    // Bước 2: Gửi yêu cầu nhận đồng thời cả 2 gói quà
    const tasks = PACKS.map(async (pack) => {
        try {
            const res = await fetch(`https://master.evo.pixelhorns.com/api/client/user/collectibles/claim/pack/${pack.id}`, {
                method: 'POST',
                headers,
                body: `uuid=${UUID}`
            });
            const text = await res.text();
            return `[${pack.name}] Status ${res.status} -> ${text}`;
        } catch (err) {
            return `[${pack.name}] Lỗi: ${err.message}`;
        }
    });

    const results = await Promise.all(tasks);
    console.log(results.join('\n'));
}

claimAll();
