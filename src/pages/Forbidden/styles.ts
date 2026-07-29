import styled from "styled-components";

export const Container = styled.main`
  display: grid;
  min-height: 100vh;
  place-items: center;
  padding: 20px;
`;

export const Content = styled.section`
  width: 100%;
  max-width: 460px;
  padding: 28px;
  border-radius: 8px;
  background: #fff;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
  text-align: center;

  a {
    display: inline-block;
    padding: 10px 16px;
    border-radius: 6px;
    background: var(--blue);
    color: #fff;
    font-weight: 700;
  }
`;

export const Title = styled.h1`
  margin-bottom: 12px;
  color: var(--black);
  font-size: 1.5rem;
`;

export const Description = styled.p`
  margin-bottom: 22px;
  color: #4b5563;
  line-height: 1.5;
`;
