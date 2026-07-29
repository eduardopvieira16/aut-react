import * as Yup from "yup";

export const signInSchema = Yup.object({
  email: Yup.string()
    .trim()
    .email("Informe um e-mail válido.")
    .required("O e-mail é obrigatório."),
  password: Yup.string()
    .min(8, "A senha deve possuir pelo menos 8 caracteres.")
    .required("A senha é obrigatória."),
});

export type SignInFormData = Yup.InferType<typeof signInSchema>;
