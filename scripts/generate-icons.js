const sharp = require('sharp')
const path = require('path')

const sizes = [72, 96, 128, 144, 152, 192, 384, 512]
const src = path.join(__dirname, '..', 'public', 'logo.png')
const outDir = path.join(__dirname, '..', 'public', 'icons')

async function run() {
  for (const size of sizes) {
    const out = path.join(outDir, `icon-${size}x${size}.png`)
    await sharp(src)
      .resize(size, size, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 1 } })
      .png()
      .toFile(out)
    console.log(`Created ${out}`)
  }
  console.log('Done!')
}

run().catch(err => { console.error(err); process.exit(1) })
