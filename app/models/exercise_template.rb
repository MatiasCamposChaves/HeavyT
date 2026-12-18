# frozen_string_literal: true

class ExerciseTemplate < ApplicationRecord
  MUSCLE_GROUPS = [
    "Pecho",
    "Espalda",
    "Hombros",
    "Bíceps",
    "Tríceps",
    "Antebrazos",
    "Abdomen / core",
    "Glúteos",
    "Cuádriceps",
    "Isquiotibiales",
    "Pantorrillas",
    "Cadera",
    "Piernas",
    "Cuerpo completo"
  ].freeze

  belongs_to :trainer_profile, optional: true

  scope :available_to, ->(profile) { where(trainer_profile_id: profile.id).or(where(trainer_profile_id: nil)) }

  before_update :protect_catalog
  before_destroy :protect_catalog

  validates :name, presence: true, length: { maximum: 120 }
  validates :muscle_group, presence: true, length: { maximum: 80 }
  validates :muscle_group, inclusion: { in: MUSCLE_GROUPS }
  validates :equipment, length: { maximum: 80 }
  validates :notes, length: { maximum: 500 }
  validates :trainer_profile, presence: true, unless: :permanent?
  validates :image_path, presence: true, if: :permanent?

  def permanent?
    catalog_key.present?
  end

  def library_json
    as_json(only: [ :id, :name, :muscle_group, :equipment, :notes ]).merge(
      image_url: image_path,
      permanent: permanent?,
    )
  end

  private

  def protect_catalog
    return unless attribute_in_database("catalog_key").present?

    errors.add(:base, "Los ejercicios del catálogo permanente no se pueden modificar ni eliminar.")
    throw :abort
  end
end
