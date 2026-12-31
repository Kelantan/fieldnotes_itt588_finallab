class DocumentsController < ApplicationController
  def index
    render json: Document.order(:title).as_json(only: %i[id title url content])
  end

  def create
    @document = Document.new(document_params)
    if @document.save
      redirect_to root_path, notice: "Page added to the index."
    else
      render "search/index", status: :unprocessable_entity
    end
  end

  private

  def document_params
    params.require(:document).permit(:title, :url, :content)
  end
end
