/**
 * @jest-environment node
 */
/* global globalThis */
import { webcrypto } from "crypto";
import { toHex, fromHex } from "./hex";
import { deriveKeys, newSalt } from "./keys";
import { createAccount, deriveLoginKeys, unlockAccount } from "./account";
import {
  startConversation,
  acceptConversation,
  openConversation,
  encryptMessage,
  decryptMessage,
} from "./conversation";

// Jest's Node environment does not always expose WebCrypto as a global.
if (!globalThis.crypto?.subtle) {
  Object.defineProperty(globalThis, "crypto", { value: webcrypto, configurable: true });
}

// PBKDF2 with 600,000 rounds takes a moment per call.
jest.setTimeout(60000);

// Flip the last hex digit, i.e. change one bit of the data.
const tamper = (hex) => hex.slice(0, -1) + (hex.endsWith("0") ? "1" : "0");

describe("hex", () => {
  test("round-trips bytes", () => {
    const bytes = Uint8Array.from([0, 1, 15, 16, 255]);
    expect(toHex(bytes)).toBe("00010f10ff");
    expect(Array.from(fromHex("00010f10ff"))).toEqual(Array.from(bytes));
  });

  test("rejects invalid hex", () => {
    expect(() => fromHex("abc")).toThrow();
    expect(() => fromHex("zz")).toThrow();
    expect(() => fromHex(null)).toThrow();
  });
});

describe("key derivation", () => {
  test("same password and salt give the same login key; anything else does not", async () => {
    const salt = newSalt();
    const a = await deriveKeys("Correct horse 1", salt);
    const b = await deriveKeys("Correct horse 1", salt);
    const c = await deriveKeys("Correct horse 2", salt);
    expect(a.loginKey).toMatch(/^[0-9a-f]{64}$/);
    expect(a.loginKey).toBe(b.loginKey);
    expect(a.loginKey).not.toBe(c.loginKey);
    expect((await deriveLoginKeys("Correct horse 1", toHex(salt))).loginKey).toBe(a.loginKey);
  });

  test("the unlock key cannot be exported", async () => {
    const { unlockKey } = await deriveKeys("Correct horse 1", newSalt());
    expect(unlockKey.extractable).toBe(false);
    await expect(webcrypto.subtle.exportKey("raw", unlockKey)).rejects.toThrow();
  });
});

describe("accounts and conversations", () => {
  let aliceAccount, bobAccount, alice, bob;

  beforeAll(async () => {
    aliceAccount = await createAccount("Alice", "Alice password 1");
    bobAccount = await createAccount("bob_2", "Bob password 2");
    alice = await unlockAccount("Alice password 1", aliceAccount);
    bob = await unlockAccount("Bob password 2", bobAccount);
  });

  test("registration payload has the expected sizes", () => {
    expect(aliceAccount.salt).toMatch(/^[0-9a-f]{32}$/);
    expect(aliceAccount.loginKey).toMatch(/^[0-9a-f]{64}$/);
    expect(aliceAccount.publicKey).toMatch(/^[0-9a-f]{2368}$/);
    expect(aliceAccount.lockedSk).toMatch(/^[0-9a-f]{4832}$/);
    expect(aliceAccount.skIv).toMatch(/^[0-9a-f]{24}$/);
    expect(aliceAccount).not.toHaveProperty("password");
  });

  test("the right password unlocks the secret key", () => {
    expect(alice.secretKey).toHaveLength(2400);
    expect(alice.username).toBe("Alice");
  });

  test("a wrong password does not", async () => {
    await expect(unlockAccount("Alice password 2", aliceAccount)).rejects.toThrow();
  });

  test("a locked key handed back for a different user does not open", async () => {
    await expect(unlockAccount("Alice password 1", { ...aliceAccount, username: "Mallory" })).rejects.toThrow();
  });

  test("tampered locked key does not open", async () => {
    await expect(
      unlockAccount("Alice password 1", { ...aliceAccount, lockedSk: tamper(aliceAccount.lockedSk) })
    ).rejects.toThrow();
  });

  test("both sides derive the same conversation key and can talk", async () => {
    const started = await startConversation(alice, "bob_2", bobAccount.publicKey);
    expect(started.encapsulation).toMatch(/^[0-9a-f]{2176}$/);
    expect(started.lockedSs).toMatch(/^[0-9a-f]{96}$/);
    expect(started.iv).toMatch(/^[0-9a-f]{24}$/);

    const accepted = await acceptConversation(bob, "Alice", started.encapsulation);
    expect(accepted.lockedSs).toMatch(/^[0-9a-f]{96}$/);

    const text = "Hi Bob 👋\nsecond line";
    const msg = await encryptMessage(started.key, text, "Alice", "bob_2");
    expect(await decryptMessage(accepted.key, msg.iv, msg.ct, "Alice", "bob_2")).toBe(text);

    const reply = await encryptMessage(accepted.key, "Hi Alice", "bob_2", "Alice");
    expect(await decryptMessage(started.key, reply.iv, reply.ct, "bob_2", "Alice")).toBe("Hi Alice");

    // Later sessions reopen their own locked copies.
    const aliceAgain = await openConversation(alice, "bob_2", started.lockedSs, started.iv);
    const bobAgain = await openConversation(bob, "Alice", accepted.lockedSs, accepted.iv);
    expect(await decryptMessage(aliceAgain, msg.iv, msg.ct, "Alice", "bob_2")).toBe(text);
    expect(await decryptMessage(bobAgain, reply.iv, reply.ct, "bob_2", "Alice")).toBe("Hi Alice");

    // Messages do not decrypt when tampered with or presented as going the other way.
    await expect(decryptMessage(accepted.key, msg.iv, tamper(msg.ct), "Alice", "bob_2")).rejects.toThrow();
    await expect(decryptMessage(accepted.key, msg.iv, msg.ct, "bob_2", "Alice")).rejects.toThrow();

    // Bob cannot open Alice's locked copy of the shared secret.
    await expect(openConversation(bob, "bob_2", started.lockedSs, started.iv)).rejects.toThrow();
  });

  test("an encapsulation for someone else gives a key that cannot read the messages", async () => {
    const started = await startConversation(alice, "bob_2", bobAccount.publicKey);
    const wrong = await acceptConversation(alice, "bob_2", started.encapsulation);
    const msg = await encryptMessage(started.key, "secret", "Alice", "bob_2");
    await expect(decryptMessage(wrong.key, msg.iv, msg.ct, "Alice", "bob_2")).rejects.toThrow();
  });
});
