import { signInSchema } from "./authValidation";

describe("signInSchema", () => {
  it("aceita credenciais sintaticamente válidas", async () => {
    await expect(
      signInSchema.validate({
        email: "eduardo@example.com",
        password: "senha-segura",
      }),
    ).resolves.toEqual({
      email: "eduardo@example.com",
      password: "senha-segura",
    });
  });

  it("rejeita e-mail inválido e senha curta", async () => {
    await expect(
      signInSchema.validate(
        { email: "invalido", password: "123" },
        { abortEarly: false },
      ),
    ).rejects.toMatchObject({
      name: "ValidationError",
    });
  });
});
