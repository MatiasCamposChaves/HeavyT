const fs = require("node:fs/promises")
const path = require("node:path")
const sharp = require(process.env.SHARP_MODULE || "sharp")

const groups = {
  Pecho: "Pecho", Espalda: "Espalda", Hombro: "Hombros", "Bíceps": "Bíceps",
  "Tríceps": "Tríceps", "Cuádriceps": "Cuádriceps", "Glúteos": "Glúteos",
  Isquiosurales: "Isquiotibiales", Pantorrilla: "Pantorrillas", Core: "Abdomen / core",
}
const slug = (text) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")

async function main() {
  const source = process.argv[2]
  if (!source) throw new Error("Indica la carpeta que contiene los grupos musculares.")
  const root = path.resolve(__dirname, "..")
  const destination = path.join(root, "public", "exercise-catalog")
  await fs.mkdir(destination, { recursive: true })
  const entries = []
  for (const [folder, muscleGroup] of Object.entries(groups)) {
    const files = (await fs.readdir(path.join(source, folder))).filter((file) => file.endsWith(".png")).sort()
    for (const file of files) {
      const name = file.replace(/^\d+ - /, "").replace(/\.png$/, "")
      const key = `${slug(folder)}-${slug(name)}`
      await sharp(path.join(source, folder, file)).resize({ width: 1400, withoutEnlargement: true }).webp({ quality: 85 }).toFile(path.join(destination, `${key}.webp`))
      entries.push({ catalog_key: key, name, muscle_group: muscleGroup, image_path: `/exercise-catalog/${key}.webp` })
    }
  }
  await fs.writeFile(path.join(root, "db", "exercise_catalog.json"), JSON.stringify(entries, null, 2) + "\n")
  console.log(`${entries.length} ejercicios importados con sus imagenes.`)
}

main().catch((error) => { console.error(error); process.exitCode = 1 })
