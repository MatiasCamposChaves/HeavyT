# frozen_string_literal: true

require "json"
require "net/http"

class BrevoDelivery
  class DeliveryError < StandardError; end

  ENDPOINT = URI("https://api.brevo.com/v3/smtp/email").freeze

  def initialize(settings = {})
    @settings = settings
    @http_client = settings.fetch(:http_client, Net::HTTP)
  end

  def deliver!(mail)
    api_key = @settings[:api_key] || ENV.fetch("BREVO_API_KEY")
    payload = {
      sender: { email: mail.from.first, name: "HeavyT" },
      to: Array(mail.to).map { |email| { email: email } },
      subject: mail.subject
    }
    if mail.html_part
      payload[:htmlContent] = mail.html_part.decoded
    elsif mail.text_part
      payload[:textContent] = mail.text_part.decoded
    elsif mail.mime_type == "text/html"
      payload[:htmlContent] = mail.body.decoded
    else
      payload[:textContent] = mail.body.decoded
    end

    request = Net::HTTP::Post.new(ENDPOINT)
    request["api-key"] = api_key
    request["Content-Type"] = "application/json"
    request["Accept"] = "application/json"
    request.body = JSON.generate(payload)
    response = @http_client.start(ENDPOINT.host, ENDPOINT.port, use_ssl: true, open_timeout: 5, read_timeout: 10, write_timeout: 10, max_retries: 0) do |http|
      http.request(request)
    end
    raise DeliveryError, "Brevo rechazó el envío (HTTP #{response.code})." unless response.is_a?(Net::HTTPSuccess)

    response
  end
end
