require "test_helper"

class DocumentTest < ActiveSupport::TestCase
  test "requires an HTTP or HTTPS URL with a host" do
    document = Document.new(
      title: "A page",
      content: "Some content",
      url: "javascript:alert(1)"
    )

    assert_not document.valid?
    assert_includes document.errors[:url], "is invalid"
  end
end
