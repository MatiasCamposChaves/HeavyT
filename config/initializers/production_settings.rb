if Rails.env.production? && ENV["SECRET_KEY_BASE_DUMMY"].blank?
  %w[DATABASE_URL SECRET_KEY_BASE APP_HOST MAIL_FROM BREVO_API_KEY].each do |name|
    raise "Falta configurar #{name} en producción." if ENV[name].blank?
  end
  raise "APP_HOST debe contener solo el dominio, sin protocolo ni ruta." unless ENV.fetch("APP_HOST").match?(/\A[a-zA-Z0-9][a-zA-Z0-9.-]*\z/)
  raise "MAIL_FROM debe ser el correo del remitente verificado en Brevo." unless URI::MailTo::EMAIL_REGEXP.match?(ENV.fetch("MAIL_FROM"))
end
