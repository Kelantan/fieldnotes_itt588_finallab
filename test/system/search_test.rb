require "application_system_test_case"

class SearchTest < ApplicationSystemTestCase
  test "ranks matching pages as the query changes" do
    Document.create!(
      title: "A note on community gardens",
      url: "https://example.test/community-gardens",
      content: "Community gardens help neighbors grow food and share green space."
    )

    visit root_path
    fill_in "Search indexed pages", with: "community gardens"

    assert_text "Results for “community gardens”"
    assert_selector ".result-card", count: 1
    assert_link "A note on community gardens", href: "https://example.test/community-gardens"
  end
end
