# EcoChain — DApp de récompense du recyclage

Projet académique Blockchain réalisé en binôme avec Solidity, Truffle, Ganache, MetaMask, Web3.js et Node.js.

## 1. Fonctionnement

1. Un utilisateur connecte MetaMask et s'inscrit.
2. L'administrateur du contrat autorise l'adresse d'un centre de collecte.
3. Le responsable du centre se connecte avec le compte autorisé et enregistre le type de déchet, le poids en grammes et la qualité.
4. Le contrat calcule les points et les ajoute au solde de l'utilisateur.
5. L'utilisateur consulte son solde et son historique, puis peut échanger des points.

Les points sont des unités internes au contrat. Ce ne sont ni des ETH ni un token transférable.

## 2. Barème

| Déchet | Points par kg |
|---|---:|
| Plastique | 10 |
| Papier | 5 |
| Verre | 8 |
| Métal | 15 |

| Qualité | Coefficient |
|---|---:|
| Bonne | 100 % |
| Moyenne | 50 % |
| Mauvaise | 0 % |

Le poids est enregistré en grammes. Exemple : 2 000 g de plastique de bonne qualité = 20 points.

## 3. Prérequis

- Node.js et npm installés.
- Ganache Desktop installé.
- MetaMask installé dans le navigateur.
- Truffle 5.11.5 sera installé localement avec les dépendances du projet.

## 4. Installation et lancement (Windows)

### Étape A — Ouvrir Ganache

1. Lancez Ganache Desktop.
2. Choisissez **Quickstart** (Ethereum).
3. Vérifiez que le RPC Server est `http://127.0.0.1:7545`.
4. Vérifiez le Chain ID affiché. La configuration standard de ce projet utilise généralement `1337`.

Laissez Ganache ouvert pendant tout le travail.

### Étape B — Installer les dépendances

Ouvrez PowerShell dans le dossier EcoChain :

```powershell
npm install
```

### Étape C — Compiler et déployer

```powershell
npm run setup
```

Cette commande compile les contrats et les déploie sur Ganache. À refaire si vous redémarrez Ganache avec une nouvelle blockchain ou si vous modifiez le contrat.

### Étape D — Démarrer le site

Dans un deuxième terminal, toujours dans EcoChain :

```powershell
npm start
```

Ouvrez l'adresse affichée par lite-server, généralement `http://localhost:3000`.

### Étape E — Configurer MetaMask

Dans MetaMask, ajoutez un réseau local :

- Nom : EcoChain Ganache
- URL RPC : `http://127.0.0.1:7545`
- Chain ID : `1337` (confirmez la valeur dans Ganache)
- Symbole : ETH

Pour les tests, importez dans MetaMask un compte de test fourni par Ganache. **N'utilisez jamais votre vrai wallet ni une vraie clé privée.** Ne partagez jamais une clé privée ou une phrase de récupération.

## 5. Autoriser un centre (première configuration)

Le premier compte Ganache est normalement le déployeur et donc l'administrateur du contrat. Pour autoriser un centre, ouvrez une console :

```powershell
truffle console --network development
```

Dans la console Truffle, remplacez l'adresse ci-dessous par l'adresse d'un autre compte Ganache :

```javascript
const accounts = await web3.eth.getAccounts()
const instance = await EcoChain.deployed()
await instance.authorizeCenter(accounts[1], true, {from: accounts[0]})
```

Le compte `accounts[1]` peut ensuite se connecter à MetaMask et enregistrer les opérations. Un utilisateur doit d'abord s'inscrire avec son propre compte.

Pour fermer la console :

```javascript
.exit
```

## 6. Tests

Avec Ganache démarré :

```powershell
npm test
```

Les tests couvrent l'inscription, l'autorisation d'un centre, le calcul des points, les permissions et l'échange.

## 7. Répartition équitable du travail en binôme

La répartition est organisée par lots fonctionnels. Chaque membre réalise du Smart Contract, des tests, du frontend et de la documentation/intégration.

| Lot | Membre A | Membre B |
|---|---|---|
| Smart Contract | Inscription, rôles admin/centre, événements | Calcul des points, historique, échange |
| Tests | Tests inscription, autorisation, accès interdit | Tests calcul, historique, échange, cas limites |
| Frontend | Connexion MetaMask, inscription, affichage du solde | Formulaire de collecte, historique, échange |
| Qualité & livraison | Relecture sécurité, tests d'intégration | UI responsive, tests d'intégration |
| Présentation | Architecture, blockchain, rôles et permissions | Démonstration, calcul des points, limites et bilan |

### Méthode de travail conseillée

- Créez un dépôt GitHub privé et invitez votre binôme.
- Travaillez chacun sur une branche : `feature/membre-a` et `feature/membre-b`.
- Faites des commits réguliers et des Pull Requests vers `main`.
- Les deux membres doivent relire et tester le travail de l'autre.
- Faites ensemble la démonstration finale et soyez capables d'expliquer toutes les parties.

Cette répartition est une base : échangez les tâches si l'un des lots devient nettement plus lourd.

## 8. Structure du projet

```text
EcoChain/
├── contracts/
│   ├── EcoChain.sol
│   └── Migrations.sol
├── migrations/
│   ├── 1_initial_migration.js
│   └── 2_deploy_ecochain.js
├── test/
│   └── ecochain.test.js
├── src/
│   ├── app.js
│   └── style.css
├── index.html
├── package.json
├── truffle-config.js
└── README.md
```

## 9. Limites à expliquer dans le rapport

- La blockchain garantit l'intégrité des opérations enregistrées, mais elle ne peut pas vérifier physiquement le poids ou la qualité des déchets.
- Le responsable du centre reste chargé de contrôler les déchets avant la saisie.
- Ganache est une blockchain locale de développement ; ce prototype n'est pas déployé sur un réseau public.
- L'échange de points est simulé : le contrat déduit les points, mais ne livre pas automatiquement une récompense physique.

## 10. Dépannage rapide

- **Contrat introuvable dans le site** : exécutez `npm run setup` après avoir démarré Ganache.
- **Could not connect to your Ethereum client** : vérifiez que Ganache est ouvert et utilise le port `7545`.
- **Wrong network / contrat non déployé** : vérifiez le Chain ID dans Ganache et sélectionnez le même réseau dans MetaMask.
- **Centre non autorisé** : l'administrateur doit appeler `authorizeCenter(adresse, true)`.
- **Utilisateur non inscrit** : connectez le wallet de l'utilisateur et cliquez sur « S'inscrire ».
- **Solidity compiler download error** : vérifiez votre connexion Internet lors de la première compilation.
