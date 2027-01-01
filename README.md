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

Requires Ruby 3.4.13 and SQLite:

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

## Host the frontend on GitHub Pages

GitHub Pages hosts the static frontend; Rails remains the API and must run on a separate HTTPS host. The included [Render Blueprint](./render.yaml) defines a Docker web service and a persistent SQLite disk.

1. In Render, create a Blueprint from this repository and provide `RAILS_MASTER_KEY` using the value in your local `config/master.key`. Keep the key private. Render creates the `fieldnotes-api` service and gives it an HTTPS URL.
2. In GitHub, open **Settings → Secrets and variables → Actions → Variables**, add `RAILS_API_URL`, and set it to the Render service base URL (for example, `https://fieldnotes-api.onrender.com`, without a trailing slash).
3. Open **Settings → Pages** and choose **GitHub Actions** as the build and deployment source.
4. Push to `main` or manually run the **Deploy GitHub Pages** workflow. Once it succeeds, Pages publishes the frontend at `https://kelantan.github.io/fieldnotes_itt588_finallab/`.

The Render service allows browser API requests from `https://kelantan.github.io`, loads the sample index on startup, and saves the document, cache, and queue SQLite databases on its persistent disk. That disk requires a paid Render web-service plan; do not remove it unless the data has been backed up. The Pages deploy job is skipped until the `RAILS_API_URL` variable is configured.

**The add-page API is public and does not require sign-in.** Anyone can submit a page when the site is public. Add authentication or another abuse-prevention measure before sharing it broadly.
