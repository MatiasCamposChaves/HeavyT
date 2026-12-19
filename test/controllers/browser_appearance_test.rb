require "test_helper"

class BrowserAppearanceTest < ActionDispatch::IntegrationTest
  test "public pages declare the dark browser theme" do
    [ login_path, register_path, new_password_reset_path ].each do |path|
      get path

      assert_response :success
      assert_dark_browser_theme
    end
  end

  test "every role dashboard declares the dark browser theme" do
    %w[admin trainer client].each do |role|
      user = User.create!(
        full_name: "Theme #{role}",
        email: "theme-#{role}@example.com",
        phone: "+506 5555 5555",
        password: "password123",
        role: role,
      )
      path = public_send("#{role}_dashboard_path")

      post login_path, params: { session: { email: user.email, password: "password123" } }
      assert_redirected_to path
      get path

      assert_response :success
      assert_dark_browser_theme

      delete logout_path
      assert_redirected_to login_path
    end
  end

  private

  def assert_dark_browser_theme
    assert_select "meta[name='color-scheme'][content='dark']", count: 1
    assert_select "meta[name='theme-color'][content='#171a20']", count: 1
    assert_select "meta[name='apple-mobile-web-app-status-bar-style'][content='black']", count: 1
  end
end
