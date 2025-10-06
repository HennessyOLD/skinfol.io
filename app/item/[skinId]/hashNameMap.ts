// utils/hashNameMap.ts
import fs from "fs"
import path from "path"

// читаем словарь из public
const filePath = path.join(process.cwd(), "public/search_item/hash_name.json")
const raw = fs.readFileSync(filePath, "utf-8")
const data = JSON.parse(raw)

// строим мап: slug → hash_name
function slugify(str: string) {
  return str
    .toLowerCase()
    .replace(/[|()★™®]/g, "")
    .replace(/[^a-z0-9а-яё\s-]/gi, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "")
}

export const slugToHash: Record<string, string> = {}
for (const hashName of data.hash_name || []) {
  slugToHash[slugify(hashName)] = hashName
}
