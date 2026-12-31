require "test_helper"

class SearchControllerTest < ActionDispatch::IntegrationTest
  test "renders the search page" do
    get root_url

    assert_response :success
    assert_select "h1", /Find the signal/
    assert_select "[data-controller='search']"
  end

  test "returns indexed documents as JSON" do
    document = Document.create!(
      title: "Search basics",
      url: "https://example.test/search-basics",
      content: "An introduction to ranked document retrieval."
    )

    get documents_url(format: :json)

    assert_response :success
    result = response.parsed_body.find { |item| item["id"] == document.id }
    assert_equal document.title, result["title"]
    assert_equal document.url, result["url"]
    assert_equal document.content, result["content"]
  end

  test "adds a valid page to the index" do
    assert_difference("Document.count", 1) do
      post documents_url, params: {
        document: {
          title: "A page",
          url: "https://example.test/page",
          content: "Useful searchable page content."
        }
      }
    end

    assert_redirected_to root_url
  end
end
