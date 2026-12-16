const EcoChain = artifacts.require("EcoChain");

contract("EcoChain", (accounts) => {
  const [admin, center, user, outsider] = accounts;
  let eco;

  beforeEach(async () => {
    eco = await EcoChain.new({ from: admin });
  });

  it("permet a un utilisateur de s'inscrire", async () => {
    await eco.registerUser({ from: user });
    assert.equal(await eco.isRegistered(user), true);
  });

  it("refuse l'inscription en double", async () => {
    await eco.registerUser({ from: user });
    try {
      await eco.registerUser({ from: user });
      assert.fail("La deuxieme inscription aurait du echouer");
    } catch (error) {
      assert(error.message.includes("revert"));
    }
  });

  it("permet a l'administrateur d'autoriser un centre", async () => {
    await eco.authorizeCenter(center, true, { from: admin });
    assert.equal(await eco.authorizedCenters(center), true);
  });

  it("attribue 20 points pour 2 kg de plastique de bonne qualite", async () => {
    await eco.registerUser({ from: user });
    await eco.authorizeCenter(center, true, { from: admin });
    await eco.recordRecycling(user, 0, 2000, 0, { from: center });
    assert.equal((await eco.getPoints(user)).toString(), "20");
  });

  it("applique 50% pour une qualite moyenne", async () => {
    await eco.registerUser({ from: user });
    await eco.authorizeCenter(center, true, { from: admin });
    await eco.recordRecycling(user, 0, 2000, 1, { from: center });
    assert.equal((await eco.getPoints(user)).toString(), "10");
  });

  it("refuse un centre non autorise", async () => {
    await eco.registerUser({ from: user });
    try {
      await eco.recordRecycling(user, 0, 1000, 0, { from: outsider });
      assert.fail("Le centre non autorise aurait du etre refuse");
    } catch (error) {
      assert(error.message.includes("revert"));
    }
  });

  it("permet a l'utilisateur d'echanger ses points", async () => {
    await eco.registerUser({ from: user });
    await eco.authorizeCenter(center, true, { from: admin });
    await eco.recordRecycling(user, 0, 2000, 0, { from: center });
    await eco.redeemPoints(5, { from: user });
    assert.equal((await eco.getPoints(user)).toString(), "15");
  });
});
