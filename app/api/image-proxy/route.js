import fs from "fs"
import path from "path"

export const runtime = "nodejs"

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url)
    const url = searchParams.get("url")
    if (!url) {
      return new Response("No URL provided", { status: 400 })
    }

    const idx = url.indexOf("/static/")
    if (idx === -1) {
      return new Response("Invalid URL (no /static/)", { status: 400 })
    }

    // 📝 путь внутри public
    const relativePath = url.slice(idx) // например: /static/panorama/images/...
    const filePath = path.join(process.cwd(), "public", relativePath)

    console.log("➡️ Serving file:", filePath)

    if (!fs.existsSync(filePath)) {
      return new Response("File not found", { status: 404 })
    }

    // читаем картинку
    const buffer = fs.readFileSync(filePath)

    // определяем content-type по расширению
    const ext = path.extname(filePath).toLowerCase()
    let contentType = "application/octet-stream"
    if (ext === ".webp") contentType = "image/png"
    if (ext === ".jpg" || ext === ".jpeg") contentType = "image/jpeg"
    if (ext === ".webp") contentType = "image/webp"
    if (ext === ".avif") contentType = "image/avif"
    if (ext === ".svg") contentType = "image/svg+xml"

    return new Response(buffer, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=31536000, immutable", // кэшируем на 1 год
      },
    })
  } catch (err) {
    console.error("❌ proxy error:", err)
    return new Response("Internal Server Error", { status: 500 })
  }
}
