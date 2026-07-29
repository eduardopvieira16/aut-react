import {
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { ValidationError } from "yup";
import { useLocation, useNavigate } from "react-router-dom";
import { env } from "../../config/env";
import { useAuthActions } from "../../context/AuthContext";
import { getAuthErrorMessage } from "../../services/authError";
import {
  signInSchema,
  type SignInFormData,
} from "../../validation/authValidation";
import {
  type AuthLocationState,
  getSafeRedirectPath,
} from "../../routes/navigation";
import {
  Button,
  Container,
  Content,
  DevelopmentNotice,
  ErrorMessage,
  FieldError,
  Form,
  Input,
  InputWrapper,
  Label,
  Subtitle,
  Title,
} from "./styles";

interface FormErrors {
  email?: string;
  password?: string;
  form?: string;
}

function mapValidationErrors(error: ValidationError): FormErrors {
  const errors: FormErrors = {};
  const validationIssues = error.inner.length > 0 ? error.inner : [error];

  validationIssues.forEach((issue) => {
    if (issue.path === "email" && !errors.email) {
      errors.email = issue.message;
    }

    if (issue.path === "password" && !errors.password) {
      errors.password = issue.message;
    }
  });

  return errors;
}

export default function SignIn(): JSX.Element {
  const navigate = useNavigate();
  const location = useLocation();
  const { signIn } = useAuthActions();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submittingRef = useRef(false);

  const handleEmailChange = (event: ChangeEvent<HTMLInputElement>): void => {
    setEmail(event.target.value);
    setErrors((current) => ({
      ...current,
      email: undefined,
      form: undefined,
    }));
  };

  const handlePasswordChange = (event: ChangeEvent<HTMLInputElement>): void => {
    setPassword(event.target.value);
    setErrors((current) => ({
      ...current,
      password: undefined,
      form: undefined,
    }));
  };

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>,
  ): Promise<void> => {
    event.preventDefault();

    if (submittingRef.current) {
      return;
    }

    submittingRef.current = true;
    setErrors({});
    setIsSubmitting(true);

    try {
      const credentials = (await signInSchema.validate(
        { email, password },
        { abortEarly: false, stripUnknown: true },
      )) as SignInFormData;

      await signIn(credentials);
      setPassword("");

      const destination = getSafeRedirectPath(
        location.state as AuthLocationState | null,
      );
      navigate(destination, { replace: true });
    } catch (error: unknown) {
      setPassword("");

      if (error instanceof ValidationError) {
        setErrors(mapValidationErrors(error));
      } else {
        setErrors({ form: getAuthErrorMessage(error) });
      }
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <Container>
      <Content>
        <Title>Autenticação</Title>
        <Subtitle>Informe suas credenciais para continuar.</Subtitle>

        {env.authMode === "mock" && (
          <DevelopmentNotice>
            Modo local: utilize qualquer e-mail válido e senha com 8 ou mais caracteres.
          </DevelopmentNotice>
        )}

        <Form onSubmit={handleSubmit} noValidate aria-busy={isSubmitting}>
          <InputWrapper>
            <Label htmlFor="email">E-mail</Label>
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="username"
              inputMode="email"
              placeholder="nome@empresa.com"
              value={email}
              onChange={handleEmailChange}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? "email-error" : undefined}
              disabled={isSubmitting}
            />
            {errors.email && (
              <FieldError id="email-error">{errors.email}</FieldError>
            )}
          </InputWrapper>

          <InputWrapper>
            <Label htmlFor="password">Senha</Label>
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              placeholder="Sua senha"
              value={password}
              onChange={handlePasswordChange}
              aria-invalid={Boolean(errors.password)}
              aria-describedby={errors.password ? "password-error" : undefined}
              disabled={isSubmitting}
            />
            {errors.password && (
              <FieldError id="password-error">{errors.password}</FieldError>
            )}
          </InputWrapper>

          {errors.form && (
            <ErrorMessage role="alert">{errors.form}</ErrorMessage>
          )}

          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Autenticando..." : "Entrar"}
          </Button>
        </Form>
      </Content>
    </Container>
  );
}
