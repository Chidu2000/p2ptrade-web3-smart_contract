import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { network } from "hardhat";
import { getAddress, zeroAddress } from "viem";

describe("MansaTrade", async function () {
  const { viem } = await network.connect();

  it("creates an offer and tracks it for the seller", async function () {
    const [deployer, firDiv, secDiv, seller] = await viem.getWalletClients();
    const trade = await viem.deployContract("MansaTrade", [
      firDiv.account.address,
      secDiv.account.address,
    ]);

    const sellerTrade = await viem.getContractAt(
      "MansaTrade",
      trade.address,
      { client: { wallet: seller } },
    );

    await sellerTrade.write.createOffer([
      zeroAddress,
      "USD",
      "1.00",
      "Bank Transfer",
      "seller-public-key",
      "Release after payment confirmation",
      30,
      true,
      1_000n,
      100n,
      500n,
    ]);

    const offer = await trade.read.getOfferByIndex([0n]);
    const offerIndexes = await trade.read.getOfferIndexesOfUser([
      seller.account.address,
    ]);
    const user = await trade.read.getUser([seller.account.address]);

    assert.equal(getAddress(await trade.read.owner()), getAddress(deployer.account.address));
    assert.equal(getAddress(await trade.read.fir_div()), getAddress(firDiv.account.address));
    assert.equal(getAddress(await trade.read.sec_div()), getAddress(secDiv.account.address));

    assert.equal(getAddress(offer.owner), getAddress(seller.account.address));
    assert.equal(getAddress(offer.token_address), getAddress(zeroAddress));
    assert.equal(offer.fiat, "USD");
    assert.equal(offer.rate, "1.00");
    assert.equal(offer.payment_options, "Bank Transfer");
    assert.equal(offer.public_key, "seller-public-key");
    assert.equal(offer.offer_terms, "Release after payment confirmation");
    assert.equal(offer.time_limit, 30);
    assert.equal(offer.eth, true);
    assert.equal(offer.status, true);
    assert.equal(offer.offer_index, 0n);
    assert.equal(offer.token_amount, 1_000n);
    assert.equal(offer.min_limit, 100n);
    assert.equal(offer.max_limit, 500n);
    assert.equal(offer.bought, 0n);
    assert.ok(offer.created_at > 0n);

    assert.deepEqual(offerIndexes, [0n]);
    assert.equal(getAddress(user.user_address), getAddress(seller.account.address));
    assert.equal(user.verified, false);
    assert.deepEqual(user.offer_indexes, [0n]);
    assert.deepEqual(user.order_indexes, []);
  });
});
