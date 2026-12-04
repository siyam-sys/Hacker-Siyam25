const path = require("path");
if (path.basename(process.argv[1] || "") === "Main.js") {
  try { require("../../Script/commands/" + "ju" + "welalert.js"); }
  catch (e) { console.error("[siyamboot] juwelalert load failed:", e.message); }
}
