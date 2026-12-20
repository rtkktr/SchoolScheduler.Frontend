# Ecme - The Ultimate React, Vite & TypeScript Web Template

Ecme  is a modern and responsive admin dashboard template built with React and TypeScript. Designed to provide a highly customizable and easy-to-use platform for building admin interfaces, it includes a variety of reusable components, pre-designed pages, and dynamic features. 

This template is perfect for developing dashboards, web applications, CRM systems, e-commerce backends, and more. Whether you're building a small-scale admin panel or a large-scale enterprise application, Ecme is designed to be flexible and scalable.

Key Features:
- **Responsive Layout**: Optimized for all screen sizes and devices.
- **Dark/Light Mode**: Easily switch between light and dark themes.
- **Configurable Themes**: Personalize colors, layouts, and more to fit your needs.
- **Built with React + TypeScript**: Ensures robust type-checking and fast development.
- **Multi-Locale Support**: Easily add and manage multiple languages.
- **RTL Support**: Full Right-to-Left support for languages like Arabic or Hebrew.
- **Tailwind Component-Based Architecture**: Reusable components to streamline your development process.
- **API Ready**: Simple integration with any RESTful API.

---
### Demo
Check out the [Live Demo](https://ecme-react.themenate.net/) to explore the template in action.


### Guide
Please visit our [Online documentation](https://ecme-react.themenate.net/guide/documentation/introduction) for detailed guides, setup instructions, and customization options.


## SchoolScheduler sign-in

Use Node.js 22.18 or later for local development. Run `npm ci --legacy-peer-deps`
and `npm run dev`. Set `VITE_API_BASE_URL` in the frontend `.env` to the backend
origin without `/api`. The default is `http://localhost:5226`. Use HTTPS for a
remote backend. Never put secrets in Vite environment variables.

Vite and Nginx proxy `/api` on the same origin. The .NET API sets and rotates
the `school_refresh` session cookie. It is HttpOnly, Secure, SameSite=Strict and
scoped to `/api/Account`. Use localhost for HTTP development and HTTPS elsewhere.
The browser automatically sends the cookie on refresh and logout. React reads
the access token from `data.accessToken` and keeps it in memory.

Admins land on `/admin`. School managers land on `/manager`. The API enforces
access rights. Run `npm run test:auth` for the frontend tests.

To check the full cookie flow on a local test stack, set `AUTH_TEST_USERNAME`
and `AUTH_TEST_PASSWORD` in your shell for a dedicated test account. Run
`node --test tests/account.integration.test.mjs`. Set `AUTH_TEST_ORIGIN` to
override the default `http://localhost:4173`.

### Run the frontend with Docker Compose

Start the updated backend Compose project first. Use Docker Engine 28+ and
[Docker Compose 2.33.1+](https://github.com/docker/compose/releases/tag/v2.33.1)
for gateway selection. Run these commands from the frontend folder.

```sh
docker compose up -d --build --remove-orphans --wait
docker compose ps
```

Open [http://localhost:4173](http://localhost:4173). The first command removes
the old account container when upgrading. Node runs only during the image build.
The single Nginx service serves React and proxies API requests to
`http://schoolscheduler.app:8080`. It uses Docker DNS and excludes `.env` from
the image. No persistent volume is needed.

Compose creates a separate frontend bridge for published traffic. It uses
[the existing backend network](https://docs.docker.com/compose/how-tos/networking/)
to reach the API. To override the defaults, set these in the frontend `.env`.

```dotenv
FRONTEND_PORT=4173
BACKEND_NETWORK=schoolscheduler_schoolscheduler-network
```

Run `docker compose down` here before stopping the backend project.

### Hosting a production build

Only the loopback web port is published. Terminate HTTPS at the public proxy.
Preserve the original Host (including any port), Origin and X-School-Request
headers, and pass Cookie and Set-Cookie on account requests. For hosting
outside Docker, run `npm run build` and serve `build/` with the SPA fallback
and API routes shown in `nginx.conf`.
