<div align="center">

# 🏎️ F1 Apex Gear

**The pit lane for Formula 1 fans: team gear from every paddock, in one fast storefront.**

![Node.js](https://img.shields.io/badge/Node.js-339933?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express_5-000000?logo=express&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white)
![EJS](https://img.shields.io/badge/EJS-B4CA65?logo=ejs&logoColor=black)
![Sass](https://img.shields.io/badge/Sass-CC6699?logo=sass&logoColor=white)
![Bootstrap](https://img.shields.io/badge/Bootstrap_5-7952B3?logo=bootstrap&logoColor=white)

<img src="docs/screenshots/catalog-dark.png" alt="F1 Apex Gear catalog in dark mode" width="100%">

</div>

## 📸 A look around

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

---

## 💡 The idea

F1 merchandise is scattered across a separate official store for every team. Fans who follow the whole grid, not just one team, have to jump between sites to compare a Ferrari polo with a McLaren cap.

**F1 Apex Gear** puts Red Bull, Ferrari, Mercedes, McLaren and Aston Martin gear in one catalog. You can filter it the way a fan thinks: by team, category, colour, price, weight and new arrivals.

## ✨ Highlights

| | |
|---|---|
| 🔎 **Smart filtering** | Search by name and description with diacritics ignored (`sapca` finds `Șapcă`). Filter by team, category, colours, price range, weight and "new" only. Everything runs instantly in the browser. |
| ↕️ **Sorting and live totals** | Sort ascending or descending, and sum the prices of the products currently shown with one click. |
| 📄 **Pagination** | Results are paginated on the client and update when filters change. |
| 🧩 **Similar products** | Every product page suggests related items from the same category. |
| 🔐 **Accounts** | Register, log in and log out with session cookies. Passwords are hashed with **bcrypt**. If PostgreSQL is unavailable, accounts fall back to local JSON storage. |
| 🌗 **Dark mode** | A theme switch that is remembered between visits. |
| 🖼️ **Seasonal gallery** | The gallery shows a different set of images depending on the current month. |
| 🎬 **Accessible media** | Presentation video with Romanian and English subtitles (WebVTT). |
| 🛠️ **Self-maintaining server** | SCSS is compiled live while you edit it, the previous CSS is backed up automatically, and old backups are cleaned up. The error configuration is validated at startup, and every error code has its own page. |

## 🧱 Tech stack

- **Backend:** Node.js, Express 5, express-session, bcryptjs
- **Database:** PostgreSQL (`pg`), with ENUM types for teams and categories and array columns for sizes and colours
- **Frontend:** EJS templates, Bootstrap 5, Sass/SCSS, vanilla JavaScript
- **Media:** HTML5 video with WebVTT subtitle tracks

## 🚀 Run it locally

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

> These are the default credentials in `index.js`. To use different ones, change the `Client` config at the top of that file.

**3. Load the product catalog**

```bash
psql -U admin_f1 -h localhost -d f1_apex_gear -f echipamente.sql
```

> ⚠️ This script drops and recreates the `echipamente` table. The `utilizatori` (users) table is created automatically on first start.

**4. Start**

```bash
npm start
```

Open **http://localhost:8080** 🏁

<details>
<summary><b>Troubleshooting</b></summary>

- **`password authentication failed`**: the user or password doesn't match step 2. Check the config in `index.js`.
- **Product pages show an error**: PostgreSQL isn't running, or `echipamente.sql` wasn't loaded. Login and registration still work through the local JSON fallback.
- **Port 8080 is busy**: change `const port` in `index.js`.

</details>

## 🗺️ Pages

| Route | What you'll find |
|---|---|
| `/` | Landing page |
| `/echipamente` | Full catalog with filters, sorting and pagination (`?categorie=Sepci` and similar) |
| `/echipament/:id` | Product details and similar products |
| `/despre` | About page, seasonal gallery and subtitled video |
| `/inregistrare`, `/login`, `/cont` | Register, log in, account page |

## 📁 Project structure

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

