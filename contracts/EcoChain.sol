// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * EcoChain: attribution de points internes pour les operations de recyclage.
 * Les poids sont exprimes en grammes afin d'eviter les nombres decimaux.
 */
contract EcoChain {
    address public owner;

    // 0 Plastique, 1 Papier, 2 Verre, 3 Metal
    // Points attribues par kilogramme avant application de la qualite.
    uint256[4] private pointsPerKg;

    // 0 Bonne (100%), 1 Moyenne (50%), 2 Mauvaise (0%)
    uint256[3] private qualityPercent;

    mapping(address => bool) public isRegistered;
    mapping(address => bool) public authorizedCenters;
    mapping(address => uint256) private balances;

    struct RecyclingOperation {
        uint8 wasteType;
        uint256 weightGrams;
        uint8 quality;
        uint256 pointsAwarded;
        uint256 timestamp;
        address center;
    }

    mapping(address => RecyclingOperation[]) private histories;

    event UserRegistered(address indexed user);
    event CenterAuthorizationChanged(address indexed center, bool authorized);
    event RecyclingRecorded(
        address indexed user,
        address indexed center,
        uint8 wasteType,
        uint256 weightGrams,
        uint8 quality,
        uint256 pointsAwarded
    );
    event PointsRedeemed(address indexed user, uint256 points);

    modifier onlyOwner() {
        require(msg.sender == owner, "Acces reserve a l'administrateur");
        _;
    }

    modifier onlyAuthorizedCenter() {
        require(authorizedCenters[msg.sender], "Centre non autorise");
        _;
    }

    constructor() {
        owner = msg.sender;
        pointsPerKg[0] = 10;
        pointsPerKg[1] = 5;
        pointsPerKg[2] = 8;
        pointsPerKg[3] = 15;

        qualityPercent[0] = 100;
        qualityPercent[1] = 50;
        qualityPercent[2] = 0;
    }

    function registerUser() external {
        require(!isRegistered[msg.sender], "Utilisateur deja inscrit");
        isRegistered[msg.sender] = true;
        emit UserRegistered(msg.sender);
    }

    function authorizeCenter(address center, bool authorized) external onlyOwner {
        require(center != address(0), "Adresse invalide");
        authorizedCenters[center] = authorized;
        emit CenterAuthorizationChanged(center, authorized);
    }

    function recordRecycling(
        address user,
        uint8 wasteType,
        uint256 weightGrams,
        uint8 quality
    ) external onlyAuthorizedCenter {
        require(isRegistered[user], "Utilisateur non inscrit");
        require(wasteType < 4, "Type de dechet invalide");
        require(quality < 3, "Qualite invalide");
        require(weightGrams > 0, "Poids doit etre positif");

        // points = poids(g) * points/kg * coefficient / (100 * 1000)
        uint256 points = (weightGrams * pointsPerKg[wasteType] * qualityPercent[quality]) / 100000;

        balances[user] += points;
        histories[user].push(RecyclingOperation({
            wasteType: wasteType,
            weightGrams: weightGrams,
            quality: quality,
            pointsAwarded: points,
            timestamp: block.timestamp,
            center: msg.sender
        }));

        emit RecyclingRecorded(user, msg.sender, wasteType, weightGrams, quality, points);
    }

    function getPoints(address user) external view returns (uint256) {
        return balances[user];
    }

    function getHistory(address user) external view returns (RecyclingOperation[] memory) {
        return histories[user];
    }

    function redeemPoints(uint256 points) external {
        require(isRegistered[msg.sender], "Utilisateur non inscrit");
        require(points > 0, "Nombre de points invalide");
        require(balances[msg.sender] >= points, "Solde insuffisant");
        balances[msg.sender] -= points;
        emit PointsRedeemed(msg.sender, points);
    }

    function getRules() external view returns (uint256[4] memory, uint256[3] memory) {
        return (pointsPerKg, qualityPercent);
    }
}
