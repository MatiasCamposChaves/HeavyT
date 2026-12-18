require "test_helper"

class BrevoDeliveryTest < ActiveSupport::TestCase
  Transport = Struct.new(:response, :request_received, :host, :port, :options) do
    def start(host, port, **options)
      self.host = host
      self.port = port
      self.options = options
      yield self
    end

    def request(value)
      self.request_received = value
      response
    end
  end

  test "sends a password reset over HTTPS with one body type" do
    mail = Mail.new do
      from "sender@example.com"
      to "client@example.com"
      subject "Recuperacion HeavyT"
      text_part { body "Restablece tu clave" }
      html_part { content_type "text/html; charset=UTF-8"; body "<p>Restablece tu clave</p>" }
    end
    response = Net::HTTPCreated.new("1.1", "201", "Created")
    http = Transport.new(response)
    assert_equal response, BrevoDelivery.new(api_key: "test-key", http_client: http).deliver!(mail)
    request = http.request_received
    assert_equal "/v3/smtp/email", request.path
    assert_equal "test-key", request["api-key"]
    payload = JSON.parse(request.body)
    assert_equal({ "email" => "sender@example.com", "name" => "HeavyT" }, payload.fetch("sender"))
    assert_equal [ { "email" => "client@example.com" } ], payload.fetch("to")
    assert_equal "<p>Restablece tu clave</p>", payload.fetch("htmlContent")
    assert_not payload.key?("textContent")
    assert_equal "api.brevo.com", http.host
    assert_equal 443, http.port
    assert http.options.fetch(:use_ssl)
    assert_equal 0, http.options.fetch(:max_retries)
  end

  test "rejects provider errors without exposing credentials or email content" do
    mail = Mail.new(from: "sender@example.com", to: "client@example.com", subject: "Reset", body: "secret reset token")
    http = Transport.new(Net::HTTPTooManyRequests.new("1.1", "429", "Too Many Requests"))
    error = assert_raises(BrevoDelivery::DeliveryError) { BrevoDelivery.new(api_key: "secret-key", http_client: http).deliver!(mail) }
    assert_includes error.message, "429"
    assert_not_includes error.message, "secret"
  end
end
