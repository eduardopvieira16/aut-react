import { Link } from "react-router-dom";
import { Container, Content, Description, Title } from "./styles";

export default function Forbidden(): JSX.Element {
  return (
    <Container>
      <Content>
        <Title>Acesso não autorizado</Title>
        <Description>
          Sua sessão está ativa, mas não possui o perfil necessário para acessar
          este recurso.
        </Description>
        <Link to="/home">Voltar para o início</Link>
      </Content>
    </Container>
  );
}
