import sharp from "sharp";
/* zooms depuis la capture 1440x900 */
await sharp("scripts/shots/hero-v2.png").extract({ left: 460, top: 180, width: 260, height: 260 }).resize(780).png().toFile("scripts/shots/lines-check2.png");
await sharp("scripts/shots/hero-v2.png").extract({ left: 840, top: 640, width: 360, height: 260 }).resize(1080).png().toFile("scripts/shots/contact-check2.png");
console.log("ok");
