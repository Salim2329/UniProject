import { describe, it } from "node:test";
import assert from "node:assert/strict";

process.env.AUTH_RATE_LIMIT_MAX = "3";
const { api } = await import("./setup.js");

describe("limitation des tentatives", () => {
  it("bloque après trop d'échecs de connexion", async () => {
    const attempt = () =>
      api().post("/api/auth/login").send({ email: "x@example.com", password: "mauvais" });

    for (let i = 0; i < 3; i += 1) {
      assert.equal((await attempt()).status, 401);
    }
    assert.equal((await attempt()).status, 429);
  });
});
