module.exports.config = {
  name: "pabna",
  version: "1.2.0",
  hasPermssion: 0,
  credits: "𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍",
  description: "pabna template memes",
  commandCategory: "Picture",
  usages: "[@mention / reply]",
  cooldowns: 0,
  dependencies: {
    "fs-extra": "",
    "axios": "",
    "canvas": ""
  }
};

const COOLDOWN_MS = 60 * 1000;

const CAPTIONS = [
  "🤣😂 তুই তো পুরাই লেভেল-১০০ পাগল!\nতোর নামে পাবনার পাগলা গারদে লাইফটাইম মেম্বারশিপ কার্ড রেডি! 🏥🪪\nগেট খুলে পালাইছস নাকি, নাকি গার্ড ঘুমাইতেছিল? 🏃💨🤪",
  "😂🤦‍♂️ ভাই, তোর কথা শুনে আমার মাথার তার ছিঁড়ে গেছে! ⚡🤯\nআয়, নিজে হাতে তোকে পাবনার পাগলা গারদে ছেড়ে আসি,\nওরা তোর জন্য ব্যান্ড বাজায়া অপেক্ষা করতেছে! 🎺🥁👉",
  "🤣🧠 তোর মাথায় ব্রেন আছে নাকি সব সেল বিক্রি কইরা ফেলছস?\nপাবনার পাগলা গারদে তোর নামে সিট বুক করা আছে,\nজানালার পাশের সিট, ফ্রি হাওয়া সহ! 🪟🌬️🤣🏥",
  "😜😂 এই যে ভাই, সুখবর আছে, লটারি জিতছিস! 🎰\nপ্রথম পুরস্কার: পাবনার পাগলা গারদে VIP রুম,\nসাথে ফ্রি খাবার আর ফ্রি পাগলামি! 🍛🏨🤪",
  "🤣🙆‍♂️ তুই এমন পাগলামি করিস যে পাগলরাও তোরে দেখলে অটোগ্রাফ চায়! ✍️😂\nতুই না পাগলা গারদের চেয়ারম্যান হইতে পারবি! 👑🏥🤣",
  "😂👉 ভাই, সোজা হাঁট, ডানে বামে তাকাইস না!\nGPS লাগবে না, পাবনার পাগলা গারদ সোজা সামনে,\nতোর গন্তব্য একদম ফাইনাল, রিফান্ড নাই! 🚶‍♂️💨😂🏥",
  "🤪🤣 তোর মাথার ভেতর কি Wi-Fi চলে, নাকি শুধু পাগলামির 5G? 📶😂\nপাবনার পাগলা গারদে যা, ওখানে তোর সিগন্যাল ফুল পাবি,\nআর ডাটা ফ্রি পাগলামি আনলিমিটেড! 📡🤣",
  "😂🔥 তোর পাগলামি দেখে Google Map-ও কয়, ভাই আমি হাল ছাইড়া দিলাম! 🗺️🤣\nতুই সোজা পাবনার পাগলা গারদে যা,\nওখানেই তোর আসল ঠিকানা, ওখানেই তোর আসল পরিবার! 🏥❤️😂",
  "🤣😎 তুই নিজেরে ভাবিস হিরো, কিন্তু কাজকর্ম পুরাই কমেডি সার্কাস! 🎪🤡\nপাবনার পাগলা গারদে তোর জন্য স্পেশাল শো রাখা আছে,\nআজই চল, টিকিট ফ্রি! 🎟️👉🤣",
  "😂💀 তোর পাগলামির লেভেল দেখে ডাক্তারও নিজের চিকিৎসা করাইতে গেছে! 👨‍⚕️🤯\nতুই আগে পাবনার পাগলা গারদে যা,\nতারপর দেখা যাবে কে কারে সামলায়! 🏥😜🤣"
];

const TEMPLATE_URL = "https://i.imgur.com/u8VT5Ng.jpeg";
const REF = { w: 1536, h: 1024 };
const AVATAR_SENDER = { cx: 222, cy: 290, size: 192 };
const AVATAR_TARGET = { cx: 574, cy: 316, size: 172 };

const lastUsed = new Map();

function toBold(str) {
  return String(str ?? "").replace(/[A-Za-z0-9]/g, (ch) => {
    const code = ch.charCodeAt(0);
    if (code >= 65 && code <= 90) return String.fromCodePoint(0x1d400 + (code - 65));
    if (code >= 97 && code <= 122) return String.fromCodePoint(0x1d41a + (code - 97));
    if (code >= 48 && code <= 57) return String.fromCodePoint(0x1d7ce + (code - 48));
    return ch;
  });
}

function isBotAdmin(uid) {
  const admins = (global.config && global.config.ADMINBOT) || [];
  return admins.map(String).includes(String(uid));
}

module.exports.run = async ({ event, api, Users }) => {
  const fs = global.nodemodule["fs-extra"];
  const axios = global.nodemodule["axios"];
  const canvas = global.nodemodule["canvas"];

  const { threadID, messageID } = event;
  const senderID = String(event.senderID);
  const senderIsAdmin = isBotAdmin(senderID);

  const targetUserId = String(
    Object.keys(event.mentions || {})[0] ||
      (event.type === "message_reply" && event.messageReply && event.messageReply.senderID) ||
      event.senderID
  );

  if (!senderIsAdmin) {
    const now = Date.now();
    const last = lastUsed.get(senderID) || 0;
    const wait = COOLDOWN_MS - (now - last);
    if (wait > 0) {
      const secLeft = Math.ceil(wait / 1000);
      return api.sendMessage(
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» ⏳ ${toBold(secLeft)} সেকেন্ড পরে আবার চেষ্টা করুন
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
        threadID,
        messageID
      );
    }
    lastUsed.set(senderID, now);
  }

  const cacheDir = __dirname + "/cache";
  const outputPath = cacheDir + "/pabna_" + Date.now() + ".jpg";

  async function getAvatar(uid) {
    let picData;
    try {
      const picRes = await axios.get(
        `https://graph.facebook.com/${uid}/picture?width=512&height=512&access_token=6628568379%7Cc1e620fa708a1d5696fb991c1bde5662`,
        { responseType: "arraybuffer", headers: { "User-Agent": "Mozilla/5.0" } }
      );
      picData = picRes.data;
    } catch (e) {
      const info = await new Promise((resolve, reject) =>
        api.getUserInfo(uid, (err, res) => (err ? reject(err) : resolve(res)))
      );
      const thumb = info[uid] && info[uid].thumbSrc;
      const r2 = await axios.get(thumb, { responseType: "arraybuffer" });
      picData = r2.data;
    }
    return canvas.loadImage(Buffer.from(picData));
  }

  try {
    fs.ensureDirSync(cacheDir);

    const templateRes = await axios.get(TEMPLATE_URL, {
      responseType: "arraybuffer",
      headers: { "User-Agent": "Mozilla/5.0" }
    });
    const templateImage = await canvas.loadImage(Buffer.from(templateRes.data));

    const senderAvatar = await getAvatar(senderID);
    const targetAvatar =
      targetUserId === senderID ? senderAvatar : await getAvatar(targetUserId);

    const cv = canvas.createCanvas(templateImage.width, templateImage.height);
    const ctx = cv.getContext("2d");
    ctx.drawImage(templateImage, 0, 0);

    const kx = templateImage.width / REF.w;
    const ky = templateImage.height / REF.h;

    function drawCircle(img, spot) {
      const r = (spot.size * kx) / 2;
      const cx = spot.cx * kx;
      const cy = spot.cy * ky;
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(img, cx - r, cy - r, r * 2, r * 2);
      ctx.restore();
    }

    drawCircle(senderAvatar, AVATAR_SENDER);
    drawCircle(targetAvatar, AVATAR_TARGET);

    fs.writeFileSync(outputPath, cv.toBuffer("image/jpeg"));

    let name = "";
    try {
      name = await Users.getNameUser(targetUserId);
    } catch (e) {}
    if (!name) {
      try {
        const info = await new Promise((resolve, reject) =>
          api.getUserInfo(targetUserId, (err, res) => (err ? reject(err) : resolve(res)))
        );
        name = info[targetUserId] && info[targetUserId].name;
      } catch (e) {}
    }
    if (!name) name = "বন্ধু";

    const chosenCaption = CAPTIONS[Math.floor(Math.random() * CAPTIONS.length)];
    const formattedCaption = chosenCaption.split("\n").map((line) => `» ${line}`).join("\n");

    return api.sendMessage(
      {
        body:
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» 👤 ${toBold(name)}
${formattedCaption}
» 🆔 ${toBold("UID")}: ${toBold(targetUserId)}
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
        mentions: [{ tag: name, id: targetUserId }],
        attachment: fs.createReadStream(outputPath)
      },
      threadID,
      () => {
        try {
          fs.unlinkSync(outputPath);
        } catch (e) {}
      },
      messageID
    );
  } catch (error) {
    try {
      fs.unlinkSync(outputPath);
    } catch (e) {}
    lastUsed.delete(senderID);
    return api.sendMessage(
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» ❌ ${toBold("Error")}: ${toBold(error.message)}
» 🔁 আবার চেষ্টা করুন
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
      threadID,
      messageID
    );
  }
};
