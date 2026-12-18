# frozen_string_literal: true

class AddSharedExerciseCatalog < ActiveRecord::Migration[8.1]
  def change
    change_column_null :exercise_templates, :trainer_profile_id, true
    add_column :exercise_templates, :catalog_key, :string
    add_column :exercise_templates, :image_path, :string
    add_index :exercise_templates, :catalog_key, unique: true
    add_check_constraint :exercise_templates,
      "(trainer_profile_id IS NULL AND catalog_key IS NOT NULL AND image_path IS NOT NULL) OR (trainer_profile_id IS NOT NULL AND catalog_key IS NULL AND image_path IS NULL)",
      name: "exercise_template_ownership"

    add_reference :exercises, :exercise_template, foreign_key: { on_delete: :nullify }
    add_reference :exercises, :paired_exercise_template, foreign_key: { to_table: :exercise_templates, on_delete: :nullify }
  end
end
