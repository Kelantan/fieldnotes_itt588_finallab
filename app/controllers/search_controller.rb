class SearchController < ApplicationController
  def index
    @document = Document.new
  end
end
