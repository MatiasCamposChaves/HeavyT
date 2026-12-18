# frozen_string_literal: true

class ExerciseCatalog
  def self.install!
    entries = JSON.parse(Rails.root.join("db/exercise_catalog.json").read)
    ExerciseTemplate.transaction do
      entries.each do |attributes|
        template = ExerciseTemplate.find_or_initialize_by(catalog_key: attributes.fetch("catalog_key"))
        next if template.persisted?

        template.assign_attributes(attributes)
        template.save!
      end
    end
  end
end
