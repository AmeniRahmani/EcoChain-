/* EcoChain frontend - connexion MetaMask et appels au Smart Contract. */
let web3;
let contract;
let currentAccount;
let contractAddress;

const wasteNames = ["Plastique", "Papier", "Verre", "Métal"];
const qualityNames = ["Bonne", "Moyenne", "Mauvaise"];
const $ = (id) => document.getElementById(id);

function showMessage(message, isError = false) {
  $("message").textContent = message;
  $("message").style.color = isError ? "#b42318" : "#176445";
}

async function loadContract() {
  // Truffle genere l'ABI et l'adresse apres `truffle migrate`.
  const response = await fetch("/build/contracts/EcoChain.json");
  if (!response.ok) throw new Error("Contrat introuvable. Lancez d'abord npm run setup.");
  const artifact = await response.json();
  const networkId = await web3.eth.net.getId();
  const deployment = artifact.networks[networkId];
  if (!deployment) throw new Error("Contrat non déployé sur ce réseau. Vérifiez Ganache puis relancez npm run setup.");
  contractAddress = deployment.address;
  contract = new web3.eth.Contract(artifact.abi, contractAddress);
}

async function connectWallet() {
  try {
    if (!window.ethereum) throw new Error("MetaMask n'est pas détecté. Installez/activez l'extension.");
    const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
    currentAccount = accounts[0];
    web3 = new Web3(window.ethereum);
    await loadContract();
    $("walletStatus").textContent = `Connecté : ${currentAccount.slice(0, 8)}...${currentAccount.slice(-6)}`;
    ["registerButton", "redeemButton", "recordButton", "refreshButton"].forEach(id => $(id).disabled = false);
    await refreshDashboard();
    showMessage("Wallet connecté et contrat chargé.");
  } catch (error) { showMessage(error.message, true); }
}

async function refreshDashboard() {
  if (!contract || !currentAccount) return;
  const balance = await contract.methods.getPoints(currentAccount).call();
  $("balance").textContent = balance;
  const history = await contract.methods.getHistory(currentAccount).call();
  const body = $("historyBody");
  body.innerHTML = "";
  if (!history.length) {
    body.innerHTML = '<tr><td colspan="5" class="muted">Aucune opération pour le moment.</td></tr>';
    return;
  }
  history.slice().reverse().forEach(item => {
    const row = document.createElement("tr");
    const date = new Date(Number(item.timestamp) * 1000).toLocaleString("fr-FR");
    [wasteNames[Number(item.wasteType)], `${Number(item.weightGrams)} g`,
      qualityNames[Number(item.quality)], item.pointsAwarded, date].forEach(value => {
      const cell = document.createElement("td");
      cell.textContent = value;
      row.appendChild(cell);
    });
    body.appendChild(row);
  });
}

async function registerUser() {
  try {
    await contract.methods.registerUser().send({ from: currentAccount });
    showMessage("Inscription réussie !");
    await refreshDashboard();
  } catch (e) { showMessage(e.message, true); }
}

async function redeemPoints() {
  try {
    const amount = $("redeemAmount").value;
    if (!amount || Number(amount) <= 0) throw new Error("Saisissez un nombre de points positif.");
    await contract.methods.redeemPoints(amount).send({ from: currentAccount });
    showMessage("Échange effectué. Votre solde a été mis à jour.");
    await refreshDashboard();
  } catch (e) { showMessage(e.message, true); }
}

async function recordRecycling() {
  try {
    const beneficiary = $("beneficiary").value.trim();
    const weight = $("weight").value;
    if (!web3.utils.isAddress(beneficiary)) throw new Error("Adresse bénéficiaire invalide.");
    if (!weight || Number(weight) <= 0) throw new Error("Le poids doit être supérieur à zéro.");
    await contract.methods.recordRecycling(
      beneficiary, $("wasteType").value, weight, $("quality").value
    ).send({ from: currentAccount });
    showMessage("Opération de recyclage enregistrée sur la blockchain.");
    if (beneficiary.toLowerCase() === currentAccount.toLowerCase()) await refreshDashboard();
  } catch (e) { showMessage(e.message, true); }
}

$("connectButton").addEventListener("click", connectWallet);
$("registerButton").addEventListener("click", registerUser);
$("redeemButton").addEventListener("click", redeemPoints);
$("recordButton").addEventListener("click", recordRecycling);
$("refreshButton").addEventListener("click", () => refreshDashboard().catch(e => showMessage(e.message, true)));

if (window.ethereum) {
  window.ethereum.on("accountsChanged", () => window.location.reload());
  window.ethereum.on("chainChanged", () => window.location.reload());
}
