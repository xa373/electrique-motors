import sharp from "sharp";
await sharp("scripts/shots/hero-v3.png").extract({ left: 840, top: 640, width: 360, height: 260 }).resize(1080).png().toFile("scripts/shots/contact-check3.png");
console.log("ok");
