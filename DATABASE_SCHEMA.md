# SGBD Delivery App - Documentation du Schéma

## 📋 Vue d'ensemble

Cette application gère les commandes et les livraisons avec une base de données Oracle complète incluant des packages PL/SQL, des vues, des utilisateurs avec privilèges, et des triggers de sécurité.

## 🗂️ Structure de la Base de Données

### Tables Principales

1. **postes** - Définit les rôles disponibles
   - codeposte (PK)
   - libelle (Magasinier, Administrateur, Chef Livreur)
   - indice

2. **personnel** - Utilisateurs de l'application
   - idpers (PK)
   - nompers, prenompers
   - login, motP (identifiants)
   - codeposte (FK) - lien avec postes
   - d_embauche

3. **clients** - Clients de l'entreprise
   - noclt (PK)
   - nomclt, prenomclt, adrclt
   - code_postal, villeclt
   - telclt, adrmail

4. **articles** - Articles à livrer
   - refart (PK)
   - designation, categorie
   - prixA, prixV (contrainte: prixV > prixA)
   - qtestk (quantité en stock)

5. **commandes** - Commandes clients
   - nocde (PK)
   - noclt (FK) - client
   - datecde
   - etatcde (EC, PR, LI, SO, AN, AL)

6. **ligcdes** - Détails des commandes
   - nocde, refart (PK composite)
   - qtecde

7. **LivraisonCom** - Suivi des livraisons
   - nocde, dateliv (PK composite)
   - livreur (FK) - personnel
   - modepay (avant_livraison, apres_livraison)
   - etatliv (EC, LI, AL)

8. **HCommandesAnnulees** - Historique des commandes annulées
   - nocde (PK)
   - numclt, nbrart, montantc
   - dateAnnulation, AvantLiv

## 📦 Packages PL/SQL

### pkg_messages
Gère les messages standardisés de succès et d'erreur.
```
- msg_succes_ajout() → VARCHAR2
- msg_succes_modif() → VARCHAR2
- msg_succes_suppr() → VARCHAR2
- msg_err_existe_deja() → VARCHAR2
- msg_err_introuvable() → VARCHAR2
```

### pkg_gestion_utilisateurs
Gère l'authentification et les opérations sur les utilisateurs.
```
- authentifier(login, motP) → NUMBER (retourne idpers ou 0)
- ajouter_utilisateur(nompers, prenompers, ...)
- modifier_utilisateur(idpers, ...)
- supprimer_utilisateur(idpers)
- changer_mot_de_passe(login, ancien_motP, nouveau_motP)
- obtenir_role(idpers) → VARCHAR2
- lister_utilisateurs()
```

## 👁️ Vues Oracle

### vue_clients_commandes
Affiche les clients avec leurs commandes et livraisons associées.
```sql
SELECT c.nocde, c.datecde, c.etatcde,
       cl.nomclt, cl.prenomclt, cl.telclt, cl.adrmail,
       lc.dateliv, lc.modepay, lc.etatliv
FROM commandes c
JOIN clients cl ON c.noclt = cl.noclt
LEFT JOIN LivraisonCom lc ON c.nocde = lc.nocde
```

### vue_personnel_info
Liste du personnel avec leurs informations.
```sql
SELECT p.idpers, p.nompers, p.prenompers, p.villepers, p.telpers,
       po.libelle AS poste, p.d_embauche
FROM personnel p
JOIN postes po ON p.codeposte = po.codeposte
```

### vue_stats_livraisons
Statistiques des livraisons du jour par livreur et ville.
```sql
SELECT p.idpers, p.nompers, p.prenompers,
       COUNT(*) AS nb_livraisons,
       cl.code_postal, cl.villeclt
FROM LivraisonCom lc
...
WHERE TRUNC(lc.dateliv) = TRUNC(SYSDATE)
```

## 🔐 Utilisateurs et Privilèges

### Rôles d'Application

1. **Magasinier (P001)**
   - Visualiser articles et commandes
   - Modifier le stock
   - Indice: 3

2. **Administrateur (P002)**
   - Accès complet
   - Gestion des utilisateurs
   - Gestion des commandes et livraisons
   - Indice: 5

3. **Chef Livreur (P003)**
   - Visualiser/gérer livraisons
   - Consulter commandes
   - Indice: 40

### Utilisateurs Par Défaut

| Login | Mot de passe | Nom | Prenom | Poste |
|-------|-------------|-----|--------|-------|
| sami.b | pass1234 | Ben Ali | Sami | Magasinier |
| leila.t | pass5678 | Trabelsi | Leila | Administrateur |
| ali.bs | pass9012 | Ben Salah | Ali | Chef Livreur |

## 🔔 Triggers Oracle

### trg_date_commande
Déclenché AVANT l'insertion d'une commande.
- Définit automatiquement la date à SYSDATE
- Initialise l'état à 'EC' (En Cours)

### trg_maj_stock
Déclenché APRÈS l'insertion dans les lignes de commande.
- Décrémente automatiquement la quantité en stock de l'article
- Assure l'intégrité des stocks

## 📊 Index

- idx_clients_tel - Recherche par téléphone
- idx_clients_code_postal - Recherche par code postal
- idx_commandes_client - Recherche par client
- idx_livraison_livreur - Recherche par livreur
- idx_livraison_date - Recherche par date
- idx_ligcde_refart - Recherche par article
- idx_articles_categorie - Recherche par catégorie

## 🔗 Contraintes

### Vérification (CHECK)
- articles: prixV > prixA
- clients: code_postal BETWEEN 1000 AND 9999
- clients: telclt BETWEEN 10000000 AND 99999999
- commandes: etatcde IN ('EC','PR','LI','SO','AN','AL')
- LivraisonCom: modepay IN ('avant_livraison','apres_livraison')
- LivraisonCom: etatliv IN ('EC','LI','AL')

### Clés Étrangères
- personnel → postes
- commandes → clients
- ligcdes → commandes, articles
- LivraisonCom → commandes, personnel
- HCommandesAnnulees → clients

## 📡 API Endpoints

- `GET /api/db/schema` - Résumé du schéma
- `GET /api/db/packages` - Lister tous les packages
- `GET /api/db/triggers` - Lister tous les triggers
- `GET /api/db/views` - Lister toutes les vues
- `GET /api/db/views/:viewName` - Détails d'une vue
- `GET /api/db/users` - Lister utilisateurs et privilèges
- `GET /api/db/privileges/:username` - Privilèges d'un utilisateur

## 🚀 Installation

1. Créer le schéma:
```sql
@database/schema.sql
```

2. Configurer la connexion dans `server/server.js`:
```javascript
const dbConfig = {
  user: 'YOUR_USER',
  password: 'YOUR_PASSWORD',
  connectString: 'localhost:1521/XEPDB1'
};
```

3. Lancer l'application:
```bash
npm start
```

## 🔍 Visualisation du Schéma

L'interface web propose un onglet "Schéma BD" (accessible aux Administrateurs) qui affiche:

- **Onglet Schéma**: Résumé avec compteurs
- **Onglet Packages**: Liste des packages Oracle avec statut
- **Onglet Triggers**: Détails des triggers (table, événement)
- **Onglet Vues**: Vues disponibles
- **Onglet Utilisateurs**: Personnel avec leurs rôles

## 📝 Notes

- Les séquences sont utilisées pour générer automatiquement les IDs (seq_clients, seq_commandes, seq_personnel)
- Les dates sont gérées en UTC par Oracle
- Les mots de passe sont stockés en clair (considérer le hachage pour la production)
- Les transactions sont commitées explicitement
