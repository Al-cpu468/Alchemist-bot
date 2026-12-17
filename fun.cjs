async function handleFun(sock, msg, config, settings) {
  const from = msg.key.remoteJid;
  const raw = msg.message?.conversation || msg.message?.extendedTextMessage?.text || "";
  const text = raw.trim();
  if (!text.startsWith(',')) return false;
  const ownerJid = config.ownerNumber + '@s.whatsapp.net';
  const sender = msg.key.participant || msg.key.remoteJid;
  const isOwner = true; // self-bot fix LID
  if (!isOwner) return false;
  const reply = (t) => sock.sendMessage(from, { text: t }, { quoted: msg });
  const cmd = text.split(' ')[0].toLowerCase();
  const funCmds = [',menu',',owner',',loveletter',',ghost',',anonymous',',imagine',',tts'];
  if (!funCmds.includes(cmd)) return false;
  if (cmd === ',menu') {
    await reply(`╭━━━━━━━━━━━━━━━━━━━╮
┃  ✨ 𝔸𝕃ℂℍ𝔼𝕄𝕀𝕊𝕋 ✨  ┃
┃  💎 𝓑𝓞𝓣 𝓟𝓡𝓔𝓜𝓘𝓤𝓜 💎  ┃
╰━━━━━━━━━━━━━━━━━━━╯

🌈 ━━━ 𝕊𝕋𝔸𝕋𝕌𝕊 ━━━ 🌈
🟢 Status View : ON
🟢 View Once : ON
🟢 Anti-Delete : ON
🟢 Anti-Delete Status : ON
🟢 Always Online : ON
🔴 Auto Typing : OFF
🔴 Auto Recording : OFF
🟢 Mass Sweep : ON
🟢 Block Calls : ON

⚡ ━━━ 𝓒𝓞𝓜𝓜𝓐𝓝𝓓𝓢 ━━━ ⚡
🔹 ,ping | ,jid | ,groups
🔹 ,sticker | ,vv | ,save
🔹 ,online on/off
🔹 ,antidelete on/off
🔹 ,antideletestatus on/off
🔹 ,autotyping on/off
🔹 ,autoreco on/off
🔹 ,viewonce on/off
🔹 ,statusview on/off
🔹 ,masssweep on/off
🔹 ,call on/off

🎭 ━━━ 𝔽𝕌ℕ ℤ𝕆ℕ𝔼 ━━━ 🎭
💌 ,loveletter [jina]
👻 ,ghost [ujumbe]
🕵️ ,anonymous [namba] [msg]
🎨 ,imagine [maelezo]
🎤 ,tts [maneno]

👑 ━━━ 𝓞𝓦𝓝𝓔𝓡 ━━━ 👑
💎 ,owner

🔒 𝓛𝓞𝓒𝓚 : Owner Tu
💜 𝓜𝓪𝓭𝓮 𝓑𝔂 𝓐𝓵𝓬𝓱𝓮𝓶𝓲𝓼𝓽 💜`);
    return true;
  }
  if (cmd === ',owner') { await reply('👑 𝓞𝓦𝓝𝓔𝓡 👑\n\n✨ Alchemist Bot ✨\n📱 Namba: 254792610397\n💬 Dm kwa biashara / msaada'); return true; }
  if (cmd === ',loveletter') {
    let target = text.replace(/,loveletter/i, '').trim() || 'mrembo';
    let letters = [`💌 Mpenzi ${target},\n\nTangu nikukuone, hata bundles zangu zimeanza kuisha haraka juu nakuwaza sana. 💖`, `💖 My dear ${target},\n\nUkinipenda, nitakupikia ugali na sukuma hadi uzeeke. 🍲`, `💘 Dear ${target},\n\nWewe ni kama WiFi ya kanisa, kila mtu anakutaka lakini mimi ndio nina password. 📶`];
    await sock.sendMessage(from, { text: letters[Math.floor(Math.random()*letters.length)] }, { quoted: msg }); return true;
  }
  if (cmd === ',ghost') {
    let g = text.replace(/,ghost/i, '').trim();
    if (!g) { await reply('👻 Andika kitu, e.g ,ghost Nimeona ex wako'); return true; }
    let sent = await sock.sendMessage(from, { text: g });
    setTimeout(async () => { try { await sock.sendMessage(from, { delete: sent.key }); } catch(e){} }, 5000); return true;
  }
  if (cmd === ',anonymous') {
    let parts = text.replace(/,anonymous/i, '').trim().split(' ');
    let number = parts[0]?.replace(/[^0-9]/g,''); let anonMsg = parts.slice(1).join(' ');
    if (!number || !anonMsg) { await reply('🕵️ Tumia hivi: ,anonymous 254712345678 Niaje'); return true; }
    try { await sock.sendMessage(number + '@s.whatsapp.net', { text: '🕵️ Anonymous:\n\n' + anonMsg }); await reply('✅ Imetumwa'); }
    catch(e){ await reply('❌ Imeshindikana - hakikisha namba ni sahihi'); } return true;
  }
  if (cmd === ',imagine') {
    let prompt = text.replace(/,imagine/i, '').trim();
    if (!prompt) { await reply('🎨 Andika nini nitengeneze, e.g ,imagine paka'); return true; }
    await reply('🎨 Nimetengeneza... subiri ⏳');
    try { let url = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}`; await sock.sendMessage(from, { image: { url }, caption: `✨ Hii hapa: ${prompt}` }, { quoted: msg }); }
    catch(e){ await reply('❌ Picha imeshindikana, jaribu tena'); } return true;
  }
  if (cmd === ',tts') {
    let say = text.replace(/,tts/i, '').trim();
    if (!say) { await reply('🎤 Andika kitu, e.g ,tts Niko Embu'); return true; }
    try { const gTTS = require('gtts'); const fs = require('fs'); const gtts = new gTTS(say, 'sw'); gtts.save('./voice.mp3', async () => { await sock.sendMessage(from, { audio: fs.readFileSync('./voice.mp3'), mimetype: 'audio/mp4', ptt: true }, { quoted: msg }); }); }
    catch(e){ await reply('Weka kwanza: npm install gtts'); } return true;
  }
  return false;
}
module.exports = handleFun;
