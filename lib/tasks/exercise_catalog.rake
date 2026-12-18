namespace :exercise_catalog do
  desc "Instala los ejercicios permanentes y sus imagenes sin duplicarlos"
  task install: :environment do
    ExerciseCatalog.install!
    puts "Catalogo instalado: #{ExerciseTemplate.where.not(catalog_key: nil).count} ejercicios."
  end
end
