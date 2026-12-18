# This file should ensure the existence of records required to run the application in every environment (production,
# development, test). The code here should be idempotent so that it can be executed at any point in every environment.
# The data can then be loaded with the bin/rails db:seed command (or created alongside the database with db:setup).
#
ExerciseCatalog.install!

admin = User.find_or_initialize_by(email: ENV.fetch("HEAVYT_ADMIN_EMAIL", "matiascampos974@gmail.com"))
admin.full_name = ENV.fetch("HEAVYT_ADMIN_NAME", admin.full_name.presence || "Matias Campos Chaves")
admin.phone = ENV.fetch("HEAVYT_ADMIN_PHONE", admin.phone.presence || "Pendiente")
admin.role = "admin"
admin.blocked_at = nil
admin_password = ENV["HEAVYT_ADMIN_PASSWORD"]
raise "Configura HEAVYT_ADMIN_PASSWORD para crear el administrador inicial." if admin.new_record? && admin_password.blank?

admin.password = admin_password if admin_password.present?
admin.save!
