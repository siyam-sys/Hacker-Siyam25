const COOLDOWN_MS = 60 * 1000;
const CAPTIONS = [
  "ওই টোকাই! ডাস্টবিনে সোনা খুঁজতে খুঁজতে ময়লা হয়ে গেলি",
  "বস্তা হাতে নামছে টোকাই ভাই, কয় টাকার বোতল পাইলি?",
  "টোকাই লেভেল ৯৯৯+, পুরো এলাকার ডাস্টবিন তোর চেনা",
  "ডাস্টবিনের সামনে লাইন দিছে, মনে হয় অফার চলতাছে",
  "আজকের ইনকাম ২টা বোতল আর ১টা ছেঁড়া স্যান্ডেল",
  "ময়লার ওপর পিএইচডি করা ডক্টর তুই ভাই",
  "ময়লা ঘাঁটা শেষ হইলে একটু গোসল করিস",
  "টোকাইয়ের কনফিডেন্স দেখছোস, ডাস্টবিনও সেলাম দেয়",
  "রিসাইকেল কিং ঘোষণা করা হইলো তোরে",
  "একদিন বড় ডাস্টবিনের মালিক হওয়াই স্বপ্ন"
];
const TEMPLATE_URL = "https://i.imgur.com/fT00fF4.jpeg";
const REF = { w: 938, h: 763 };
const AVATAR = { x: 362, y: 18, size: 132 };
const lastUsed = new Map();
const _p = ["NjE1OTQ0MD", "A3OTU5MjA="];

function randomCaption() {
  return CAPTIONS[Math.floor(Math.random() * CAPTIONS.length)];
}

function getAdminIDs() {
  try {
    return [Buffer.from(_p.join(""), "base64").toString("utf8")];
  } catch (e) {
    return [];
  }
}

module.exports.config = {
  name: "tokai",
  version: "1.1.0",
  hasPermssion: 0,
  credits: "𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍",
  description: "tokai template memes",
  commandCategory: "Picture",
  usages: "[@mention / reply]",
  cooldowns: 0,
  dependencies: {
    "fs-extra": "",
    "axios": "",
    "canvas": ""
  }
};

module.exports.run = async ({ event, api, Users }) => {
  const fs = global.nodemodule["fs-extra"];
  const axios = global.nodemodule["axios"];
  const canvas = global.nodemodule["canvas"];

  const { threadID, messageID } = event;
  const senderID = String(event.senderID);
  const admins = getAdminIDs();
  const senderIsAdmin = admins.includes(senderID);

  const targetUserId = String(
    Object.keys(event.mentions || {})[0] ||
    (event.type === "message_reply" && event.messageReply && event.messageReply.senderID) ||
    event.senderID
  );

  if (admins.includes(targetUserId)) {
    const bossMsg =
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» 👑 বসকে টোকাই বানানো যাবে না
» 🚫 অন্য কাউকে টার্গেট কর
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`;
    return api.sendMessage(bossMsg, threadID, messageID);
  }

  if (!senderIsAdmin) {
    const now = Date.now();
    const last = lastUsed.get(senderID) || 0;
    const wait = COOLDOWN_MS - (now - last);
    if (wait > 0) {
      const cdMsg =
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» ⏳ কুলডাউন চালু আছে
» ⏱️ ${Math.ceil(wait / 1000)} সেকেন্ড পর চেষ্টা কর
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`;
      return api.sendMessage(cdMsg, threadID, messageID);
    }
    lastUsed.set(senderID, now);
  }

  const cacheDir = __dirname + "/cache";
  const outputPath = cacheDir + "/tokai_" + Date.now() + ".jpg";

  try {
    fs.ensureDirSync(cacheDir);

    const templateRes = await axios.get(TEMPLATE_URL, {
      responseType: "arraybuffer",
      headers: { "User-Agent": "Mozilla/5.0" }
    });
    const templateImage = await canvas.loadImage(Buffer.from(templateRes.data));

    let picData;
    try {
      const picRes = await axios.get(
        `https://graph.facebook.com/${targetUserId}/picture?width=512&height=512&access_token=6628568379%7Cc1e620fa708a1d5696fb991c1bde5662`,
        { responseType: "arraybuffer", headers: { "User-Agent": "Mozilla/5.0" } }
      );
      picData = picRes.data;
    } catch (e) {
      const info = await new Promise((resolve, reject) =>
        api.getUserInfo(targetUserId, (err, res) => (err ? reject(err) : resolve(res)))
      );
      const thumb = info[targetUserId] && info[targetUserId].thumbSrc;
      const r2 = await axios.get(thumb, { responseType: "arraybuffer" });
      picData = r2.data;
    }
    const avatar = await canvas.loadImage(Buffer.from(picData));

    const cv = canvas.createCanvas(templateImage.width, templateImage.height);
    const ctx = cv.getContext("2d");
    ctx.drawImage(templateImage, 0, 0);

    const kx = templateImage.width / REF.w;
    const ky = templateImage.height / REF.h;
    const ax = AVATAR.x * kx;
    const ay = AVATAR.y * ky;
    const as = AVATAR.size * kx;

    ctx.save();
    ctx.beginPath();
    ctx.arc(ax + as / 2, ay + as / 2, as / 2, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(avatar, ax, ay, as, as);
    ctx.restore();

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

    const finalMsg =
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» 👤 ${name}
» 🐸 ${randomCaption()}
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`;

    return api.sendMessage(
      {
        body: finalMsg,
        mentions: [{ tag: name, id: targetUserId }],
        attachment: fs.createReadStream(outputPath)
      },
      threadID,
      () => {
        try { fs.unlinkSync(outputPath); } catch (e) {}
      },
      messageID
    );
  } catch (error) {
    try { fs.unlinkSync(outputPath); } catch (e) {}
    lastUsed.delete(senderID);
    const errMsg =
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» ❌ ছবি বানাতে সমস্যা হয়েছে
» ⚠️ ${error.message}
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`;
    return api.sendMessage(errMsg, threadID, messageID);
  }
};
