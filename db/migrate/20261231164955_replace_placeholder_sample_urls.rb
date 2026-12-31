class ReplacePlaceholderSampleUrls < ActiveRecord::Migration[8.1]
  URLS = {
    "https://fieldnotes.example/climate-adaptation" => "https://www.epa.gov/green-infrastructure",
    "https://fieldnotes.example/urban-gardens" => "https://en.wikipedia.org/wiki/Community_gardening",
    "https://fieldnotes.example/design-systems" => "https://design-system.service.gov.uk/",
    "https://fieldnotes.example/open-source-care" => "https://opensource.guide/",
    "https://fieldnotes.example/walkable-neighborhoods" => "https://www.epa.gov/smartgrowth",
    "https://fieldnotes.example/search-relevance" => "https://www.elastic.co/docs/reference/elasticsearch/index-settings/similarity",
    "https://fieldnotes.example/repair-cafes" => "https://www.repaircafe.org/en/",
    "https://fieldnotes.example/calm-web" => "https://www.nngroup.com/articles/ten-usability-heuristics/"
  }.freeze

  def up
    URLS.each { |old_url, new_url| replace_url(old_url, new_url) }
  end

  def down
    URLS.each { |old_url, new_url| replace_url(new_url, old_url) }
  end

  private

  def replace_url(from, to)
    execute <<~SQL.squish
      UPDATE documents
      SET url = #{connection.quote(to)}
      WHERE url = #{connection.quote(from)}
    SQL
  end
end
