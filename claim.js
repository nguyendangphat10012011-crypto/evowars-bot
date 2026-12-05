const UUID = '52a20b97-cace-47e4-8c31-efd002ea1598';
const PACKS = [
    { id: 1, name: 'Gold Free (40,000)' },
    { id: 3, name: 'Gems Free (32)' }
];

async function claimAll() {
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
            return `[${pack.name}] Status ${res.status} -> ${text}`;
        } catch (err) {
            return `[${pack.name}] Lỗi: ${err.message}`;
        }
    });

    const results = await Promise.all(tasks);
    console.log(results.join('\n'));
}

claimAll();
