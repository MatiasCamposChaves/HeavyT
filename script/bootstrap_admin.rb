# frozen_string_literal: true

email = ENV.fetch("HEAVYT_ADMIN_EMAIL", "matiascampos974@gmail.com").strip.downcase
existing = User.find_by(email: email)
if existing
  raise "El correo del administrador pertenece a una cuenta con otro rol." unless existing.admin?
  puts "El administrador ya existe; se conserva su contraseña y estado."
else
  password = ENV.fetch("HEAVYT_ADMIN_PASSWORD")
  User.create!(
    full_name: ENV.fetch("HEAVYT_ADMIN_NAME", "Matias Campos Chaves"),
    phone: ENV.fetch("HEAVYT_ADMIN_PHONE", "Pendiente"),
    email: email, role: "admin", password: password, password_confirmation: password,
  )
  puts "Administrador inicial creado."
end
