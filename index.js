const express = require('express');
const path = require('path');
const sass = require('sass');
const fs = require('fs');
const session = require('express-session');
const bcrypt = require('bcryptjs');
const app = express();
const port = 8080;

const { Client } = require('pg');
const Produs = require('./module_proprii/produs.js');

const client = new Client({
    user: 'admin_f1',
    host: 'localhost',
    database: 'f1_apex_gear',
    password: 'admin',
    port: 5432,
});

function initUtilizatoriLocal() {
    if (!fs.existsSync(authUsersFile)) {
        fs.writeFileSync(authUsersFile, JSON.stringify({ utilizatori: [] }, null, 2), 'utf8');
    }
}

function citesteUtilizatoriLocal() {
    initUtilizatoriLocal();
    const continut = fs.readFileSync(authUsersFile, 'utf8');
    return JSON.parse(continut).utilizatori;
}

function scrieUtilizatoriLocal(utilizatori) {
    fs.writeFileSync(authUsersFile, JSON.stringify({ utilizatori }, null, 2), 'utf8');
}

async function initBaza() {
    try {
        await client.connect();
        console.log('Conectat cu succes la baza de date f1_apex_gear!');

        await client.query(`
            CREATE TABLE IF NOT EXISTS utilizatori (
                id SERIAL PRIMARY KEY,
                nume TEXT NOT NULL,
                email TEXT NOT NULL UNIQUE,
                parola TEXT NOT NULL,
                rol TEXT NOT NULL DEFAULT 'client',
                creat_la TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
            )
        `);
        console.log('Tabelul utilizatori este pregătit.');
        authDbDisponibila = true;
    } catch (err) {
        console.error('Eroare la inițializarea bazei de date:', err.stack);
        console.warn('Autentificarea va folosi stocarea locală, deoarece nu se pot crea obiecte în baza de date.');
        authDbDisponibila = false;
        initUtilizatoriLocal();
    }
}

initBaza();

const authUsersFile = path.join(__dirname, 'temp', 'utilizatori.json');
let authDbDisponibila = false;

const vect_foldere = ["temp", "logs", "backup", "fisiere_uploadate"];

vect_foldere.forEach((numeFolder) => {

    const caleFolder = path.join(__dirname, numeFolder);

  
    if (!fs.existsSync(caleFolder)) {
        
        fs.mkdirSync(caleFolder);
        console.log(`Folderul "${numeFolder}" a fost creat.`);
    } 
});

// Bonus 13
const T_MINUTES = 60; 
setInterval(() => {
    const caleBackup = path.join(__dirname, 'backup');
    if (fs.existsSync(caleBackup)) {
        fs.readdir(caleBackup, (err, fisiere) => {
            if (err) {
                console.error("Eroare la citirea folderului backup:", err);
                return;
            }
            let acum = Date.now();
            let timpExpirare = T_MINUTES * 60 * 1000;

            fisiere.forEach(fisier => {
                let caleFisier = path.join(caleBackup, fisier);
                fs.stat(caleFisier, (err, stats) => {
                    if (err) {
                        console.error(`Eroare la obținerea informațiilor pentru ${fisier}:`, err);
                        return;
                    }
                    if (stats.isFile() && (acum - stats.mtimeMs > timpExpirare)) {
                        fs.unlink(caleFisier, err => {
                            if (err) {
                                console.error(`Eroare la ștergerea fișierului vechi ${fisier}:`, err);
                            } else {
                                console.log(`Fișierul de backup prea vechi "${fisier}" a fost șters.`);
                            }
                        });
                    }
                });
            });
        });
    }
}, 15 * 60 * 1000); 

app.set('trust proxy', true);

app.set('view engine', 'ejs');
app.use(express.static(path.join(__dirname, 'resurse')));
app.use(express.urlencoded({ extended: false }));
app.use(session({
    secret: 'f1-apex-gear-secret-session',
    resave: false,
    saveUninitialized: false,
    cookie: {
        maxAge: 24 * 60 * 60 * 1000,
        httpOnly: true
    }
}));
app.use(function(req, res, next) {
    res.locals.ip = req.ip;
    res.locals.user = req.session.user || null;

    const meniu = [
        { text: "Acasă", link: "/index", icon: "fas fa-home" },
        { text: "Echipamente", link: "/echipamente", icon: "fas fa-helmet-safety" }
    ];

    if (req.session.user) {
        meniu.push({ text: "Cont", link: "/cont", icon: "fas fa-user" });
        meniu.push({ text: "Deconectare", link: "/logout", icon: "fas fa-sign-out-alt" });
    } else {
        meniu.push({ text: "Autentificare", link: "/login", icon: "fas fa-sign-in-alt" });
        meniu.push({ text: "Înregistrare", link: "/inregistrare", icon: "fas fa-user-plus" });
    }

    meniu.push({ text: "Contact", link: "/index#contact", icon: "fas fa-envelope" });
    res.locals.paginiMeniu = meniu;
    next();
});

let obGlobal = {
    obErori: null
};


//etapa 6 middleware pt submeniu de la echipamente
app.use(async (req, res, next) => {
    try {
        const rezultat = await client.query('SELECT DISTINCT categorie FROM echipamente');
        app.locals.categoriiBaza = rezultat.rows.map(rand => rand.categorie);
    } catch (err) {
        console.error("Eroare la preluarea categoriilor în middleware:", err);
        app.locals.categoriiBaza = [];
    }
    next();
});



function initErori() {
    let continut = fs.readFileSync(path.join(__dirname, 'erori.json'), 'utf8');
    let obiectErori = JSON.parse(continut);
    
    for (let eroare of obiectErori.info_erori) {
        eroare.imagine = path.join(obiectErori.cale_baza, eroare.imagine);
    }
    obiectErori.eroare_default.imagine = path.join(obiectErori.cale_baza, obiectErori.eroare_default.imagine);
    
    obGlobal.obErori = obiectErori;
}

initErori();

function afisareEroare(res, identificator, titlu, text, imagine) {
    let eroareGasita = obGlobal.obErori.info_erori.find(e => e.identificator === identificator) || obGlobal.obErori.eroare_default;

    let titluFinal = titlu || eroareGasita.titlu;
    let textFinal = text || eroareGasita.text;
    let imagineFinala = imagine || eroareGasita.imagine;

    let statusFinal = identificator || 500;

    res.status(statusFinal).render("pagini/eroare", {
        ...datePagina, 
        titlu: titluFinal,
        infoEroare: {
            ip: res.req.ip,
            titlu: titluFinal,
            text: textFinal,
            imagine: imagineFinala
        }
    });
}

const datePagina = {
    titlu: "F1 Apex Gear",
    autor: "Cirstea Constantin-Valentin",
    descriere: "Echipamente F1 originale pentru fanii adevărați."
};

app.get(['/', '/index', '/home'], (req, res) => {
    let ipUtilizator = req.ip;
    res.render('pagini/index', datePagina);
});

//etapa 6 toate echipamentele si filtrare dupa categorie
app.get('/echipamente', async (req, res) => {
    try {
        let categorieAleasa = req.query.categorie;
        let querySQL = 'SELECT * FROM echipamente';
        let parametri = [];

        if (categorieAleasa && categorieAleasa !== 'toate') {
            querySQL += ' WHERE categorie = $1';
            parametri.push(categorieAleasa);
        }

        const rezultat = await client.query(querySQL, parametri);
        let vectorProduse = rezultat.rows.map(rand => new Produs(rand));

        res.render('pagini/produse', Object.assign({}, datePagina, { 
            produse: vectorProduse, 
            titlu: "Echipamente F1 - Apex Gear"
        }));

    } catch (err) {
        console.error(err);
        res.status(500).send('Eroare la filtrarea produselor.');
    }
});

//etapa 6 pentru fiecare produs in parte
app.get('/echipament/:id', async (req, res) => {
    try {
        const idProdus = req.params.id; 
        const rezultat = await client.query('SELECT * FROM echipamente WHERE id = $1', [idProdus]);

        if (rezultat.rows.length === 0) {
            return res.status(404).render('pagini/404', { mesaj: "Produsul nu a fost găsit." });
        }

        const dateProdus = new Produs(rezultat.rows[0]);

        
        const rezultatSimilare = await client.query(//bonus16
            'SELECT * FROM echipamente WHERE categorie = $1 AND id != $2 LIMIT 3',
            [dateProdus.categorie, idProdus]
        );
        const produseSimilare = rezultatSimilare.rows.map(rand => new Produs(rand));//randuri in ob

        res.render('pagini/produs_unic', Object.assign({}, datePagina, { 
            produs: dateProdus,
            produseSimilare: produseSimilare,
            titlu: dateProdus.nume 
        }));
    } catch (err) {
        console.error(err);
        res.status(500).send("Eroare la încărcarea produsului.");
    }
});

app.get('/inregistrare', (req, res) => {
    console.log('ROUTE HIT: /inregistrare GET');
    res.render('pagini/inregistrare', Object.assign({}, datePagina, {
        titlu: 'Înregistrare cont',
        eroare: null,
        succes: null,
        dateForm: {}
    }));
});

app.post('/inregistrare', async (req, res) => {
    const nume = (req.body.nume || '').trim();
    const email = (req.body.email || '').trim().toLowerCase();
    const parola = req.body.parola || '';
    const confirmare = req.body.confirmare || '';

    let eroare = null;
    if (!nume || !email || !parola || !confirmare) {
        eroare = 'Completează toate câmpurile.';
    } else if (parola.length < 8) {
        eroare = 'Parola trebuie să aibă cel puțin 8 caractere.';
    } else if (parola !== confirmare) {
        eroare = 'Parolele nu coincid.';
    }

    if (eroare) {
        return res.render('pagini/inregistrare', Object.assign({}, datePagina, {
            titlu: 'Înregistrare cont',
            eroare,
            dateForm: { nume, email }
        }));
    }

    try {
        if (authDbDisponibila) {
            const verificare = await client.query('SELECT id FROM utilizatori WHERE email = $1', [email]);
            if (verificare.rowCount > 0) {
                return res.render('pagini/inregistrare', Object.assign({}, datePagina, {
                    titlu: 'Înregistrare cont',
                    eroare: 'Există deja un cont înregistrat cu acest email.',
                    dateForm: { nume, email }
                }));
            }

            const parolaHash = await bcrypt.hash(parola, 10);
            const rezultat = await client.query(
                'INSERT INTO utilizatori (nume, email, parola) VALUES ($1, $2, $3) RETURNING id, nume, email',
                [nume, email, parolaHash]
            );

            req.session.user = {
                id: rezultat.rows[0].id,
                nume: rezultat.rows[0].nume,
                email: rezultat.rows[0].email
            };
        } else {
            const utilizatori = citesteUtilizatoriLocal();
            if (utilizatori.some(u => u.email === email)) {
                return res.render('pagini/inregistrare', Object.assign({}, datePagina, {
                    titlu: 'Înregistrare cont',
                    eroare: 'Există deja un cont înregistrat cu acest email.',
                    dateForm: { nume, email }
                }));
            }

            const parolaHash = await bcrypt.hash(parola, 10);
            const nouUtilizator = {
                id: Date.now(),
                nume,
                email,
                parola: parolaHash,
                rol: 'client',
                creat_la: new Date().toISOString()
            };
            utilizatori.push(nouUtilizator);
            scrieUtilizatoriLocal(utilizatori);

            req.session.user = {
                id: nouUtilizator.id,
                nume: nouUtilizator.nume,
                email: nouUtilizator.email
            };
        }

        res.redirect('/cont');
    } catch (err) {
        console.error('Eroare la înregistrare:', err);
        res.status(500).render('pagini/inregistrare', Object.assign({}, datePagina, {
            titlu: 'Înregistrare cont',
            eroare: 'A apărut o eroare în timpul înregistrării. Încearcă din nou.',
            dateForm: { nume, email }
        }));
    }
});

app.get('/login', (req, res) => {
    console.log('ROUTE HIT: /login GET');
    if (req.session.user) {
        return res.redirect('/cont');
    }

    res.render('pagini/login', Object.assign({}, datePagina, {
        titlu: 'Autentificare',
        eroare: null,
        dateForm: {}
    }));
});

app.post('/login', async (req, res) => {
    const email = (req.body.email || '').trim().toLowerCase();
    const parola = req.body.parola || '';

    if (!email || !parola) {
        return res.render('pagini/login', Object.assign({}, datePagina, {
            titlu: 'Autentificare',
            eroare: 'Completează email-ul și parola.',
            dateForm: { email }
        }));
    }

    try {
        if (authDbDisponibila) {
            const rezultat = await client.query('SELECT id, nume, email, parola FROM utilizatori WHERE email = $1', [email]);
            if (rezultat.rowCount === 0) {
                return res.render('pagini/login', Object.assign({}, datePagina, {
                    titlu: 'Autentificare',
                    eroare: 'Email sau parolă invalidă.',
                    dateForm: { email }
                }));
            }

            const utilizator = rezultat.rows[0];
            const valid = await bcrypt.compare(parola, utilizator.parola);
            if (!valid) {
                return res.render('pagini/login', Object.assign({}, datePagina, {
                    titlu: 'Autentificare',
                    eroare: 'Email sau parolă invalidă.',
                    dateForm: { email }
                }));
            }

            req.session.user = {
                id: utilizator.id,
                nume: utilizator.nume,
                email: utilizator.email
            };
        } else {
            const utilizatori = citesteUtilizatoriLocal();
            const utilizator = utilizatori.find(u => u.email === email);
            if (!utilizator) {
                return res.render('pagini/login', Object.assign({}, datePagina, {
                    titlu: 'Autentificare',
                    eroare: 'Email sau parolă invalidă.',
                    dateForm: { email }
                }));
            }

            const valid = await bcrypt.compare(parola, utilizator.parola);
            if (!valid) {
                return res.render('pagini/login', Object.assign({}, datePagina, {
                    titlu: 'Autentificare',
                    eroare: 'Email sau parolă invalidă.',
                    dateForm: { email }
                }));
            }

            req.session.user = {
                id: utilizator.id,
                nume: utilizator.nume,
                email: utilizator.email
            };
        }

        res.redirect('/cont');
    } catch (err) {
        console.error('Eroare la autentificare:', err);
        res.status(500).render('pagini/login', Object.assign({}, datePagina, {
            titlu: 'Autentificare',
            eroare: 'Eroare server. Încearcă din nou mai târziu.',
            dateForm: { email }
        }));
    }
});

app.get('/cont', (req, res) => {
    if (!req.session.user) {
        return res.redirect('/login');
    }

    res.render('pagini/cont', Object.assign({}, datePagina, {
        titlu: 'Contul meu',
        user: req.session.user
    }));
});

app.get('/logout', (req, res) => {
    req.session.destroy(err => {
        if (err) {
            console.error('Eroare la deconectare:', err);
        }
        res.clearCookie('connect.sid');
        res.redirect('/');
    });
});

app.get('/debug-routes', (req, res) => {
    const routes = [];
    app._router.stack.forEach(layer => {
        if (layer.route && layer.route.path) {
            routes.push({ path: layer.route.path, methods: layer.route.methods });
        }
    });
    res.json(routes);
});




app.get(/^\/resurse\/.*\/$/, function(req, res) {
    afisareEroare(res, 403);
});

app.get(/\.ejs$/, function(req, res) {
    afisareEroare(res, 400);
});

app.get('/favicon.ico', function(req, res) {
    res.sendFile(path.join(__dirname, 'resurse', 'ico', 'favicon', 'favicon.ico'), function(err) {
        if (err) {
            console.log("Eroare la trimiterea faviconului:", err);
            res.status(404).end(); 
        }
    });
});

app.use(function(err, req, res, next) {
    console.error('Express error middleware:', err);
    if (res.headersSent) {
        return next(err);
    }
    const titluEroare = err.status === 404 ? 'Pagină negăsită' : 'Eroare server';
    res.status(err.status || 500).render('pagini/eroare', Object.assign({}, datePagina, {
        titlu: titluEroare,
        infoEroare: {
            ip: req.ip,
            titlu: titluEroare,
            text: err.message || 'A apărut o eroare internă.',
            imagine: obGlobal && obGlobal.eroare_default ? obGlobal.eroare_default.imagine : ''
        }
    }));
});

app.get(/^\/(.*)/, function(req, res) {
    let numePagina = req.params[0]; 
    if (!numePagina || numePagina === "index") numePagina = "index";
    
    if (numePagina.includes('.')) {
        return afisareEroare(res, 404);
    }

    
    let dateRandare = { ...datePagina };

  
    if (numePagina === "despre") {
        dateRandare.galerie = citesteGalerie();
    }

    res.render("pagini/" + numePagina, dateRandare, function(eroare, rezultatRandare) {
        if (eroare) {
            if (eroare.message.startsWith("Failed to lookup view")) {
                afisareEroare(res, 404);
            } else {
                console.error("Eroare Randare:", eroare);
                afisareEroare(res, 500);
            }
        } else {
            res.send(rezultatRandare);
        }
    });
});



function valideazaErori() {
    const caleJson = path.join(__dirname, "erori.json");

    // A
    if (!fs.existsSync(caleJson)) {
        console.error("Eroare: Fisierul 'erori.json' nu a fost gasit la calea: " + caleJson);
        process.exit(1);
    }

    const continutString = fs.readFileSync(caleJson, "utf8");
    
    // F
    const regexDuplicate = /"(\w+)":\s*[^,}]*,\s*.*"\1":/g;
    if (regexDuplicate.test(continutString)) {
        console.error("Eroare (Punct F): In fisierul JSON exista proprietati duplicate.");
    }

    let obErori;
    try {
        obErori = JSON.parse(continutString);
    } catch (e) {
        console.error("Eroare: Sintaxa JSON invalida.");
        process.exit(1);
    }

    // B
    const campuriRadacina = ["info_erori", "cale_baza", "eroare_default"];
    campuriRadacina.forEach(camp => {
        if (!obErori.hasOwnProperty(camp)) {
            console.error(`Eroare (Punct B): Lipseste proprietatea obligatorie "${camp}" din radacina JSON-ului.`);
        }
    });

    // C
    const ed = obErori.eroare_default;
    if (ed && (!ed.titlu || !ed.text || !ed.imagine)) {
        console.error("Eroare (Punct C): Obiectul 'eroare_default' trebuie sa contina 'titlu', 'text' si 'imagine'.");
    }

    // D
   
    let directorErori = obErori.cale_baza || "";
    if (!directorErori.startsWith("resurse") && directorErori !== "") {
        directorErori = path.join("resurse", directorErori);
    }
    const caleBazaAbs = path.join(__dirname, directorErori);

    if (!fs.existsSync(caleBazaAbs)) {
        console.error(`Eroare (Punct D): Directorul configurat nu exista pe disc: ${caleBazaAbs}`);
    }

    // E G 
    
    const idsVerificate = [];
    if (Array.isArray(obErori.info_erori)) {
        obErori.info_erori.forEach((eroare) => {
            const caleImg = path.join(caleBazaAbs, eroare.imagine || "");
            if (!fs.existsSync(caleImg)) {
                console.error(`Eroare (Punct E): Imaginea "${eroare.imagine}" pentru ID ${eroare.identificator} nu a fost gasita la ${caleImg}.`);
            }

            if (idsVerificate.includes(eroare.identificator)) {
                console.error(`Eroare (Punct G): Identificatorul "${eroare.identificator}" este duplicat. Proprietati: Titlu: ${eroare.titlu}, Text: ${eroare.text}, Imagine: ${eroare.imagine}`);
            }
            idsVerificate.push(eroare.identificator);
        });
    }
}


valideazaErori();


//etapa 5 task cu compilare automata
obGlobal.folderScss = path.join(__dirname, "resurse/scss");
obGlobal.folderCss = path.join(__dirname, "resurse/css");

function compileazaScss(caleScss, caleCss) {
    let caleAbsScss = path.isAbsolute(caleScss) ? caleScss : path.join(obGlobal.folderScss, caleScss);
    
    let caleAbsCss;
    if (!caleCss) {
        let numeFisier = path.basename(caleAbsScss, '.scss');
        caleAbsCss = path.join(obGlobal.folderCss, numeFisier + '.css');
    } else {
        caleAbsCss = path.isAbsolute(caleCss) ? caleCss : path.join(obGlobal.folderCss, caleCss);
    }

    if (!fs.existsSync(caleAbsScss)) {
        return;
    }

    if (fs.existsSync(caleAbsCss)) {
        let folderBackup = path.join(__dirname, "backup/resurse/css");
        if (!fs.existsSync(folderBackup)) {
            fs.mkdirSync(folderBackup, { recursive: true });
        }

        let numeFisierCss = path.basename(caleAbsCss);
        let timp = new Date().getTime();
        let caleBackup = path.join(folderBackup, `${timp}_${numeFisierCss}`); 
        
        try {
            fs.copyFileSync(caleAbsCss, caleBackup);
        } catch (err) {
            console.error("Eroare la crearea backup-ului pentru", numeFisierCss, err);
        }
    }

    try {
        
        let rezultat = sass.compile(caleAbsScss, {
            logger: sass.Logger.silent
        });
        fs.writeFileSync(caleAbsCss, rezultat.css);
        console.log(`[SCSS] Compilat cu succes: ${path.basename(caleAbsScss)}`);
    } catch (err) {
        console.error(`[SCSS Eroare] ${err.message}`);
    }
}

if (fs.existsSync(obGlobal.folderScss)) {
    let fisiere = fs.readdirSync(obGlobal.folderScss);
    fisiere.forEach(fisier => {
        if (fisier.endsWith(".scss")) {
            compileazaScss(fisier);
        }
    });
}

if (fs.existsSync(obGlobal.folderScss)) {
    fs.watch(obGlobal.folderScss, (event, filename) => {
        if (filename && filename.endsWith(".scss")) {
            compileazaScss(filename);
        }
    });
}



function citesteGalerie() {
    try {
        const caleJson = path.join(__dirname, 'galerie.json');
        if (!fs.existsSync(caleJson)) return { imagini: [] }; 

        const date = JSON.parse(fs.readFileSync(caleJson, 'utf8'));
        const luniRo = ["ianuarie", "februarie", "martie", "aprilie", "mai", "iunie", 
                        "iulie", "august", "septembrie", "octombrie", "noiembrie", "decembrie"];
        const lunaCurenta = luniRo[new Date().getMonth()];

        let imaginiFiltrate = date.imagini.filter(img => img.luni.includes(lunaCurenta));
        date.imagini = imaginiFiltrate.slice(0, 12);
        
        return date;
    } catch (e) {
        console.error("Eroare la citirea galeriei:", e);
        return { imagini: [] };
    }
}







app.listen(port, () => {
    console.log(`Serverul rulează la: http://localhost:${port}`);
});
