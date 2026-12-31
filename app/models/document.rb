class Document < ApplicationRecord
  validates :title, :url, :content, presence: true
  validate :url_must_be_http

  private

  def url_must_be_http
    return if url.blank?

    parsed_url = URI.parse(url)
    return if parsed_url.is_a?(URI::HTTP) && parsed_url.host.present?

    errors.add(:url, :invalid)
  rescue URI::InvalidURIError
    errors.add(:url, :invalid)
  end
end
