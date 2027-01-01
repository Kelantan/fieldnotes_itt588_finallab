module Api
  class DocumentsController < ActionController::API
    def index
      render json: Document.order(:title).as_json(only: %i[id title url content])
    end

    def create
      document = Document.new(document_params)
      if document.save
        render json: document.as_json(only: %i[id title url content]), status: :created
      else
        render json: { errors: document.errors.full_messages }, status: :unprocessable_entity
      end
    end

    private

    def document_params
      params.require(:document).permit(:title, :url, :content)
    end
  end
end
