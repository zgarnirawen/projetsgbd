-- ============================================================================
-- SCHEMA DE BASE DE DONNÉES - SGBD DELIVERY APP
-- ============================================================================

-- Créer les séquences
CREATE SEQUENCE seq_clients START WITH 1 INCREMENT BY 1;
CREATE SEQUENCE seq_commandes START WITH 1 INCREMENT BY 1;
CREATE SEQUENCE seq_personnel START WITH 1 INCREMENT BY 1;

-- ============================================================================
-- TABLES PRINCIPALES
-- ============================================================================

CREATE TABLE postes(
    codeposte VARCHAR2(10) PRIMARY KEY,
    libelle VARCHAR2(30) NOT NULL,
    indice NUMBER(2) NOT NULL
);

CREATE TABLE articles(
    refart CHAR(4) PRIMARY KEY,
    designation VARCHAR2(30) NOT NULL,
    prixA NUMBER(8,2) NOT NULL,       
    prixV NUMBER(8,2) NOT NULL,       
    codetva NUMBER(1) NOT NULL,
    categorie CHAR(10),
    qtestk NUMBER(5) NOT NULL,
    CONSTRAINT ck_articles_prix CHECK (prixV > prixA)
);

CREATE TABLE clients(
    noclt NUMBER(4) CONSTRAINT clients_pk PRIMARY KEY,
    nomclt VARCHAR2(30) NOT NULL,
    prenomclt VARCHAR2(30),
    adrclt VARCHAR2(60) NOT NULL,
    code_postal NUMBER(5) NOT NULL,
    villeclt CHAR(30) NOT NULL,
    telclt NUMBER(8) NOT NULL,
    adrmail VARCHAR2(60),
    CONSTRAINT clients_code_postal_ck CHECK (code_postal BETWEEN 1000 AND 9999),
    CONSTRAINT clients_tel_ck CHECK (telclt BETWEEN 10000000 AND 99999999)
);

CREATE TABLE personnel(
    idpers NUMBER(4) PRIMARY KEY,
    nompers VARCHAR2(30) NOT NULL,
    prenompers VARCHAR2(30) NOT NULL,
    adrpers VARCHAR2(60) NOT NULL,
    villepers VARCHAR2(30) NOT NULL,
    telpers NUMBER(8) NOT NULL,
    d_embauche DATE NOT NULL,
    login VARCHAR2(30) UNIQUE NOT NULL,
    motP VARCHAR2(20) NOT NULL,
    codeposte VARCHAR2(10) NOT NULL,
    CONSTRAINT fk_personnel_poste FOREIGN KEY(codeposte)
        REFERENCES postes(codeposte),
    CONSTRAINT personnel_tel_ck CHECK (telpers BETWEEN 10000000 AND 99999999)
);

CREATE TABLE commandes(
    nocde NUMBER(6) PRIMARY KEY,
    noclt NUMBER(4) NOT NULL,
    datecde DATE NOT NULL,
    etatcde CHAR(2) NOT NULL,
    CONSTRAINT fk_commandes_clients FOREIGN KEY(noclt)
        REFERENCES clients(noclt),
    CONSTRAINT ck_commandes_etat CHECK (etatcde IN ('EC','PR','LI','SO','AN','AL'))
);

CREATE TABLE ligcdes(
    nocde NUMBER(6) NOT NULL,
    refart CHAR(4) NOT NULL,
    qtecde NUMBER(5) NOT NULL,
    PRIMARY KEY(nocde, refart),
    CONSTRAINT fk_ligcdes_commandes FOREIGN KEY(nocde)
        REFERENCES commandes(nocde),
    CONSTRAINT fk_ligcdes_articles FOREIGN KEY(refart)
        REFERENCES articles(refart)
);

CREATE TABLE LivraisonCom(
    nocde NUMBER(6) NOT NULL,
    dateliv DATE NOT NULL,
    livreur NUMBER(4) NOT NULL,
    modepay VARCHAR2(20) NOT NULL,
    etatliv CHAR(2) NOT NULL,
    PRIMARY KEY (nocde, dateliv),
    CONSTRAINT fk_Livraison_com FOREIGN KEY (nocde)
        REFERENCES commandes(nocde),
    CONSTRAINT fk_livraison_pers FOREIGN KEY(livreur)
        REFERENCES personnel(idpers),
    CONSTRAINT ck_livraison_modep CHECK(modepay IN('avant_livraison','apres_livraison')),
    CONSTRAINT ck_livraison_com_etat CHECK(etatliv IN ('EC','LI','AL'))
);

CREATE TABLE HCommandesAnnulees(
    nocde NUMBER(6) PRIMARY KEY,
    numclt NUMBER(4) NOT NULL,
    nbrart NUMBER(5) NOT NULL,
    montantc NUMBER(10,2) NOT NULL,
    datecde DATE NOT NULL,
    dateAnnulation DATE NOT NULL,
    code_postal NUMBER(5),
    AvantLiv CHAR(1) CHECK (AvantLiv IN ('O','N')),
    CONSTRAINT fk_hcde_client FOREIGN KEY(numclt)
        REFERENCES clients(noclt)
);

-- ============================================================================
-- INDEX
-- ============================================================================

CREATE INDEX idx_clients_tel ON clients(telclt);
CREATE INDEX idx_clients_code_postal ON clients(code_postal);
CREATE INDEX idx_commandes_client ON commandes(noclt);
CREATE INDEX idx_livraison_livreur ON LivraisonCom(livreur);
CREATE INDEX idx_livraison_date ON LivraisonCom(dateliv);
CREATE INDEX idx_ligcde_refart ON ligcdes(refart);
CREATE INDEX idx_articles_categorie ON articles(categorie);

-- ============================================================================
-- VUES
-- ============================================================================

CREATE OR REPLACE VIEW vue_clients_commandes AS
SELECT c.nocde, c.datecde, c.etatcde,
       cl.nomclt, cl.prenomclt, cl.telclt, cl.adrmail,
       lc.dateliv, lc.modepay, lc.etatliv
FROM commandes c
JOIN clients cl ON c.noclt = cl.noclt
LEFT JOIN LivraisonCom lc ON c.nocde = lc.nocde;

CREATE OR REPLACE VIEW vue_personnel_info AS
SELECT p.idpers, p.nompers, p.prenompers, p.villepers, p.telpers,
       po.libelle AS poste, p.d_embauche
FROM personnel p
JOIN postes po ON p.codeposte = po.codeposte;

CREATE OR REPLACE VIEW vue_stats_livraisons AS
SELECT p.idpers, p.nompers, p.prenompers,
       COUNT(*) AS nb_livraisons,
       cl.code_postal, cl.villeclt
FROM LivraisonCom lc
JOIN personnel p ON lc.livreur = p.idpers
JOIN commandes c ON lc.nocde = c.nocde
JOIN clients cl ON c.noclt = cl.noclt
WHERE TRUNC(lc.dateliv) = TRUNC(SYSDATE)
GROUP BY p.idpers, p.nompers, p.prenompers, cl.code_postal, cl.villeclt;

-- ============================================================================
-- TRIGGERS
-- ============================================================================

CREATE OR REPLACE TRIGGER trg_date_commande
BEFORE INSERT ON commandes
FOR EACH ROW
BEGIN
    :NEW.datecde := SYSDATE;
    :NEW.etatcde := 'EC';
END;
/

CREATE OR REPLACE TRIGGER trg_maj_stock
AFTER INSERT ON ligcdes
FOR EACH ROW
BEGIN
    UPDATE articles
    SET qtestk = qtestk - :NEW.qtecde
    WHERE refart = :NEW.refart;
END;
/

-- ============================================================================
-- PACKAGES
-- ============================================================================

CREATE OR REPLACE PACKAGE pkg_messages AS
    FUNCTION msg_succes_ajout RETURN VARCHAR2;
    FUNCTION msg_succes_modif RETURN VARCHAR2;
    FUNCTION msg_succes_suppr RETURN VARCHAR2;
    FUNCTION msg_err_existe_deja RETURN VARCHAR2;
    FUNCTION msg_err_introuvable RETURN VARCHAR2;
END pkg_messages;
/

CREATE OR REPLACE PACKAGE BODY pkg_messages AS
    FUNCTION msg_succes_ajout RETURN VARCHAR2 IS
    BEGIN
        RETURN 'Opération réussie : Enregistrement ajouté avec succès.';
    END;
    
    FUNCTION msg_succes_modif RETURN VARCHAR2 IS
    BEGIN
        RETURN 'Opération réussie : Modification effectuée avec succès.';
    END;
    
    FUNCTION msg_succes_suppr RETURN VARCHAR2 IS
    BEGIN
        RETURN 'Opération réussie : Suppression effectuée avec succès.';
    END;
    
    FUNCTION msg_err_existe_deja RETURN VARCHAR2 IS
    BEGIN
        RETURN 'Erreur : Cet enregistrement existe déjà dans la base.';
    END;
    
    FUNCTION msg_err_introuvable RETURN VARCHAR2 IS
    BEGIN
        RETURN 'Erreur : Enregistrement introuvable.';
    END;
END pkg_messages;
/

CREATE OR REPLACE PACKAGE pkg_gestion_utilisateurs AS
    FUNCTION authentifier(p_login IN VARCHAR2, p_motP IN VARCHAR2) RETURN NUMBER;
    PROCEDURE ajouter_utilisateur(
        p_nompers IN VARCHAR2, p_prenompers IN VARCHAR2, 
        p_adrpers IN VARCHAR2, p_villepers IN VARCHAR2,
        p_telpers IN NUMBER, p_login IN VARCHAR2,
        p_motP IN VARCHAR2, p_codeposte IN VARCHAR2
    );
    PROCEDURE modifier_utilisateur(
        p_idpers IN NUMBER, p_nompers IN VARCHAR2 DEFAULT NULL,
        p_prenompers IN VARCHAR2 DEFAULT NULL, p_codeposte IN VARCHAR2 DEFAULT NULL
    );
    PROCEDURE supprimer_utilisateur(p_idpers IN NUMBER);
    PROCEDURE changer_mot_de_passe(
        p_login IN VARCHAR2, p_ancien_motP IN VARCHAR2, p_nouveau_motP IN VARCHAR2
    );
    PROCEDURE lister_utilisateurs;
    FUNCTION obtenir_role(p_idpers IN NUMBER) RETURN VARCHAR2;
END pkg_gestion_utilisateurs;
/

CREATE OR REPLACE PACKAGE BODY pkg_gestion_utilisateurs AS
    
    FUNCTION authentifier(p_login IN VARCHAR2, p_motP IN VARCHAR2) RETURN NUMBER IS
        v_idpers NUMBER;
        v_motP_stocke VARCHAR2(20);
    BEGIN
        SELECT idpers, motP INTO v_idpers, v_motP_stocke
        FROM personnel WHERE login = p_login;
        
        IF v_motP_stocke = p_motP THEN
            RETURN v_idpers;
        ELSE
            RETURN 0;
        END IF;
    EXCEPTION
        WHEN OTHERS THEN RETURN 0;
    END authentifier;
    
    PROCEDURE ajouter_utilisateur(
        p_nompers IN VARCHAR2, p_prenompers IN VARCHAR2, 
        p_adrpers IN VARCHAR2, p_villepers IN VARCHAR2,
        p_telpers IN NUMBER, p_login IN VARCHAR2,
        p_motP IN VARCHAR2, p_codeposte IN VARCHAR2
    ) IS
        v_idpers NUMBER;
    BEGIN
        SELECT seq_personnel.NEXTVAL INTO v_idpers FROM DUAL;
        INSERT INTO personnel (idpers, nompers, prenompers, adrpers, villepers, telpers, d_embauche, login, motP, codeposte)
        VALUES (v_idpers, p_nompers, p_prenompers, p_adrpers, p_villepers, p_telpers, SYSDATE, p_login, p_motP, p_codeposte);
        COMMIT;
    END ajouter_utilisateur;
    
    PROCEDURE modifier_utilisateur(
        p_idpers IN NUMBER, p_nompers IN VARCHAR2 DEFAULT NULL,
        p_prenompers IN VARCHAR2 DEFAULT NULL, p_codeposte IN VARCHAR2 DEFAULT NULL
    ) IS
    BEGIN
        UPDATE personnel
        SET nompers = NVL(p_nompers, nompers),
            prenompers = NVL(p_prenompers, prenompers),
            codeposte = NVL(p_codeposte, codeposte)
        WHERE idpers = p_idpers;
        COMMIT;
    END modifier_utilisateur;
    
    PROCEDURE supprimer_utilisateur(p_idpers IN NUMBER) IS
    BEGIN
        DELETE FROM personnel WHERE idpers = p_idpers;
        COMMIT;
    END supprimer_utilisateur;
    
    PROCEDURE changer_mot_de_passe(
        p_login IN VARCHAR2, p_ancien_motP IN VARCHAR2, p_nouveau_motP IN VARCHAR2
    ) IS
        v_idpers NUMBER;
    BEGIN
        v_idpers := authentifier(p_login, p_ancien_motP);
        IF v_idpers > 0 THEN
            UPDATE personnel SET motP = p_nouveau_motP WHERE idpers = v_idpers;
            COMMIT;
        END IF;
    END changer_mot_de_passe;
    
    PROCEDURE lister_utilisateurs IS
    BEGIN
        DBMS_OUTPUT.PUT_LINE('=== Liste des utilisateurs ===');
    END lister_utilisateurs;
    
    FUNCTION obtenir_role(p_idpers IN NUMBER) RETURN VARCHAR2 IS
        v_libelle VARCHAR2(30);
    BEGIN
        SELECT po.libelle INTO v_libelle
        FROM personnel p
        JOIN postes po ON p.codeposte = po.codeposte
        WHERE p.idpers = p_idpers;
        RETURN v_libelle;
    EXCEPTION
        WHEN OTHERS THEN RETURN NULL;
    END obtenir_role;
END pkg_gestion_utilisateurs;
/

COMMIT;
