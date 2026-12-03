import s from "./auth.module.css";

/** Contas de demonstração (dados fictícios). Remover junto com os dados simulados. */
export function DemoAccounts() {
  return (
    <div className={s.demo}>
      <strong>Contas de demonstração</strong>
      <span>Senha de todas: <code>demo1234</code></span>
      <span>IDP: <code>aluno.idp@example.com</code></span>
      <span>CEUB: <code>aluna.ceub@example.com</code> ou <code>victor.ramires@example.com</code></span>
      <span>Estácio: <code>aluno.estacio@example.com</code> (cadastro aguardando confirmação)</span>
      <span>Thomas Jefferson: <code>aluna.tj@example.com</code></span>
    </div>
  );
}
