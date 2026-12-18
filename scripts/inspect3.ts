import sharp from "sharp";
import { join } from "path";
/* région mystérieuse de la capture: x 480-660, y 200-420 */
await sharp(join(process.cwd(), "scripts/shots/hero-after.png"))
  .extract({ left: 480, top: 200, width: 180, height: 220 }).resize(720).png()
  .toFile("scripts/shots/mystery-zoom.png");
console.log("ok");
