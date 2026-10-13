# F1 Apex Gear

F1 Apex Gear is a Formula 1 merchandise web application where fans can browse team-inspired clothing and accessories. The project combines a server-rendered storefront with a PostgreSQL product catalog and account registration and login.

## Features

- Browse products and filter them by category
- View product details and similar items
- Register, log in, and access a personal account page
- Store passwords as bcrypt hashes
- Render pages with EJS templates and compile SCSS stylesheets

## Built with

- Node.js and Express
- EJS
- PostgreSQL
- Sass
- Bootstrap

## Getting started

### Prerequisites

- Node.js and npm
- PostgreSQL

### Setup

1. Clone the repository and open its folder:

   ```bash
   git clone https://github.com/vali2301/ProiectTW.git
   cd ProiectTW
   ```

2. Install the dependencies:

   ```bash
   npm install
   ```

3. Create a PostgreSQL database named `f1_apex_gear`. Configure the connection settings in `index.js` to match your local PostgreSQL setup.

4. Create and populate the product table by running `echipamente.sql` against that database. For example:

   ```bash
   psql -U postgres -d f1_apex_gear -f echipamente.sql
   ```

   **Note:** The SQL script drops and recreates the product table and its enum types. Run it only when setting up the database or when you are comfortable replacing the existing catalog data.

5. Start the application:

   ```bash
   node index.js
   ```

6. Open [http://localhost:8080](http://localhost:8080) in your browser.

The PostgreSQL server must be running for the product catalog and product pages to work. If the database connection is unavailable, account authentication uses a local JSON file, but this does not provide a fallback product catalog.
