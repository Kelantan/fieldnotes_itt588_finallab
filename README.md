# fieldnotes_itt588_finallab

Fieldnotes is a Ruby on Rails web information retrieval app for searching a small document collection. It accepts pages through the form and ranks searches in the browser using TF-IDF term weights and cosine similarity. The app stores the title, URL, and supplied text; it does not crawl external pages.

## Run in Docker Desktop with WSL Ubuntu

1. Start Docker Desktop and make sure Docker Compose is available from your WSL Ubuntu terminal.
2. From this project directory, run:

   ```sh
   docker compose up --build
   ```

3. Open [http://localhost:3000](http://localhost:3000).

The first startup builds the Rails image, prepares SQLite, and loads the sample index. Added pages persist in the `fieldnotes_data` Docker volume across restarts. Stop the app with `Ctrl+C`; run `docker compose down` to remove its container while keeping indexed data.

## Local development

Requires Ruby 3.4.11 and SQLite:

```sh
bundle install
bin/rails db:prepare
bin/rails db:seed
bin/rails server
```

## Tests

```sh
bin/rails test
```
