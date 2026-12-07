import { describe, expect, test } from "vitest";

import i18n from "./i18n";

describe("i18n", () => {
  test("a deliberately blank label stays blank", () => {
    expect(i18n.t("stats-col-flag")).toBe("");
  });
});
