// server.js - Backend Node.js + Express + Oracle
const express = require('express');
const oracledb = require('oracledb');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Configuration Oracle DB
const dbConfig = {
  user: 'YOUR_USER',
  password: 'YOUR_PASSWORD',
  connectString: 'localhost:1521/XEPDB1' // Adapter selon votre config
};

// Pool de connexions Oracle
let pool;

async function initializePool() {
  try {
    pool = await oracledb.createPool(dbConfig);
    console.log('✅ Pool de connexions Oracle créé avec succès');
  } catch (err) {
    console.error('❌ Erreur création pool:', err);
  }
}

// ============================================================================
// ROUTES DE BASE
// ============================================================================

app.get('/api', (req, res) => {
  res.json({ message: 'API SGBD Delivery - Serveur actif', version: '1.0.0' });
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date() });
});

// ============================================================================
// ROUTES - SCHÉMA DE BASE DE DONNÉES
// ============================================================================

// Récupérer les packages
app.get('/api/schema/packages', async (req, res) => {
  try {
    if (!pool) return res.status(503).json({ error: 'BD non connectée' });
    
    const connection = await pool.getConnection();
    const result = await connection.execute(
      `SELECT object_name, object_type, status, created, last_ddl_time 
       FROM user_objects 
       WHERE object_type = 'PACKAGE'
       ORDER BY object_name`
    );
    await connection.close();
    
    res.json({ packages: result.rows || [] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Récupérer les vues
app.get('/api/schema/views', async (req, res) => {
  try {
    if (!pool) return res.status(503).json({ error: 'BD non connectée' });
    
    const connection = await pool.getConnection();
    const result = await connection.execute(
      `SELECT view_name, text 
       FROM user_views 
       ORDER BY view_name`
    );
    await connection.close();
    
    res.json({ views: result.rows || [] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Récupérer les utilisateurs avec privilèges
app.get('/api/schema/users', async (req, res) => {
  try {
    if (!pool) return res.status(503).json({ error: 'BD non connectée' });
    
    const connection = await pool.getConnection();
    const result = await connection.execute(
      `SELECT idpers, nompers, prenompers, login, d_embauche, po.libelle as poste
       FROM personnel p
       JOIN postes po ON p.codeposte = po.codeposte
       WHERE p.login NOT LIKE '%_INACTIF_%'
       ORDER BY po.libelle, p.nompers`
    );
    await connection.close();
    
    res.json({ users: result.rows || [] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Récupérer les privilèges d'un utilisateur
app.get('/api/schema/privileges/:username', async (req, res) => {
  try {
    if (!pool) return res.status(503).json({ error: 'BD non connectée' });
    
    const connection = await pool.getConnection();
    const result = await connection.execute(
      `SELECT table_name, privilege 
       FROM user_tab_privs 
       WHERE grantee = :username
       ORDER BY table_name, privilege`,
      { username: req.params.username.toUpperCase() }
    );
    await connection.close();
    
    res.json({ privileges: result.rows || [] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Récupérer les triggers
app.get('/api/schema/triggers', async (req, res) => {
  try {
    if (!pool) return res.status(503).json({ error: 'BD non connectée' });
    
    const connection = await pool.getConnection();
    const result = await connection.execute(
      `SELECT trigger_name, trigger_type, triggering_event, table_name, status
       FROM user_triggers
       ORDER BY trigger_name`
    );
    await connection.close();
    
    res.json({ triggers: result.rows || [] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Récupérer les séquences
app.get('/api/schema/sequences', async (req, res) => {
  try {
    if (!pool) return res.status(503).json({ error: 'BD non connectée' });
    
    const connection = await pool.getConnection();
    const result = await connection.execute(
      `SELECT sequence_name, min_value, max_value, increment_by, last_number
       FROM user_sequences
       ORDER BY sequence_name`
    );
    await connection.close();
    
    res.json({ sequences: result.rows || [] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Récupérer les index
app.get('/api/schema/indexes', async (req, res) => {
  try {
    if (!pool) return res.status(503).json({ error: 'BD non connectée' });
    
    const connection = await pool.getConnection();
    const result = await connection.execute(
      `SELECT index_name, table_name, column_name, index_type, uniqueness
       FROM user_indexes i
       LEFT JOIN user_ind_columns ic ON i.index_name = ic.index_name
       ORDER BY index_name, column_position`
    );
    await connection.close();
    
    res.json({ indexes: result.rows || [] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Récupérer tous les packages Oracle
app.get('/api/db/packages', async (req, res) => {
  let connection;
  try {
    connection = await pool.getConnection();
    const result = await connection.execute(
      `SELECT object_name, object_type, created, last_ddl_time, status
       FROM user_objects
       WHERE object_type = 'PACKAGE' OR object_type = 'PACKAGE BODY'
       ORDER BY object_name`
    );
    
    const packages = result.rows.map(row => ({
      name: row[0],
      type: row[1],
      created: row[2],
      modified: row[3],
      status: row[4]
    }));
    
    res.json(packages);
  } catch (err) {
    console.error('Erreur packages:', err);
    res.status(500).json({ success: false, message: err.message });
  } finally {
    if (connection) await connection.close();
  }
});

// Récupérer tous les triggers
app.get('/api/db/triggers', async (req, res) => {
  let connection;
  try {
    connection = await pool.getConnection();
    const result = await connection.execute(
      `SELECT trigger_name, table_name, trigger_type, trigger_event, status, created
       FROM user_triggers
       ORDER BY trigger_name`
    );
    
    const triggers = result.rows.map(row => ({
      name: row[0],
      table: row[1],
      type: row[2],
      event: row[3],
      status: row[4],
      created: row[5]
    }));
    
    res.json(triggers);
  } catch (err) {
    console.error('Erreur triggers:', err);
    res.status(500).json({ success: false, message: err.message });
  } finally {
    if (connection) await connection.close();
  }
});

// Récupérer toutes les vues
app.get('/api/db/views', async (req, res) => {
  let connection;
  try {
    connection = await pool.getConnection();
    const result = await connection.execute(
      `SELECT view_name, created
       FROM user_views
       ORDER BY view_name`
    );
    
    const views = result.rows.map(row => ({
      name: row[0],
      created: row[1]
    }));
    
    res.json(views);
  } catch (err) {
    console.error('Erreur vues:', err);
    res.status(500).json({ success: false, message: err.message });
  } finally {
    if (connection) await connection.close();
  }
});

// Récupérer les détails d'une vue
app.get('/api/db/views/:viewName', async (req, res) => {
  let connection;
  try {
    connection = await pool.getConnection();
    const result = await connection.execute(
      `SELECT text FROM user_views WHERE view_name = :viewName`,
      { viewName: req.params.viewName.toUpperCase() }
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Vue non trouvée' });
    }
    
    res.json({
      name: req.params.viewName,
      sql: result.rows[0][0]
    });
  } catch (err) {
    console.error('Erreur détails vue:', err);
    res.status(500).json({ success: false, message: err.message });
  } finally {
    if (connection) await connection.close();
  }
});

// Récupérer les utilisateurs et leurs privilèges
app.get('/api/db/users', async (req, res) => {
  let connection;
  try {
    connection = await pool.getConnection();
    const result = await connection.execute(
      `SELECT username, created, lock_date, expiry_date
       FROM dba_users
       WHERE username NOT IN ('SYS','SYSTEM','XDB','APEX_PUBLIC_USER')
       ORDER BY username`
    );
    
    const users = result.rows.map(row => ({
      username: row[0],
      created: row[1],
      locked: row[2] ? 'Oui' : 'Non',
      expiry_date: row[3]
    }));
    
    res.json(users);
  } catch (err) {
    // Si erreur d'accès, retourner les utilisateurs de la table personnel
    try {
      connection = await pool.getConnection();
      const result = await connection.execute(
        `SELECT p.login, p.nompers, p.prenompers, po.libelle as poste, p.d_embauche
         FROM personnel p
         JOIN postes po ON p.codeposte = po.codeposte
         ORDER BY p.login`
      );
      
      const users = result.rows.map(row => ({
        username: row[0],
        nom: row[1],
        prenom: row[2],
        poste: row[3],
        date_embauche: row[4]
      }));
      
      res.json(users);
    } catch (err2) {
      console.error('Erreur utilisateurs:', err2);
      res.status(500).json({ success: false, message: err2.message });
    } finally {
      if (connection) await connection.close();
    }
  } finally {
    if (connection) await connection.close();
  }
});

// Récupérer les privilèges d'un utilisateur
app.get('/api/db/privileges/:username', async (req, res) => {
  let connection;
  try {
    connection = await pool.getConnection();
    const result = await connection.execute(
      `SELECT privilege, admin_option FROM dba_sys_privs WHERE grantee = :username
       UNION ALL
       SELECT privilege, admin_option FROM dba_tab_privs WHERE grantee = :username`,
      { username: req.params.username.toUpperCase() }
    );
    
    const privileges = result.rows.map(row => ({
      privilege: row[0],
      admin_option: row[1]
    }));
    
    res.json({
      username: req.params.username,
      privileges: privileges
    });
  } catch (err) {
    console.error('Erreur privilèges:', err);
    res.status(500).json({ success: false, message: err.message });
  } finally {
    if (connection) await connection.close();
  }
});

// Récupérer les informations du schéma (tables, colonnes, contraintes)
app.get('/api/db/schema', async (req, res) => {
  let connection;
  try {
    connection = await pool.getConnection();
    
    // Tables
    const tablesResult = await connection.execute(
      `SELECT table_name FROM user_tables ORDER BY table_name`
    );
    
    const tables = tablesResult.rows.map(row => row[0]);
    
    // Créer une liste complète du schéma
    const schema = {
      tables: tables,
      totalTables: tables.length,
      packages: [],
      views: [],
      triggers: []
    };
    
    // Packages
    const pkgResult = await connection.execute(
      `SELECT object_name FROM user_objects WHERE object_type = 'PACKAGE' ORDER BY object_name`
    );
    schema.packages = pkgResult.rows.map(row => row[0]);
    
    // Vues
    const viewResult = await connection.execute(
      `SELECT view_name FROM user_views ORDER BY view_name`
    );
    schema.views = viewResult.rows.map(row => row[0]);
    
    // Triggers
    const trigResult = await connection.execute(
      `SELECT trigger_name FROM user_triggers ORDER BY trigger_name`
    );
    schema.triggers = trigResult.rows.map(row => row[0]);
    
    res.json(schema);
  } catch (err) {
    console.error('Erreur schéma:', err);
    res.status(500).json({ success: false, message: err.message });
  } finally {
    if (connection) await connection.close();
  }
});

// ============================================================================
// ROUTES - AUTHENTIFICATION
// ============================================================================

app.post('/api/auth/login', async (req, res) => {
  const { login, motP } = req.body;
  let connection;

  try {
    connection = await pool.getConnection();
    
    // Appeler la fonction d'authentification PL/SQL
    const result = await connection.execute(
      `BEGIN
         :result := pkg_gestion_utilisateurs.authentifier(:login, :motP);
       END;`,
      {
        login: login,
        motP: motP,
        result: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER }
      }
    );

    const idpers = result.outBinds.result;

    if (idpers > 0) {
      // Récupérer les détails de l'utilisateur
      const userResult = await connection.execute(
        `SELECT p.idpers, p.login, p.nompers, p.prenompers, 
                p.codeposte, po.libelle as poste
         FROM personnel p
         JOIN postes po ON p.codeposte = po.codeposte
         WHERE p.idpers = :idpers`,
        { idpers: idpers }
      );

      if (userResult.rows.length > 0) {
        const user = {
          idpers: userResult.rows[0][0],
          login: userResult.rows[0][1],
          nompers: userResult.rows[0][2],
          prenompers: userResult.rows[0][3],
          codeposte: userResult.rows[0][4],
          poste: userResult.rows[0][5]
        };
        
        res.json({ success: true, user });
      }
    } else {
      res.status(401).json({ success: false, message: 'Login ou mot de passe incorrect' });
    }
  } catch (err) {
    console.error('Erreur login:', err);
    res.status(500).json({ success: false, message: err.message });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        console.error(err);
      }
    }
  }
});

// ============================================================================
// ROUTES - COMMANDES
// ============================================================================

// Lister toutes les commandes
app.get('/api/commandes', async (req, res) => {
  let connection;

  try {
    connection = await pool.getConnection();
    
    const result = await connection.execute(
      `SELECT c.nocde, c.noclt, c.datecde, c.etatcde,
              cl.nomclt, cl.prenomclt
       FROM commandes c
       JOIN clients cl ON c.noclt = cl.noclt
       ORDER BY c.datecde DESC`
    );

    const commandes = result.rows.map(row => ({
      nocde: row[0],
      noclt: row[1],
      datecde: row[2],
      etatcde: row[3],
      nomclt: row[4],
      prenomclt: row[5]
    }));

    res.json({ success: true, data: commandes });
  } catch (err) {
    console.error('Erreur récupération commandes:', err);
    res.status(500).json({ success: false, message: err.message });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        console.error(err);
      }
    }
  }
});

// Chercher une commande par numéro
app.get('/api/commandes/:nocde', async (req, res) => {
  let connection;
  const { nocde } = req.params;

  try {
    connection = await pool.getConnection();
    
    // Utiliser DBMS_OUTPUT pour récupérer les résultats de la procédure
    await connection.execute(`BEGIN DBMS_OUTPUT.ENABLE(1000000); END;`);
    
    await connection.execute(
      `BEGIN
         pkg_gestion_commandes.chercher_commande_par_numero(:nocde);
       END;`,
      { nocde: parseInt(nocde) }
    );

    // Récupérer aussi les détails de la commande via SELECT
    const result = await connection.execute(
      `SELECT c.nocde, c.datecde, c.etatcde,
              cl.nomclt, cl.prenomclt, cl.telclt,
              l.refart, a.designation, l.qtecde, a.prixV
       FROM commandes c
       JOIN clients cl ON c.noclt = cl.noclt
       LEFT JOIN ligcdes l ON c.nocde = l.nocde
       LEFT JOIN articles a ON l.refart = a.refart
       WHERE c.nocde = :nocde`,
      { nocde: parseInt(nocde) }
    );

    const details = result.rows.map(row => ({
      nocde: row[0],
      datecde: row[1],
      etatcde: row[2],
      nomclt: row[3],
      prenomclt: row[4],
      telclt: row[5],
      refart: row[6],
      designation: row[7],
      qtecde: row[8],
      prixV: row[9]
    }));

    res.json({ success: true, data: details });
  } catch (err) {
    console.error('Erreur recherche commande:', err);
    res.status(500).json({ success: false, message: err.message });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        console.error(err);
      }
    }
  }
});

// Ajouter une commande
app.post('/api/commandes', async (req, res) => {
  let connection;
  const { noclt, refart, qtecde } = req.body;

  try {
    connection = await pool.getConnection();
    
    await connection.execute(
      `BEGIN
         pkg_gestion_commandes.ajouter_commande(:noclt, :refart, :qtecde);
       END;`,
      {
        noclt: parseInt(noclt),
        refart: refart,
        qtecde: parseInt(qtecde)
      }
    );

    await connection.commit();
    res.json({ success: true, message: 'Commande ajoutée avec succès' });
  } catch (err) {
    console.error('Erreur ajout commande:', err);
    res.status(500).json({ success: false, message: err.message });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        console.error(err);
      }
    }
  }
});

// Modifier l'état d'une commande
app.put('/api/commandes/:nocde/etat', async (req, res) => {
  let connection;
  const { nocde } = req.params;
  const { nouvelEtat } = req.body;

  try {
    connection = await pool.getConnection();
    
    await connection.execute(
      `BEGIN
         pkg_gestion_commandes.modifier_etat_commande(:nocde, :nouvelEtat);
       END;`,
      {
        nocde: parseInt(nocde),
        nouvelEtat: nouvelEtat
      }
    );

    await connection.commit();
    res.json({ success: true, message: 'État modifié avec succès' });
  } catch (err) {
    console.error('Erreur modification état:', err);
    res.status(500).json({ success: false, message: err.message });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        console.error(err);
      }
    }
  }
});

// Annuler une commande
app.delete('/api/commandes/:nocde', async (req, res) => {
  let connection;
  const { nocde } = req.params;

  try {
    connection = await pool.getConnection();
    
    await connection.execute(
      `BEGIN
         pkg_gestion_commandes.annuler_commande(:nocde);
       END;`,
      { nocde: parseInt(nocde) }
    );

    await connection.commit();
    res.json({ success: true, message: 'Commande annulée avec succès' });
  } catch (err) {
    console.error('Erreur annulation commande:', err);
    res.status(500).json({ success: false, message: err.message });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        console.error(err);
      }
    }
  }
});

// ============================================================================
// ROUTES - LIVRAISONS
// ============================================================================

// Lister toutes les livraisons
app.get('/api/livraisons', async (req, res) => {
  let connection;

  try {
    connection = await pool.getConnection();
    
    const result = await connection.execute(
      `SELECT lc.nocde, lc.dateliv, lc.livreur, lc.modepay, lc.etatliv,
              p.nompers, p.prenompers, cl.villeclt, cl.code_postal
       FROM LivraisonCom lc
       JOIN personnel p ON lc.livreur = p.idpers
       JOIN commandes c ON lc.nocde = c.nocde
       JOIN clients cl ON c.noclt = cl.noclt
       ORDER BY lc.dateliv DESC`
    );

    const livraisons = result.rows.map(row => ({
      nocde: row[0],
      dateliv: row[1],
      livreur: row[2],
      modepay: row[3],
      etatliv: row[4],
      nomLivreur: row[5] + ' ' + row[6],
      ville: row[7],
      codePostal: row[8]
    }));

    res.json({ success: true, data: livraisons });
  } catch (err) {
    console.error('Erreur récupération livraisons:', err);
    res.status(500).json({ success: false, message: err.message });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        console.error(err);
      }
    }
  }
});

// Ajouter une livraison
app.post('/api/livraisons', async (req, res) => {
  let connection;
  const { nocde, dateliv, livreur, modepay } = req.body;

  try {
    connection = await pool.getConnection();
    
    await connection.execute(
      `BEGIN
         pkg_gestion_livraisons.ajouter_livraison(
           :nocde, 
           TO_DATE(:dateliv, 'YYYY-MM-DD'), 
           :livreur, 
           :modepay
         );
       END;`,
      {
        nocde: parseInt(nocde),
        dateliv: dateliv,
        livreur: parseInt(livreur),
        modepay: modepay
      }
    );

    await connection.commit();
    res.json({ success: true, message: 'Livraison ajoutée avec succès' });
  } catch (err) {
    console.error('Erreur ajout livraison:', err);
    res.status(500).json({ success: false, message: err.message });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        console.error(err);
      }
    }
  }
});

// Modifier une livraison
app.put('/api/livraisons/:nocde', async (req, res) => {
  let connection;
  const { nocde } = req.params;
  const { nouvelle_date, nouveau_livreur } = req.body;

  try {
    connection = await pool.getConnection();
    
    await connection.execute(
      `BEGIN
         pkg_gestion_livraisons.modifier_livraison(
           :nocde,
           ${nouvelle_date ? "TO_DATE(:nouvelle_date, 'YYYY-MM-DD')" : 'NULL'},
           ${nouveau_livreur ? ':nouveau_livreur' : 'NULL'}
         );
       END;`,
      {
        nocde: parseInt(nocde),
        ...(nouvelle_date && { nouvelle_date }),
        ...(nouveau_livreur && { nouveau_livreur: parseInt(nouveau_livreur) })
      }
    );

    await connection.commit();
    res.json({ success: true, message: 'Livraison modifiée avec succès' });
  } catch (err) {
    console.error('Erreur modification livraison:', err);
    res.status(500).json({ success: false, message: err.message });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        console.error(err);
      }
    }
  }
});

// Supprimer une livraison
app.delete('/api/livraisons/:nocde', async (req, res) => {
  let connection;
  const { nocde } = req.params;

  try {
    connection = await pool.getConnection();
    
    await connection.execute(
      `BEGIN
         pkg_gestion_livraisons.supprimer_livraison(:nocde);
       END;`,
      { nocde: parseInt(nocde) }
    );

    await connection.commit();
    res.json({ success: true, message: 'Livraison supprimée avec succès' });
  } catch (err) {
    console.error('Erreur suppression livraison:', err);
    res.status(500).json({ success: false, message: err.message });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        console.error(err);
      }
    }
  }
});

// ============================================================================
// ROUTES - UTILISATEURS
// ============================================================================

// Lister tous les utilisateurs
app.get('/api/utilisateurs', async (req, res) => {
  let connection;

  try {
    connection = await pool.getConnection();
    
    const result = await connection.execute(
      `SELECT p.idpers, p.login, p.nompers, p.prenompers, 
              p.adrpers, p.villepers, p.telpers, p.d_embauche,
              p.codeposte, po.libelle as poste
       FROM personnel p
       JOIN postes po ON p.codeposte = po.codeposte
       WHERE p.login NOT LIKE '%_INACTIF_%'
       ORDER BY po.libelle, p.nompers`
    );

    const utilisateurs = result.rows.map(row => ({
      idpers: row[0],
      login: row[1],
      nompers: row[2],
      prenompers: row[3],
      adrpers: row[4],
      villepers: row[5],
      telpers: row[6],
      d_embauche: row[7],
      codeposte: row[8],
      poste: row[9]
    }));

    res.json({ success: true, data: utilisateurs });
  } catch (err) {
    console.error('Erreur récupération utilisateurs:', err);
    res.status(500).json({ success: false, message: err.message });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        console.error(err);
      }
    }
  }
});

// Ajouter un utilisateur
app.post('/api/utilisateurs', async (req, res) => {
  let connection;
  const { nompers, prenompers, adrpers, villepers, telpers, login, motP, codeposte } = req.body;

  try {
    connection = await pool.getConnection();
    
    await connection.execute(
      `BEGIN
         pkg_gestion_utilisateurs.ajouter_utilisateur(
           :nompers, :prenompers, :adrpers, :villepers,
           :telpers, :login, :motP, :codeposte
         );
       END;`,
      {
        nompers, prenompers, adrpers, villepers,
        telpers: parseInt(telpers),
        login, motP, codeposte
      }
    );

    await connection.commit();
    res.json({ success: true, message: 'Utilisateur ajouté avec succès' });
  } catch (err) {
    console.error('Erreur ajout utilisateur:', err);
    res.status(500).json({ success: false, message: err.message });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        console.error(err);
      }
    }
  }
});

// Modifier un utilisateur
app.put('/api/utilisateurs/:idpers', async (req, res) => {
  let connection;
  const { idpers } = req.params;
  const { nompers, prenompers, adrpers, villepers, telpers, motP, codeposte } = req.body;

  try {
    connection = await pool.getConnection();
    
    await connection.execute(
      `BEGIN
         pkg_gestion_utilisateurs.modifier_utilisateur(
           :idpers, :nompers, :prenompers, :adrpers, :villepers,
           :telpers, :motP, :codeposte
         );
       END;`,
      {
        idpers: parseInt(idpers),
        nompers: nompers || null,
        prenompers: prenompers || null,
        adrpers: adrpers || null,
        villepers: villepers || null,
        telpers: telpers ? parseInt(telpers) : null,
        motP: motP || null,
        codeposte: codeposte || null
      }
    );

    await connection.commit();
    res.json({ success: true, message: 'Utilisateur modifié avec succès' });
  } catch (err) {
    console.error('Erreur modification utilisateur:', err);
    res.status(500).json({ success: false, message: err.message });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        console.error(err);
      }
    }
  }
});

// Supprimer un utilisateur
app.delete('/api/utilisateurs/:idpers', async (req, res) => {
  let connection;
  const { idpers } = req.params;

  try {
    connection = await pool.getConnection();
    
    await connection.execute(
      `BEGIN
         pkg_gestion_utilisateurs.supprimer_utilisateur(:idpers);
       END;`,
      { idpers: parseInt(idpers) }
    );

    await connection.commit();
    res.json({ success: true, message: 'Utilisateur supprimé avec succès' });
  } catch (err) {
    console.error('Erreur suppression utilisateur:', err);
    res.status(500).json({ success: false, message: err.message });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        console.error(err);
      }
    }
  }
});

// ============================================================================
// ROUTES - ARTICLES
// ============================================================================

// Lister tous les articles
app.get('/api/articles', async (req, res) => {
  let connection;

  try {
    connection = await pool.getConnection();
    
    const result = await connection.execute(
      `SELECT refart, designation, prixA, prixV, codetva, categorie, qtestk
       FROM articles
       WHERE supp = 'N'
       ORDER BY categorie, designation`
    );

    const articles = result.rows.map(row => ({
      refart: row[0],
      designation: row[1],
      prixA: row[2],
      prixV: row[3],
      codetva: row[4],
      categorie: row[5],
      qtestk: row[6]
    }));

    res.json({ success: true, data: articles });
  } catch (err) {
    console.error('Erreur récupération articles:', err);
    res.status(500).json({ success: false, message: err.message });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        console.error(err);
      }
    }
  }
});

// ============================================================================
// DÉMARRAGE DU SERVEUR
// ============================================================================

// Initialiser le pool de connexions (sans bloquer le démarrage)
initializePool()
  .catch(err => {
    console.warn('⚠️  Avertissement: Connexion Oracle non disponible:', err.message);
  });

// Démarrer le serveur Express
app.listen(PORT, () => {
  console.log(`🚀 Serveur démarré sur le port ${PORT}`);
  console.log(`📡 API accessible à http://localhost:${PORT}/api`);
  console.log(`💻 Frontend accessible à http://localhost:3000`);
});

// Gestion des erreurs non attrapées
process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Erreur non gérée:', reason);
});

process.on('uncaughtException', (error) => {
  console.error('❌ Exception non attrapée:', error);
  process.exit(1);
});

// Gestion de l'arrêt propre
process.on('SIGTERM', async () => {
  console.log('SIGTERM reçu, fermeture du pool...');
  try {
    await pool.close(10);
    console.log('Pool fermé avec succès');
    process.exit(0);
  } catch (err) {
    console.error('Erreur fermeture pool:', err);
    process.exit(1);
  }
});