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

  test "allows the GitHub Pages origin to read the API index" do
    get api_documents_url, headers: { "Origin" => "https://kelantan.github.io" }

    assert_response :success
    assert_equal "https://kelantan.github.io", response.headers["Access-Control-Allow-Origin"]
  end

  test "does not allow unrelated origins to read the API" do
    get api_documents_url, headers: { "Origin" => "https://unrelated.example" }

    assert_response :success
    assert_nil response.headers["Access-Control-Allow-Origin"]
  end

  test "allows the Pages origin to preflight JSON API writes" do
    process :options, api_documents_url, headers: {
      "Origin" => "https://kelantan.github.io",
      "Access-Control-Request-Method" => "POST",
      "Access-Control-Request-Headers" => "content-type"
    }

    assert_response :ok
    assert_equal "https://kelantan.github.io", response.headers["Access-Control-Allow-Origin"]
    assert_includes response.headers["Access-Control-Allow-Methods"], "POST"
  end

  test "creates documents through the JSON API" do
    assert_difference("Document.count", 1) do
      post api_documents_url, params: {
        document: {
          title: "An API page",
          url: "https://example.test/api-page",
          content: "Searchable API content."
        }
      }, as: :json
    end

    assert_response :created
    assert_equal "An API page", response.parsed_body["title"]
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
