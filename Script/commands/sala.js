module.exports.config = {
  name: "sala",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍",
  description: "Sala banner with random caption",
  commandCategory: "banner",
  usePrefix: true,
  usages: "[@mention | reply]",
  cooldowns: 40,
  dependencies: {
    "axios": "",
    "fs-extra": "",
    "path": "",
    "canvas": ""
  }
};

const TEMPLATE_URL = "https://i.imgur.com/vxfoQt2.jpeg";
const REF_W = 1536;
const REF_H = 1024;
const LEFT = { x: 265, y: 359, rx: 133, ry: 130 };
const RIGHT = { x: 1352, y: 361, rx: 125, ry: 127 };

const TEXTS = [
  "সালা 😂 তোর ল্যাংটা কালের বন্ধুকে বিয়ে করলি! 💍🤣\nছোটবেলার গোপন কাহিনি এখন বউয়ের কাছে ফাঁস হবে! 🤭🔥",
  "সালা 😂 ছোটবেলার বন্ধু আজ বিয়ে করে পুরাই বউয়ের গোলাম! 🤣💍\nআগে একসাথে দুষ্টুমি করতি, এখন বউয়ের ভয়ে চুপচাপ থাকিস! 🤣🙈",
  "সালা 😂 ল্যাংটা কালের বন্ধুর বিয়ে দেখে অবাক! 🤣💍\nযে বন্ধু একসময় কাপড় নিয়ে দৌড়াত, আজ সে বউ নিয়ে ঘুরে! 😆❤️",
  "সালা 🤣 তোর বিয়েতে পুরোনো দিনের কথা মনে পড়ে! 😂\nবউ যদি ছোটবেলার কাহিনি জানে, তোর খবর আছে রে ভাই! 🤣🤫",
  "সালা 😜 বন্ধুত্ব থেকে জামাই-বন্ধু, কী দারুণ কাহিনি! 💍😂\nল্যাংটা কালের বন্ধু আজ বিয়ে করে, আর আমরা হাসতে হাসতে শেষ! 🤣🔥"
];

function toBold(str) {
  return String(str ?? "").replace(/[A-Za-z0-9]/g, (ch) => {
    const code = ch.charCodeAt(0);
    if (code >= 65 && code <= 90) return String.fromCodePoint(0x1d400 + (code - 65));
    if (code >= 97 && code <= 122) return String.fromCodePoint(0x1d41a + (code - 97));
    if (code >= 48 && code <= 57) return String.fromCodePoint(0x1d7ce + (code - 48));
    return ch;
  });
}

module.exports.run = async function ({ event, api }) {
  const axios = require("axios");
  const fs = require("fs-extra");
  const path = require("path");
  const { createCanvas, loadImage } = require("canvas");

  const { threadID, messageID, senderID, mentions, messageReply } = event;

  let targetID = null;
  if (mentions && Object.keys(mentions).length > 0) {
    targetID = Object.keys(mentions)[0];
  } else if (messageReply && messageReply.senderID) {
    targetID = messageReply.senderID;
  }

  if (!targetID) {
    return api.sendMessage(
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» ⚠️ কাউকে 𝐌𝐞𝐧𝐭𝐢𝐨𝐧 
» 🤡 করো বা 𝐑𝐞𝐩𝐥𝐲 দাও
» 📌 ${toBold("sala [@mention | reply]")}
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
      threadID,
      messageID
    );
  }

  const cacheDir = path.join(__dirname, "cache");
  fs.ensureDirSync(cacheDir);
  const imgPath = path.join(cacheDir, `sala_${senderID}_${targetID}.png`);
  const templatePath = path.join(cacheDir, "sala_template.jpg");

  const getTemplate = async () => {
    if (!fs.existsSync(templatePath)) {
      try {
        const res = await axios.get(TEMPLATE_URL, {
          responseType: "arraybuffer",
          timeout: 30000,
          headers: {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
            "Referer": "https://imgur.com/"
          }
        });
        fs.writeFileSync(templatePath, Buffer.from(res.data));
      } catch (err) {
        throw new Error("TEMPLATE download failed: " + (err.response?.status || err.message));
      }
    }
    return loadImage(templatePath);
  };

  const getAvatar = async (uid) => {
    const url = `https://graph.facebook.com/${uid}/picture?width=720&height=720&access_token=6628568379|c1e620fa708a1d5696fb991c1bde5662`;
    try {
      const res = await axios.get(url, { responseType: "arraybuffer", timeout: 20000 });
      return loadImage(Buffer.from(res.data));
    } catch (err) {
      throw new Error("AVATAR download failed: " + (err.response?.status || err.message));
    }
  };

  try {
    const [template, avatar1, avatar2] = await Promise.all([
      getTemplate(),
      getAvatar(senderID),
      getAvatar(targetID)
    ]);

    const W = template.width;
    const H = template.height;
    const sx = W / REF_W;
    const sy = H / REF_H;

    const canvas = createCanvas(W, H);
    const ctx = canvas.getContext("2d");
    ctx.drawImage(template, 0, 0, W, H);

    const drawAvatar = (img, c) => {
      const cx = c.x * sx;
      const cy = c.y * sy;
      const rx = c.rx * sx;
      const ry = c.ry * sy;
      const w = rx * 2;
      const h = ry * 2;
      const scale = Math.max(w / img.width, h / img.height);
      const dw = img.width * scale;
      const dh = img.height * scale;
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(img, cx - dw / 2, cy - dh / 2, dw, dh);
      ctx.restore();
    };

    drawAvatar(avatar2, LEFT);
    drawAvatar(avatar1, RIGHT);

    fs.writeFileSync(imgPath, canvas.toBuffer("image/png"));

    const text = TEXTS[Math.floor(Math.random() * TEXTS.length)];

    return api.sendMessage(
      {
        body:
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» ${text.split("\n").join("\n» ")}
» 🆔 𝐔𝐈𝐃: ${toBold(targetID)}
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
        attachment: fs.createReadStream(imgPath)
      },
      threadID,
      () => fs.unlink(imgPath, () => {}),
      messageID
    );
  } catch (e) {
    const errDetail = toBold(e.response?.status || e.message);
    return api.sendMessage(
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» ❌ ${toBold("Error")}: ${errDetail}
» 🔁 আবার চেষ্টা করুন
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
      threadID,
      messageID
    );
  }
};
