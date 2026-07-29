import { getSafeRedirectPath } from "./navigation";

describe("getSafeRedirectPath", () => {
  it("preserva caminho interno, query string e hash", () => {
    expect(
      getSafeRedirectPath({
        from: {
          pathname: "/home",
          search: "?tab=security",
          hash: "#tokens",
        },
      }),
    ).toBe("/home?tab=security#tokens");
  });

  it("bloqueia redirecionamento protocol-relative", () => {
    expect(
      getSafeRedirectPath({ from: { pathname: "//malicious.example" } }),
    ).toBe("/home");
  });

  it("bloqueia caminhos com barras invertidas", () => {
    expect(
      getSafeRedirectPath({ from: { pathname: "/\\malicious.example" } }),
    ).toBe("/home");
  });
});
