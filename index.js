import express from 'express';
import session from 'express-session';
import { getDashboard } from './controllers/HomeController.js';
import { renderLogin, loginUtilisateur } from './controllers/UtilisateurController.js';
import fournisseurRoutes from './routes/fournisseurRoutes.js';
import categorieRoutes from './routes/categorieRoutes.js';
import produitRoutes from './routes/produitRoutes.js';
import historiqueStockRoutes from './routes/historiqueStockRoutes.js';
import utilisateurRoutes from './routes/utilisateurRoutes.js';
import {
  connexion,
  seedReferenceData,
  syncDatabase,
} from './models/index.js';

const app = express();

app.set('view engine', 'ejs');
app.set('views', './views');
app.use(express.static('public'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(
  session({
    secret: process.env.SESSION_SECRET || 'mon_secret_12345',
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false },
  })
);

app.use((req, res, next) => {
  res.locals.user = req.session.user || null;
  next();
});

app.use('/api/fournisseurs', fournisseurRoutes);
app.use('/api/categories', categorieRoutes);
app.use('/api/stock/historique', historiqueStockRoutes);
app.use('/produits', produitRoutes);
app.use('/utilisateurs', utilisateurRoutes);

app.get('/login', renderLogin);
app.post('/login', loginUtilisateur);

app.get('/logout', (req, res) => {
  req.session.destroy(() => {
    res.redirect('/login');
  });
});

app.get('/', getDashboard);

const startDB = async () => {
  try {
    await connexion.authenticate();
    console.log('Connexion a la base de donnees reussie.');

    await syncDatabase({ alter: true });
    console.log('Toutes les tables sont synchronisees.');

    await seedReferenceData();
    console.log('Donnees de reference initialisees.');

    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => {
      console.log(`Serveur lance sur http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Erreur de demarrage:', error.message);
  }
};

startDB();
