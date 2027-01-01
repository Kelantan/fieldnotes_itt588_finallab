Rails.application.config.middleware.insert_before 0, Rack::Cors do
  allow do
    origins ENV.fetch("FRONTEND_ORIGIN", "https://kelantan.github.io")
    resource "/api/*",
      headers: %w[Accept Content-Type],
      methods: %i[get post options],
      max_age: 600
  end
end
