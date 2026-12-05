const UUID = process.env.EVO_UUID;
const PACKS = [
    { id: 1, name: 'Gold Free (40,000)' },
    { id: 3, name: 'Gems Free (32)' }
];

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

async function claimOnce(minute) {
    const tasks = PACKS.map(async (pack) => {
        try {
            const res = await fetch(`https://master.evo.pixelhorns.com/api/client/user/collectibles/claim/pack/${pack.id}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                    'Origin': 'https://evowars.io',
                    'Referer': 'https://evowars.io/'
                },
                body: `uuid=${UUID}`
            });
            const text = await res.text();
            return `[Phút ${minute} - ${pack.name}] Status ${res.status} -> ${text}`;
        } catch (err) {
            return `[Phút ${minute} - ${pack.name}] Lỗi: ${err.message}`;
        }
    });

    const results = await Promise.all(tasks);
    console.log(results.join('\n'));
}

async function main() {
    for (let i = 1; i <= 5; i++) {
        await claimOnce(i);
        if (i < 5) await sleep(60000); // Nghỉ 60 giây giữa mỗi lần bắn
    }
}

main();
