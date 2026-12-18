require "test_helper"

class ExerciseCatalogTest < ActiveSupport::TestCase
  test "installs all 90 exercises with existing images and does not duplicate records" do
    ExerciseCatalog.install!
    catalog = ExerciseTemplate.where.not(catalog_key: nil)
    assert_equal 90, catalog.count
    assert_equal 10, catalog.distinct.count(:muscle_group)
    catalog.each do |exercise|
      assert_nil exercise.trainer_profile_id
      assert File.file?(Rails.root.join("public", exercise.image_path.delete_prefix("/"))), exercise.name
    end
    assert_no_difference("ExerciseTemplate.count") { ExerciseCatalog.install! }
    assert_equal 2, catalog.where("name LIKE 'Prensa%'").count
  end

  test "catalog entries cannot be changed or deleted" do
    ExerciseCatalog.install!
    exercise = ExerciseTemplate.find_by!(name: "Press banca con barra", trainer_profile_id: nil)
    assert_not exercise.update(name: "Cambio")
    assert_equal "Press banca con barra", exercise.reload.name
    assert_not exercise.destroy
    assert ExerciseTemplate.exists?(exercise.id)
  end
end
