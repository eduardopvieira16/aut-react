import styled from "styled-components";

const Container = styled.main`
  display: grid;
  min-height: 100vh;
  place-items: center;
  padding: 24px;
`;

const Message = styled.p`
  color: var(--black);
  font-size: 1rem;
`;

interface LoadingScreenProps {
  message: string;
}

export function LoadingScreen({ message }: LoadingScreenProps): JSX.Element {
  return (
    <Container aria-busy="true" aria-live="polite">
      <Message>{message}</Message>
    </Container>
  );
}
