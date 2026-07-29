import styled from "styled-components";

export const Container = styled.main`
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  padding: 20px;
`;

export const Content = styled.section`
  width: 100%;
  max-width: 380px;
  background: #fff;
  padding: 28px;
  border-radius: 8px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
`;

export const Title = styled.h1`
  text-align: center;
  font-size: 1.75rem;
  color: var(--black);
`;

export const Subtitle = styled.p`
  margin: 8px 0 24px;
  color: #4b5563;
  text-align: center;
`;

export const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 18px;
`;

export const InputWrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: 7px;
`;

export const Label = styled.label`
  color: var(--black);
  font-size: 0.9375rem;
  font-weight: 700;
`;

export const Input = styled.input`
  min-height: 44px;
  padding: 10px 12px;
  border: 1px solid #9ca3af;
  border-radius: 6px;
  font-size: 1rem;
  outline: none;
  transition: border-color 0.2s, box-shadow 0.2s;

  &:focus {
    border-color: var(--blue);
    box-shadow: 0 0 0 3px rgba(42, 169, 224, 0.2);
  }

  &[aria-invalid="true"] {
    border-color: var(--red);
  }

  &:disabled {
    background: #f3f4f6;
    cursor: not-allowed;
  }
`;

export const Button = styled.button`
  min-height: 44px;
  padding: 12px;
  background-color: var(--blue);
  color: #fff;
  border: none;
  border-radius: 6px;
  font-size: 1rem;
  font-weight: 700;
  cursor: pointer;
  transition: background-color 0.2s;

  &:hover:not(:disabled) {
    background-color: #1d8cc1;
  }

  &:focus-visible {
    outline: 3px solid rgba(42, 169, 224, 0.35);
    outline-offset: 2px;
  }

  &:disabled {
    background-color: #93c5fd;
    cursor: not-allowed;
  }
`;

export const FieldError = styled.p`
  color: #b42318;
  font-size: 0.875rem;
`;

export const ErrorMessage = styled.p`
  padding: 10px 12px;
  border: 1px solid #f3b4ad;
  border-radius: 6px;
  background: #fff1f0;
  color: #8a1c13;
  font-size: 0.9rem;
  text-align: center;
`;

export const DevelopmentNotice = styled.p`
  margin: -8px 0 20px;
  padding: 10px 12px;
  border-radius: 6px;
  background: #eff6ff;
  color: #1e3a8a;
  font-size: 0.875rem;
  line-height: 1.4;
  text-align: center;
`;
