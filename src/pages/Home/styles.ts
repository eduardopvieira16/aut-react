import styled from "styled-components";

export const Container = styled.main`
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  padding: 20px;
  background: var(--white);
`;

export const Content = styled.section`
  width: 100%;
  max-width: 380px;
  background: #fff;
  padding: 28px;
  border-radius: 8px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
  text-align: center;
`;

export const Title = styled.h1`
  font-size: 1.5rem;
  color: var(--black);
  margin-bottom: 16px;
`;

export const Identity = styled.p`
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-bottom: 24px;
  color: #374151;
  font-weight: 700;

  small {
    color: #6b7280;
    font-size: 0.875rem;
    font-weight: 400;
  }
`;

export const Button = styled.button`
  width: 100%;
  min-height: 44px;
  padding: 12px;
  background-color: var(--red);
  color: #fff;
  border: none;
  border-radius: 6px;
  font-size: 1rem;
  font-weight: 700;
  cursor: pointer;
  transition: background-color 0.2s;

  &:hover:not(:disabled) {
    background-color: #c5304b;
  }

  &:focus-visible {
    outline: 3px solid rgba(232, 63, 91, 0.3);
    outline-offset: 2px;
  }

  &:disabled {
    background-color: #f87171;
    cursor: not-allowed;
  }
`;

export const ErrorMessage = styled.p`
  margin-bottom: 16px;
  color: #8a1c13;
  font-size: 0.9rem;
`;
