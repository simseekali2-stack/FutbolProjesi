export const TEAMS = [
  { name: 'Göztepe', league_id: '482ofyysbdbeoxauk19yg7tdt', team_id: 'cjbaf8s09qoa1n11r33gc560x' },
  { name: 'Gaziemir GSK', league_id: 'eg9t4hey3lmbfhcsj5m4qnxbe', team_id: '49d6q1o2xopencafvo394wga2' },
  { name: 'Torbalıspor', league_id: 'eg9t4hey3lmbfhcsj5m4qnxbe', team_id: '8avcvywly8jq38j97pvqhq6au' },
  { name: 'Ödemiş Spor', league_id: 'eg9t4hey3lmbfhcsj5m4qnxbe', team_id: '9spiqg0xwy3yrvhvm8v9naeei' },
  { name: 'İzmirspor', league_id: 'eg9t4hey3lmbfhcsj5m4qnxbe', team_id: '1esmc9yso9vf4u4e0d5bdpbz6' },
  { name: 'Güzeltepe FSK', league_id: 'eg9t4hey3lmbfhcsj5m4qnxbe', team_id: 'lfa16959937518334124435' },
  { name: 'Karşıyaka', league_id: '907l7wtxdvugdo9i2249wcmr0', team_id: '954m72kxgxcclz6616ftz40ol' },
  { name: 'Altay', league_id: '907l7wtxdvugdo9i2249wcmr0', team_id: '1be5kh0s1w7rnlgr52u4iwhcc' },
  { name: 'Bornova 1877', league_id: '907l7wtxdvugdo9i2249wcmr0', team_id: 'b1ah5tdgqfyvs02egc5pazc44' },
  { name: 'Tire 2021', league_id: '907l7wtxdvugdo9i2249wcmr0', team_id: '568q5disreufhmb9u7lufmk2c' },
  { name: 'İzmir Çoruhlu', league_id: '907l7wtxdvugdo9i2249wcmr0', team_id: '8uyex9dov11t4a7wnwp6hszps' },
  { name: 'Altınordu', league_id: '2nttcoriwf5co73vmz1vr8frm', team_id: 'cf1c6a2b58bctn942clfczes7' },
  { name: 'Bucaspor 1928', league_id: '2nttcoriwf5co73vmz1vr8frm', team_id: '4be73edfeisgod6uf61vyezm2' },
  { name: 'Aliağa FK', league_id: '2nttcoriwf5co73vmz1vr8frm', team_id: '9w3yfsoinq6zc2eu4zva4cl7u' },
  { name: 'Menemen FK', league_id: '2nttcoriwf5co73vmz1vr8frm', team_id: '7rrmbyz3cs034vdbvbi3tc06s' }
];

export const slugify = (text: string) => {
  if (!text) return '';
  return text.toString().toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[üÜ]/g, 'u')
    .replace(/[öÖ]/g, 'o')
    .replace(/[çÇ]/g, 'c')
    .replace(/[şŞ]/g, 's')
    .replace(/[ğĞ]/g, 'g')
    .replace(/[ıİ]/g, 'i')
    .replace(/[^\w\-]+/g, '')
    .replace(/\-\-+/g, '-')
    .replace(/^-+/, '')
    .replace(/-+$/, '');
};
