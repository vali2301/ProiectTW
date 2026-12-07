<div align="center">

<h1>F 1 &nbsp; A P E X &nbsp; G E A R</h1>

<p><i>Team gear from every paddock, in one storefront.</i></p>

<p>
<img src="https://img.shields.io/badge/Node.js-0D0D0D?style=flat-square&logo=nodedotjs&logoColor=white" alt="Node.js">
<img src="https://img.shields.io/badge/Express_5-0D0D0D?style=flat-square&logo=express&logoColor=white" alt="Express">
<img src="https://img.shields.io/badge/PostgreSQL-0D0D0D?style=flat-square&logo=postgresql&logoColor=white" alt="PostgreSQL">
<img src="https://img.shields.io/badge/EJS-0D0D0D?style=flat-square&logo=ejs&logoColor=white" alt="EJS">
<img src="https://img.shields.io/badge/Sass-0D0D0D?style=flat-square&logo=sass&logoColor=white" alt="Sass">
<img src="https://img.shields.io/badge/Bootstrap_5-0D0D0D?style=flat-square&logo=bootstrap&logoColor=white" alt="Bootstrap">
</p>

<p>
<a href="#01--overview">Overview</a> &nbsp;·&nbsp;
<a href="#02--gallery">Gallery</a> &nbsp;·&nbsp;
<a href="#03--features">Features</a> &nbsp;·&nbsp;
<a href="#04--run-it-locally">Run it locally</a> &nbsp;·&nbsp;
<a href="#05--pages">Pages</a>
</p>

<br>

<img src="docs/screenshots/catalog-dark.png" alt="F1 Apex Gear catalog in dark mode" width="100%">

</div>

## 01 — Overview

F1 merchandise is scattered across a separate official store for every team. Fans who follow the whole grid, not just one team, have to jump between sites to compare a Ferrari polo with a McLaren cap.

**F1 Apex Gear** puts Red Bull, Ferrari, Mercedes, McLaren and Aston Martin gear in one catalog. You can filter it the way a fan thinks: by team, category, colour, price, weight and new arrivals.

## 02 — Gallery

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/filter.png" alt="Searching 'sapca' without diacritics finds every Șapcă"></td>
    <td width="50%"><img src="docs/screenshots/product.png" alt="Product page"></td>
  </tr>
  <tr>
    <td align="center"><b>Smart search:</b> typing <code>sapca</code> finds every <i>Șapcă</i></td>
    <td align="center"><b>Product page</b> with similar items below</td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/catalog.png" alt="Catalog in light mode"></td>
    <td width="50%"><img src="docs/screenshots/home.png" alt="Home page"></td>
  </tr>
  <tr>
    <td align="center"><b>Light mode</b>: one switch, remembered between visits</td>
    <td align="center"><b>Home page</b></td>
  </tr>
</table>

## 03 — Features

| Feature | Details |
|:--|:--|
| **Smart filtering** | Search by name and description with diacritics ignored (`sapca` finds `Șapcă`). Filter by team, category, colours, price range, weight and "new" only. Everything runs instantly in the browser. |
| **Sorting and live totals** | Sort ascending or descending, and sum the prices of the products currently shown with one click. |
| **Pagination** | Results are paginated on the client and update when filters change. |
| **Similar products** | Every product page suggests related items from the same category. |
| **Accounts** | Register, log in and log out with session cookies. Passwords are hashed with **bcrypt**. If PostgreSQL is unavailable, accounts fall back to local JSON storage. |
| **Dark mode** | A theme switch that is remembered between visits. |
| **Seasonal gallery** | The gallery shows a different set of images depending on the current month. |
| **Accessible media** | Presentation video with Romanian and English subtitles (WebVTT). |
| **Self-maintaining server** | SCSS is compiled live while you edit it, the previous CSS is backed up automatically, and old backups are cleaned up. The error configuration is validated at startup, and every error code has its own page. |

### Tech stack

- **Backend:** Node.js, Express 5, express-session, bcryptjs
- **Database:** PostgreSQL (`pg`), with ENUM types for teams and categories and array columns for sizes and colours
- **Frontend:** EJS templates, Bootstrap 5, Sass/SCSS, vanilla JavaScript
- **Media:** HTML5 video with WebVTT subtitle tracks

## 04 — Run it locally

**You need:** [Node.js](https://nodejs.org/) 18+ and [PostgreSQL](https://www.postgresql.org/download/) 14+.

**1. Clone and install**

```bash
git clone https://github.com/vali2301/ProiectTW.git
cd ProiectTW
npm install
```

**2. Create the database and its user** (run in `psql` as the `postgres` superuser)

```sql
CREATE USER admin_f1 WITH PASSWORD 'admin';
CREATE DATABASE f1_apex_gear OWNER admin_f1;
```

> [!NOTE]
> These are the default credentials in `index.js`. To use different ones, change the `Client` config at the top of that file.

**3. Load the product catalog**

```bash
psql -U admin_f1 -h localhost -d f1_apex_gear -f echipamente.sql
```

> [!WARNING]
> This script drops and recreates the `echipamente` table. The `utilizatori` (users) table is created automatically on first start.

**4. Start**

```bash
npm start
```

Open **http://localhost:8080**.

<details>
<summary><b>Troubleshooting</b></summary>

- **`password authentication failed`**: the user or password doesn't match step 2. Check the config in `index.js`.
- **Product pages show an error**: PostgreSQL isn't running, or `echipamente.sql` wasn't loaded. Login and registration still work through the local JSON fallback.
- **Port 8080 is busy**: change `const port` in `index.js`.

</details>

## 05 — Pages

| Route | What you'll find |
|---|---|
| `/` | Landing page |
| `/echipamente` | Full catalog with filters, sorting and pagination (`?categorie=Sepci` and similar) |
| `/echipament/:id` | Product details and similar products |
| `/despre` | About page, seasonal gallery and subtitled video |
| `/inregistrare`, `/login`, `/cont` | Register, log in, account page |

### Project structure

```
├── index.js              # Express server: routes, auth, DB, SCSS watcher, backups
├── module_proprii/       # Domain model (Produs class)
├── views/
│   ├── pagini/           # Page templates (EJS)
│   └── fragmente/        # Header, footer, head, gallery partials
├── resurse/              # Static assets: css, scss, js, images, video, subtitles
├── echipamente.sql       # Schema and seed data for the catalog
├── erori.json            # Error page configuration (validated at startup)
└── galerie.json          # Gallery images and the months they appear in
```

