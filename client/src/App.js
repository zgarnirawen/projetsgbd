import React, { useState } from 'react';
import { Package, Truck, Users, Database, ShoppingCart, Plus, Edit, Trash2, Eye, LogIn, UserPlus, Key, Code, Lock, Zap, List, Grid } from 'lucide-react';

// Composants UI de base
const Button = ({ children, onClick, variant = 'primary', className = '', disabled = false }) => {
  const baseClass = "px-4 py-2 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed";
  const variants = {
    primary: "bg-blue-600 text-white hover:bg-blue-700",
    secondary: "bg-gray-200 text-gray-800 hover:bg-gray-300",
    danger: "bg-red-600 text-white hover:bg-red-700",
    success: "bg-green-600 text-white hover:bg-green-700"
  };
  
  return (
    <button 
      onClick={onClick} 
      disabled={disabled}
      className={`${baseClass} ${variants[variant]} ${className}`}
    >
      {children}
    </button>
  );
};

const Input = ({ label, type = 'text', value, onChange, placeholder, required = false }) => {
  return (
    <div className="mb-4">
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        required={required}
        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
      />
    </div>
  );
};

const Select = ({ label, value, onChange, options, required = false }) => {
  return (
    <div className="mb-4">
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
      >
        <option value="">Sélectionner...</option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
};

const Card = ({ title, children, icon: Icon }) => {
  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      {title && (
        <div className="flex items-center mb-4 pb-3 border-b">
          {Icon && <Icon className="mr-2 text-blue-600" size={24} />}
          <h2 className="text-xl font-bold text-gray-800">{title}</h2>
        </div>
      )}
      {children}
    </div>
  );
};

const Table = ({ columns, data, actions }) => {
  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead className="bg-gray-50">
          <tr>
            {columns.map((col, idx) => (
              <th key={idx} className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                {col}
              </th>
            ))}
            {actions && <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Actions</th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {data.map((row, idx) => (
            <tr key={idx} className="hover:bg-gray-50">
              {Object.values(row).map((cell, cellIdx) => (
                <td key={cellIdx} className="px-4 py-3 text-sm text-gray-900">
                  {cell}
                </td>
              ))}
              {actions && (
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    {actions.map((action, actionIdx) => (
                      <button
                        key={actionIdx}
                        onClick={() => action.onClick(row)}
                        className="p-1 hover:bg-gray-200 rounded"
                        title={action.label}
                      >
                        <action.icon size={18} className={action.color || 'text-gray-600'} />
                      </button>
                    ))}
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
      {data.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          Aucune donnée disponible
        </div>
      )}
    </div>
  );
};

const Modal = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;
  
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-bold">{title}</h3>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};

// Composant principal
const DeliveryManagementApp = () => {
  const [currentView, setCurrentView] = useState('login');
  const [currentUser, setCurrentUser] = useState(null);
  const [notification, setNotification] = useState(null);

  // États pour les données
  const [commandes, setCommandes] = useState([
    { nocde: 1, noclt: 1, client: 'Société Alpha', datecde: '2025-12-11', etatcde: 'EC' },
    { nocde: 2, noclt: 2, client: 'Ben Hassen Mona', datecde: '2025-12-11', etatcde: 'PR' },
    { nocde: 3, noclt: 3, client: 'Trabelsi Omar', datecde: '2025-12-10', etatcde: 'LI' }
  ]);

  const [livraisons, setLivraisons] = useState([
    { nocde: 2, dateliv: '2025-12-12', livreur: 3, nomLivreur: 'Ali BS', modepay: 'apres_livraison', etatliv: 'EC', ville: 'Tunis' },
    { nocde: 3, dateliv: '2025-12-11', livreur: 3, nomLivreur: 'Ali BS', modepay: 'avant_livraison', etatliv: 'LI', ville: 'Sfax' }
  ]);

  const [utilisateurs, setUtilisateurs] = useState([
    { idpers: 1, login: 'sami.b', nompers: 'Ben Ali', prenompers: 'Sami', poste: 'Magasinier', codeposte: 'P001' },
    { idpers: 2, login: 'leila.t', nompers: 'Trabelsi', prenompers: 'Leila', poste: 'Administrateur', codeposte: 'P002' },
    { idpers: 3, login: 'ali.bs', nompers: 'Ben Salah', prenompers: 'Ali', poste: 'ChefLivreur', codeposte: 'P003' }
  ]);

  const [articles] = useState([
    { refart: 'A001', designation: 'Stylo', prixA: 0.5, prixV: 1.0, categorie: 'Bureau', qtestk: 100 },
    { refart: 'A002', designation: 'Cahier', prixA: 1.5, prixV: 2.5, categorie: 'Bureau', qtestk: 200 }
  ]);

  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('');
  const [formData, setFormData] = useState({});

  // Fonction de notification
  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  // Composant de Login
  const LoginView = () => {
    const [login, setLogin] = useState('');
    const [motP, setMotP] = useState('');

    const handleLogin = () => {
      const user = utilisateurs.find(u => u.login === login);
      if (user) {
        setCurrentUser(user);
        setCurrentView('dashboard');
        showNotification(`Bienvenue ${user.prenompers} ${user.nompers}!`);
      } else {
        showNotification('Login ou mot de passe incorrect', 'error');
      }
    };

    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center p-4">
        <Card title="Connexion" icon={LogIn}>
          <div className="w-80">
            <Input
              label="Login"
              value={login}
              onChange={setLogin}
              placeholder="Entrez votre login"
              required
            />
            <Input
              label="Mot de passe"
              type="password"
              value={motP}
              onChange={setMotP}
              placeholder="Entrez votre mot de passe"
              required
            />
            <Button onClick={handleLogin} className="w-full">
              Se connecter
            </Button>
            <p className="text-xs text-gray-500 mt-4 text-center">
              Demo: Utilisez "sami.b", "leila.t" ou "ali.bs"
            </p>
          </div>
        </Card>
      </div>
    );
  };

  // Gestion des Commandes
  const CommandesView = () => {
    const etatLabels = {
      'EC': 'En Cours',
      'PR': 'Prêt',
      'LI': 'Livré',
      'SO': 'Soldé',
      'AN': 'Annulé',
      'AL': 'Annulé Livraison'
    };

    const openAddModal = () => {
      setFormData({ noclt: '', refart: '', qtecde: '' });
      setModalType('add-commande');
      setShowModal(true);
    };

    const openEditModal = (cmd) => {
      setFormData({ ...cmd });
      setModalType('edit-commande');
      setShowModal(true);
    };

    const handleAddCommande = () => {
      const newCmd = {
        nocde: commandes.length + 1,
        noclt: parseInt(formData.noclt),
        client: 'Client ' + formData.noclt,
        datecde: new Date().toISOString().split('T')[0],
        etatcde: 'EC'
      };
      setCommandes([...commandes, newCmd]);
      setShowModal(false);
      showNotification('Commande ajoutée avec succès');
    };

    const handleEditEtat = () => {
      setCommandes(commandes.map(c => 
        c.nocde === formData.nocde ? { ...c, etatcde: formData.nouvelEtat } : c
      ));
      setShowModal(false);
      showNotification('État de commande modifié');
    };

    const handleAnnuler = (cmd) => {
      // eslint-disable-next-line no-restricted-globals
      if (window.confirm(`Confirmer l'annulation de la commande N°${cmd.nocde}?`)) {
        setCommandes(commandes.map(c => 
          c.nocde === cmd.nocde ? { ...c, etatcde: 'AN' } : c
        ));
        showNotification('Commande annulée');
      }
    };

    return (
      <div>
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">Gestion des Commandes</h1>
          {(currentUser.codeposte === 'P001' || currentUser.codeposte === 'P002') && (
            <Button onClick={openAddModal}>
              <Plus size={18} className="inline mr-2" />
              Nouvelle Commande
            </Button>
          )}
        </div>

        <Card>
          <Table
            columns={['N° Commande', 'Client', 'Date', 'État']}
            data={commandes.map(c => ({
              ...c,
              nocde: `CMD-${c.nocde}`,
              etatcde: etatLabels[c.etatcde]
            }))}
            actions={[
              { icon: Eye, label: 'Voir', onClick: (row) => alert('Détails commande'), color: 'text-blue-600' },
              { icon: Edit, label: 'Modifier état', onClick: openEditModal, color: 'text-green-600' },
              { icon: Trash2, label: 'Annuler', onClick: handleAnnuler, color: 'text-red-600' }
            ]}
          />
        </Card>

        <Modal isOpen={showModal && modalType === 'add-commande'} onClose={() => setShowModal(false)} title="Nouvelle Commande">
          <Input
            label="N° Client"
            type="number"
            value={formData.noclt || ''}
            onChange={(v) => setFormData({ ...formData, noclt: v })}
            required
          />
          <Input
            label="Référence Article"
            value={formData.refart || ''}
            onChange={(v) => setFormData({ ...formData, refart: v })}
            required
          />
          <Input
            label="Quantité"
            type="number"
            value={formData.qtecde || ''}
            onChange={(v) => setFormData({ ...formData, qtecde: v })}
            required
          />
          <div className="flex gap-2 justify-end mt-4">
            <Button variant="secondary" onClick={() => setShowModal(false)}>Annuler</Button>
            <Button onClick={handleAddCommande}>Ajouter</Button>
          </div>
        </Modal>

        <Modal isOpen={showModal && modalType === 'edit-commande'} onClose={() => setShowModal(false)} title="Modifier État">
          <Select
            label="Nouvel État"
            value={formData.nouvelEtat || ''}
            onChange={(v) => setFormData({ ...formData, nouvelEtat: v })}
            options={[
              { value: 'PR', label: 'Prêt' },
              { value: 'LI', label: 'Livré' },
              { value: 'SO', label: 'Soldé' },
              { value: 'AN', label: 'Annulé' }
            ]}
            required
          />
          <div className="flex gap-2 justify-end mt-4">
            <Button variant="secondary" onClick={() => setShowModal(false)}>Annuler</Button>
            <Button onClick={handleEditEtat}>Modifier</Button>
          </div>
        </Modal>
      </div>
    );
  };

  // Gestion des Livraisons
  const LivraisonsView = () => {
    const openAddModal = () => {
      setFormData({ nocde: '', dateliv: '', livreur: '', modepay: 'apres_livraison' });
      setModalType('add-livraison');
      setShowModal(true);
    };

    const handleAddLivraison = () => {
      const newLiv = {
        nocde: parseInt(formData.nocde),
        dateliv: formData.dateliv,
        livreur: parseInt(formData.livreur),
        nomLivreur: utilisateurs.find(u => u.idpers === parseInt(formData.livreur))?.prenompers || '',
        modepay: formData.modepay,
        etatliv: 'EC',
        ville: 'Tunis'
      };
      setLivraisons([...livraisons, newLiv]);
      setShowModal(false);
      showNotification('Livraison ajoutée avec succès');
    };

    const handleSupprimer = (liv) => {
      // eslint-disable-next-line no-restricted-globals
      if (window.confirm(`Confirmer la suppression de la livraison N°${liv.nocde}?`)) {
        setLivraisons(livraisons.filter(l => l.nocde !== liv.nocde));
        showNotification('Livraison supprimée');
      }
    };

    return (
      <div>
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">Gestion des Livraisons</h1>
          {currentUser.codeposte === 'P003' && (
            <Button onClick={openAddModal}>
              <Plus size={18} className="inline mr-2" />
              Nouvelle Livraison
            </Button>
          )}
        </div>

        <Card>
          <Table
            columns={['N° Commande', 'Date Livraison', 'Livreur', 'Ville', 'Mode Paiement', 'État']}
            data={livraisons.map(l => ({
              ...l,
              nocde: `CMD-${l.nocde}`
            }))}
            actions={[
              { icon: Edit, label: 'Modifier', onClick: () => alert('Modifier livraison'), color: 'text-green-600' },
              { icon: Trash2, label: 'Supprimer', onClick: handleSupprimer, color: 'text-red-600' }
            ]}
          />
        </Card>

        <Modal isOpen={showModal && modalType === 'add-livraison'} onClose={() => setShowModal(false)} title="Nouvelle Livraison">
          <Select
            label="Commande"
            value={formData.nocde || ''}
            onChange={(v) => setFormData({ ...formData, nocde: v })}
            options={commandes.filter(c => c.etatcde === 'PR').map(c => ({
              value: c.nocde,
              label: `CMD-${c.nocde} - ${c.client}`
            }))}
            required
          />
          <Input
            label="Date de Livraison"
            type="date"
            value={formData.dateliv || ''}
            onChange={(v) => setFormData({ ...formData, dateliv: v })}
            required
          />
          <Select
            label="Livreur"
            value={formData.livreur || ''}
            onChange={(v) => setFormData({ ...formData, livreur: v })}
            options={utilisateurs.filter(u => u.codeposte === 'P003').map(u => ({
              value: u.idpers,
              label: `${u.prenompers} ${u.nompers}`
            }))}
            required
          />
          <Select
            label="Mode de Paiement"
            value={formData.modepay || 'apres_livraison'}
            onChange={(v) => setFormData({ ...formData, modepay: v })}
            options={[
              { value: 'avant_livraison', label: 'Avant Livraison' },
              { value: 'apres_livraison', label: 'Après Livraison' }
            ]}
            required
          />
          <div className="flex gap-2 justify-end mt-4">
            <Button variant="secondary" onClick={() => setShowModal(false)}>Annuler</Button>
            <Button onClick={handleAddLivraison}>Ajouter</Button>
          </div>
        </Modal>
      </div>
    );
  };

  // Gestion des Utilisateurs
  const UtilisateursView = () => {
    const openAddModal = () => {
      setFormData({ login: '', nompers: '', prenompers: '', codeposte: '', motP: '' });
      setModalType('add-user');
      setShowModal(true);
    };

    const handleAddUser = () => {
      const newUser = {
        idpers: utilisateurs.length + 1,
        ...formData,
        poste: formData.codeposte === 'P001' ? 'Magasinier' : formData.codeposte === 'P002' ? 'Administrateur' : 'ChefLivreur'
      };
      setUtilisateurs([...utilisateurs, newUser]);
      setShowModal(false);
      showNotification('Utilisateur ajouté avec succès');
    };

    return (
      <div>
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">Gestion des Utilisateurs</h1>
          {currentUser.codeposte === 'P002' && (
            <Button onClick={openAddModal}>
              <UserPlus size={18} className="inline mr-2" />
              Nouvel Utilisateur
            </Button>
          )}
        </div>

        <Card>
          <Table
            columns={['ID', 'Login', 'Nom', 'Prénom', 'Poste']}
            data={utilisateurs}
            actions={[
              { icon: Edit, label: 'Modifier', onClick: () => alert('Modifier utilisateur'), color: 'text-green-600' },
              { icon: Key, label: 'Changer mot de passe', onClick: () => alert('Changer mot de passe'), color: 'text-orange-600' },
              { icon: Trash2, label: 'Supprimer', onClick: () => alert('Supprimer utilisateur'), color: 'text-red-600' }
            ]}
          />
        </Card>

        <Modal isOpen={showModal && modalType === 'add-user'} onClose={() => setShowModal(false)} title="Nouvel Utilisateur">
          <Input
            label="Login"
            value={formData.login || ''}
            onChange={(v) => setFormData({ ...formData, login: v })}
            required
          />
          <Input
            label="Mot de passe"
            type="password"
            value={formData.motP || ''}
            onChange={(v) => setFormData({ ...formData, motP: v })}
            required
          />
          <Input
            label="Nom"
            value={formData.nompers || ''}
            onChange={(v) => setFormData({ ...formData, nompers: v })}
            required
          />
          <Input
            label="Prénom"
            value={formData.prenompers || ''}
            onChange={(v) => setFormData({ ...formData, prenompers: v })}
            required
          />
          <Select
            label="Poste"
            value={formData.codeposte || ''}
            onChange={(v) => setFormData({ ...formData, codeposte: v })}
            options={[
              { value: 'P001', label: 'Magasinier' },
              { value: 'P002', label: 'Administrateur' },
              { value: 'P003', label: 'Chef Livreur' }
            ]}
            required
          />
          <div className="flex gap-2 justify-end mt-4">
            <Button variant="secondary" onClick={() => setShowModal(false)}>Annuler</Button>
            <Button onClick={handleAddUser}>Ajouter</Button>
          </div>
        </Modal>
      </div>
    );
  };

  // Schéma de la Base de Données
  const SchemaView = () => {
      packages: [],
      views: [],
      users: [],
      triggers: [],
      sequences: [],
      indexes: []
    });
    const [loading, setLoading] = useState(false);
    const [activeTab, setActiveTab] = useState('packages');

    const fetchSchemaData = async () => {
      setLoading(true);
      try {
        const endpoints = {
          packages: '/api/schema/packages',
          views: '/api/schema/views',
          users: '/api/schema/users',
          triggers: '/api/schema/triggers',
          sequences: '/api/schema/sequences',
          indexes: '/api/schema/indexes'
        };

        const data = {};
        for (const [key, endpoint] of Object.entries(endpoints)) {
          const response = await fetch(endpoint);
          const result = await response.json();
          data[key] = result[key] || [];
        }
        setSchemaData(data);
      } catch (error) {
        console.error('Erreur chargement schéma:', error);
        showNotification('Erreur: Impossible de charger le schéma', 'error');
      }
      setLoading(false);
    };

    const tabConfig = [
      { id: 'packages', label: 'Packages', icon: Code, color: 'bg-purple-100 text-purple-700', count: schemaData.packages.length },
      { id: 'views', label: 'Vues', icon: Eye, color: 'bg-blue-100 text-blue-700', count: schemaData.views.length },
      { id: 'users', label: 'Utilisateurs', icon: Users, color: 'bg-green-100 text-green-700', count: schemaData.users.length },
      { id: 'triggers', label: 'Triggers', icon: Zap, color: 'bg-red-100 text-red-700', count: schemaData.triggers.length },
      { id: 'sequences', label: 'Séquences', icon: List, color: 'bg-orange-100 text-orange-700', count: schemaData.sequences.length },
      { id: 'indexes', label: 'Index', icon: Grid, color: 'bg-indigo-100 text-indigo-700', count: schemaData.indexes.length }
    ];

    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-800">Schéma de la Base de Données</h1>
          <Button onClick={fetchSchemaData} disabled={loading}>
            {loading ? 'Chargement...' : 'Actualiser'}
          </Button>
        </div>

        {/* Onglets */}
        <div className="flex gap-2 overflow-x-auto pb-2">
          {tabConfig.map(tab => {
            const TabIcon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-colors ${
                  activeTab === tab.id
                    ? `${tab.color} shadow-lg`
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                <TabIcon size={18} />
                {tab.label}
                <span className="bg-white bg-opacity-50 px-2 py-1 rounded text-xs font-bold">
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Contenu des onglets */}
        <Card>
          {activeTab === 'packages' && (
            <div>
              <h2 className="text-xl font-bold mb-4 text-purple-700">Packages Oracle</h2>
              {schemaData.packages.length === 0 ? (
                <p className="text-gray-500">Aucun package trouvé</p>
              ) : (
                <div className="space-y-2">
                  {schemaData.packages.map((pkg, idx) => (
                    <div key={idx} className="bg-purple-50 p-4 rounded-lg border-l-4 border-purple-500">
                      <div className="font-bold text-purple-900">{pkg[0]}</div>
                      <div className="text-sm text-purple-700">
                        Type: {pkg[1]} | Status: {pkg[2]} | Créé: {new Date(pkg[3]).toLocaleDateString()}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'views' && (
            <div>
              <h2 className="text-xl font-bold mb-4 text-blue-700">Vues</h2>
              {schemaData.views.length === 0 ? (
                <p className="text-gray-500">Aucune vue trouvée</p>
              ) : (
                <div className="space-y-2">
                  {schemaData.views.map((view, idx) => (
                    <div key={idx} className="bg-blue-50 p-4 rounded-lg border-l-4 border-blue-500">
                      <div className="font-bold text-blue-900">{view[0]}</div>
                      <details className="text-sm text-blue-700 mt-2">
                        <summary className="cursor-pointer font-medium">Voir la définition</summary>
                        <pre className="mt-2 bg-white p-2 rounded text-xs overflow-auto max-h-40">
                          {view[1]}
                        </pre>
                      </details>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'users' && (
            <div>
              <h2 className="text-xl font-bold mb-4 text-green-700">Utilisateurs</h2>
              {schemaData.users.length === 0 ? (
                <p className="text-gray-500">Aucun utilisateur trouvé</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {schemaData.users.map((user, idx) => (
                    <div key={idx} className="bg-green-50 p-4 rounded-lg border-l-4 border-green-500">
                      <div className="font-bold text-green-900">{user[1]} {user[2]}</div>
                      <div className="text-sm text-green-700 space-y-1">
                        <div>Login: <span className="font-mono bg-white px-2 py-1 rounded">{user[3]}</span></div>
                        <div>Poste: <span className="font-bold">{user[5]}</span></div>
                        <div>Embauche: {new Date(user[4]).toLocaleDateString()}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'triggers' && (
            <div>
              <h2 className="text-xl font-bold mb-4 text-red-700">Triggers</h2>
              {schemaData.triggers.length === 0 ? (
                <p className="text-gray-500">Aucun trigger trouvé</p>
              ) : (
                <div className="space-y-2">
                  {schemaData.triggers.map((trigger, idx) => (
                    <div key={idx} className="bg-red-50 p-4 rounded-lg border-l-4 border-red-500">
                      <div className="font-bold text-red-900">{trigger[0]}</div>
                      <div className="text-sm text-red-700">
                        Type: {trigger[1]} | Événement: {trigger[2]} | Table: {trigger[3]} | Status: {trigger[4]}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'sequences' && (
            <div>
              <h2 className="text-xl font-bold mb-4 text-orange-700">Séquences</h2>
              {schemaData.sequences.length === 0 ? (
                <p className="text-gray-500">Aucune séquence trouvée</p>
              ) : (
                <div className="space-y-2">
                  {schemaData.sequences.map((seq, idx) => (
                    <div key={idx} className="bg-orange-50 p-4 rounded-lg border-l-4 border-orange-500">
                      <div className="font-bold text-orange-900">{seq[0]}</div>
                      <div className="text-sm text-orange-700">
                        Min: {seq[1]} | Max: {seq[2]} | Increment: {seq[3]} | Dernière: {seq[4]}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'indexes' && (
            <div>
              <h2 className="text-xl font-bold mb-4 text-indigo-700">Index</h2>
              {schemaData.indexes.length === 0 ? (
                <p className="text-gray-500">Aucun index trouvé</p>
              ) : (
                <div className="space-y-2">
                  {schemaData.indexes.map((idx_item, idx) => (
                    <div key={idx} className="bg-indigo-50 p-4 rounded-lg border-l-4 border-indigo-500">
                      <div className="font-bold text-indigo-900">{idx_item[0]}</div>
                      <div className="text-sm text-indigo-700">
                        Table: {idx_item[1]} | Colonne: {idx_item[2]} | Type: {idx_item[3]} | Unique: {idx_item[4]}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </Card>
      </div>
    );
  };

  // Gestion des Articles
  const ArticlesView = () => {
    return (
      <div>
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">Gestion des Articles</h1>
          <Button>
            <Plus size={18} className="inline mr-2" />
            Nouvel Article
          </Button>
        </div>

        <Card>
          <Table
            columns={['Référence', 'Désignation', 'Prix Achat', 'Prix Vente', 'Catégorie', 'Stock']}
            data={articles.map(a => ({
              ...a,
              prixA: `${a.prixA.toFixed(2)} TND`,
              prixV: `${a.prixV.toFixed(2)} TND`
            }))}
            actions={[
              { icon: Edit, label: 'Modifier', onClick: () => alert('Modifier article'), color: 'text-green-600' },
              { icon: Trash2, label: 'Supprimer', onClick: () => alert('Supprimer article'), color: 'text-red-600' }
            ]}
          />
        </Card>
      </div>
    );
  };

  // Dashboard
  const Dashboard = () => {
    const stats = [
      { label: 'Commandes en cours', value: commandes.filter(c => c.etatcde === 'EC').length, icon: ShoppingCart, color: 'bg-blue-500' },
      { label: 'Livraisons du jour', value: livraisons.filter(l => l.dateliv === new Date().toISOString().split('T')[0]).length, icon: Truck, color: 'bg-green-500' },
      { label: 'Utilisateurs actifs', value: utilisateurs.length, icon: Users, color: 'bg-purple-500' },
      { label: 'Articles en stock', value: articles.reduce((sum, a) => sum + a.qtestk, 0), icon: Package, color: 'bg-orange-500' }
    ];

    return (
      <div>
        <h1 className="text-2xl font-bold mb-6">Tableau de Bord</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {stats.map((stat, idx) => (
            <div key={idx} className={`${stat.color} text-white rounded-lg p-6 shadow-lg`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm opacity-90">{stat.label}</p>
                  <p className="text-3xl font-bold mt-2">{stat.value}</p>
                </div>
                <stat.icon size={40} className="opacity-80" />
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card title="Dernières Commandes" icon={ShoppingCart}>
            <div className="space-y-3">
              {commandes.slice(0, 5).map(cmd => (
                <div key={cmd.nocde} className="flex justify-between items-center p-3 bg-gray-50 rounded">
                  <div>
                    <p className="font-semibold">CMD-{cmd.nocde}</p>
                    <p className="text-sm text-gray-600">{cmd.client}</p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    cmd.etatcde === 'EC' ? 'bg-yellow-100 text-yellow-800' :
                    cmd.etatcde === 'PR' ? 'bg-blue-100 text-blue-800' :
                    cmd.etatcde === 'LI' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                  }`}>
                    {cmd.etatcde}
                  </span>
                </div>
              ))}
            </div>
          </Card>

          <Card title="Livraisons en cours" icon={Truck}>
            <div className="space-y-3">
              {livraisons.filter(l => l.etatliv === 'EC').map(liv => (
                <div key={liv.nocde} className="flex justify-between items-center p-3 bg-gray-50 rounded">
                  <div>
                    <p className="font-semibold">CMD-{liv.nocde}</p>
                    <p className="text-sm text-gray-600">{liv.nomLivreur} - {liv.ville}</p>
                  </div>
                  <span className="text-sm text-gray-600">{liv.dateliv}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    );
  };

  // Schéma de la Base de Données
  const SchemaView = () => {
    const [packages, setPackages] = useState([]);
    const [triggers, setTriggers] = useState([]);
    const [views, setViews] = useState([]);
    const [users, setUsers] = useState([]);
    const [activeTab, setActiveTab] = useState('schema');
    const [loading, setLoading] = useState(false);

    React.useEffect(() => {
      loadSchemaData();
    }, []);

    const loadSchemaData = async () => {
      setLoading(true);
      try {
        const [schemaRes, packagesRes, triggersRes, viewsRes, usersRes] = await Promise.all([
          fetch('/api/db/schema'),
          fetch('/api/db/packages'),
          fetch('/api/db/triggers'),
          fetch('/api/db/views'),
          fetch('/api/db/users')
        ]);

        if (schemaRes.ok) setSchemaData(await schemaRes.json());
        if (packagesRes.ok) setPackages(await packagesRes.json());
        if (triggersRes.ok) setTriggers(await triggersRes.json());
        if (viewsRes.ok) setViews(await viewsRes.json());
        if (usersRes.ok) setUsers(await usersRes.json());
      } catch (err) {
        showNotification('Erreur chargement schéma: ' + err.message, 'error');
      } finally {
        setLoading(false);
      }
    };

    return (
      <div>
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">Schéma de la Base de Données</h1>
          <Button onClick={loadSchemaData}>Actualiser</Button>
        </div>

        <div className="flex gap-2 mb-6">
          {['schema', 'packages', 'triggers', 'views', 'users'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-lg font-medium ${
                activeTab === tab
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        {loading ? (
          <Card><p className="text-center">Chargement...</p></Card>
        ) : (
          <>
            {activeTab === 'schema' && schemaData && (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <Card>
                  <div className="text-center">
                    <p className="text-3xl font-bold text-blue-600">{schemaData.totalTables}</p>
                    <p className="text-gray-600">Tables</p>
                  </div>
                </Card>
                <Card>
                  <div className="text-center">
                    <p className="text-3xl font-bold text-green-600">{schemaData.packages.length}</p>
                    <p className="text-gray-600">Packages</p>
                  </div>
                </Card>
                <Card>
                  <div className="text-center">
                    <p className="text-3xl font-bold text-purple-600">{schemaData.views.length}</p>
                    <p className="text-gray-600">Vues</p>
                  </div>
                </Card>
                <Card>
                  <div className="text-center">
                    <p className="text-3xl font-bold text-orange-600">{schemaData.triggers.length}</p>
                    <p className="text-gray-600">Triggers</p>
                  </div>
                </Card>
              </div>
            )}

            {activeTab === 'packages' && (
              <Card title="Packages Oracle">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-100">
                      <tr>
                        <th className="px-4 py-2 text-left">Nom</th>
                        <th className="px-4 py-2 text-left">Type</th>
                        <th className="px-4 py-2 text-left">Statut</th>
                        <th className="px-4 py-2 text-left">Créé</th>
                      </tr>
                    </thead>
                    <tbody>
                      {packages.map((pkg, idx) => (
                        <tr key={idx} className="border-b hover:bg-gray-50">
                          <td className="px-4 py-2 font-medium">{pkg.name}</td>
                          <td className="px-4 py-2">{pkg.type}</td>
                          <td className="px-4 py-2">
                            <span className={`px-2 py-1 rounded text-xs font-semibold ${
                              pkg.status === 'VALID' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                            }`}>
                              {pkg.status}
                            </span>
                          </td>
                          <td className="px-4 py-2 text-xs text-gray-600">{pkg.created}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            )}

            {activeTab === 'triggers' && (
              <Card title="Triggers Oracle">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-100">
                      <tr>
                        <th className="px-4 py-2 text-left">Nom</th>
                        <th className="px-4 py-2 text-left">Table</th>
                        <th className="px-4 py-2 text-left">Type</th>
                        <th className="px-4 py-2 text-left">Événement</th>
                        <th className="px-4 py-2 text-left">Statut</th>
                      </tr>
                    </thead>
                    <tbody>
                      {triggers.map((trigger, idx) => (
                        <tr key={idx} className="border-b hover:bg-gray-50">
                          <td className="px-4 py-2 font-medium">{trigger.name}</td>
                          <td className="px-4 py-2">{trigger.table}</td>
                          <td className="px-4 py-2">{trigger.type}</td>
                          <td className="px-4 py-2">{trigger.event}</td>
                          <td className="px-4 py-2">
                            <span className={`px-2 py-1 rounded text-xs font-semibold ${
                              trigger.status === 'ENABLED' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                            }`}>
                              {trigger.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            )}

            {activeTab === 'views' && (
              <Card title="Vues Oracle">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-100">
                      <tr>
                        <th className="px-4 py-2 text-left">Nom</th>
                        <th className="px-4 py-2 text-left">Créée</th>
                      </tr>
                    </thead>
                    <tbody>
                      {views.map((view, idx) => (
                        <tr key={idx} className="border-b hover:bg-gray-50">
                          <td className="px-4 py-2 font-medium">{view.name}</td>
                          <td className="px-4 py-2 text-xs text-gray-600">{view.created}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            )}

            {activeTab === 'users' && (
              <Card title="Utilisateurs">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-100">
                      <tr>
                        <th className="px-4 py-2 text-left">Identifiant</th>
                        <th className="px-4 py-2 text-left">Nom</th>
                        <th className="px-4 py-2 text-left">Poste</th>
                        <th className="px-4 py-2 text-left">Date d'embauche</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((user, idx) => (
                        <tr key={idx} className="border-b hover:bg-gray-50">
                          <td className="px-4 py-2 font-medium">{user.username}</td>
                          <td className="px-4 py-2">{user.nom}</td>
                          <td className="px-4 py-2">{user.poste}</td>
                          <td className="px-4 py-2 text-xs text-gray-600">{user.date_embauche}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            )}
          </>
        )}
      </div>
    );
  };

  // Navigation
  const Navbar = () => {
    const menuItems = [
      { id: 'dashboard', label: 'Tableau de Bord', icon: Database, roles: ['P001', 'P002', 'P003'] },
      { id: 'commandes', label: 'Commandes', icon: ShoppingCart, roles: ['P001', 'P002'] },
      { id: 'livraisons', label: 'Livraisons', icon: Truck, roles: ['P002', 'P003'] },
      { id: 'articles', label: 'Articles', icon: Package, roles: ['P001', 'P002'] },
      { id: 'utilisateurs', label: 'Utilisateurs', icon: Users, roles: ['P002'] },
      { id: 'schema', label: 'Schéma BD', icon: Database, roles: ['P002'] }
    ];

    const visibleItems = menuItems.filter(item => item.roles.includes(currentUser.codeposte));

    return (
      <nav className="bg-white shadow-lg mb-6">
        <div className="px-6 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-8">
              <h1 className="text-xl font-bold text-blue-600">SGBD Livraisons</h1>
              <div className="flex gap-4">
                {visibleItems.map(item => (
                  <button
                    key={item.id}
                    onClick={() => setCurrentView(item.id)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                      currentView === item.id
                        ? 'bg-blue-600 text-white'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    <item.icon size={18} />
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm font-semibold">{currentUser.prenompers} {currentUser.nompers}</p>
                <p className="text-xs text-gray-600">{currentUser.poste}</p>
              </div>
              <Button variant="danger" onClick={() => {
                setCurrentUser(null);
                setCurrentView('login');
                showNotification('Déconnexion réussie');
              }}>
                Déconnexion
              </Button>
            </div>
          </div>
        </div>
      </nav>
    );
  };

  // Notification
  const Notification = () => {
    if (!notification) return null;
    
    return (
      <div className={`fixed top-4 right-4 px-6 py-4 rounded-lg shadow-lg z-50 ${
        notification.type === 'success' ? 'bg-green-500' : 'bg-red-500'
      } text-white`}>
        {notification.message}
      </div>
    );
  };

  // Rendu principal
  if (!currentUser) {
    return <LoginView />;
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <Notification />
      <Navbar />
      <div className="container mx-auto px-6 py-6">
        {currentView === 'dashboard' && <Dashboard />}
        {currentView === 'commandes' && <CommandesView />}
        {currentView === 'livraisons' && <LivraisonsView />}
        {currentView === 'utilisateurs' && <UtilisateursView />}
        {currentView === 'articles' && <ArticlesView />}
        {currentView === 'schema' && <SchemaView />}
      </div>
    </div>
  );
};

export default DeliveryManagementApp;
