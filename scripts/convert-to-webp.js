// scripts/convert-to-webp.js
import sharp from "sharp"
import fs from "fs"
import path from "path"

const inputDir = "./public"

function walk(dir) {
  return fs.readdirSync(dir).flatMap(file => {
    const filepath = path.join(dir, file)
    return fs.statSync(filepath).isDirectory() ? walk(filepath) : [filepath]
  })
}

const files = walk(inputDir).filter(f => f.toLowerCase().endsWith(".webp"))

files.forEach(file => {
  const out = file.replace(/\.webp$/i, ".webp")

  sharp(file)
    .webp({ quality: 80 }) // 👈 регулируй качество (70–80 норм для веба)
    .toFile(out)
    .then(() => {
      fs.unlinkSync(file) // удаляем старый PNG
      console.log(`✅ Converted & replaced: ${file}`)
    })
    .catch(err => console.error(`❌ Error ${file}:`, err))
})
