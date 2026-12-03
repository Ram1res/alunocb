# Área do Aluno: Casa Brasília

Site separado do site institucional, para alunos e famílias das universidades atendidas pela Casa Brasília. Nesta etapa é um **front-end completo com dados e login simulados**: não há banco de dados, envio de e-mail, WhatsApp nem painel da equipe.

## Rodar

```bash
npm ci
npm run dev        # http://localhost:3100
npm run build && npm start
```

Variáveis de ambiente (veja `.env.example`):

| Variável | Para quê |
|---|---|
| `NEXT_PUBLIC_MAIN_SITE_URL` | Endereço do site institucional, usado no link "Voltar ao site da Casa Brasília". Sem ela, o link não aparece. Nenhuma URL fica fixa no código. |
| `SESSION_SECRET` | Segredo do cookie de sessão (32 caracteres ou mais; `openssl rand -base64 32`). **Obrigatório em produção**: sem ele o login se recusa a funcionar. Em desenvolvimento, um segredo provisório é gerado a cada reinício. |

Contas de demonstração (fictícias), também listadas na tela de entrar:

Todas com a senha `demo1234`:
- IDP: `aluno.idp@example.com`
- CEUB: `aluna.ceub@example.com` ou `victor.ramires@example.com` (Victor Ramires)
- Estácio: `aluno.estacio@example.com` (cadastro aguardando confirmação, para ver esse estado)
- Thomas Jefferson: `aluna.tj@example.com`

Cada universidade tem um tema próprio na área logada (fundo branco ou laranja, cor de destaque e logo oficial de `public/universidades`). A Thomas Jefferson ainda aparece só pelo nome, sem logo. Pacotes, prazos, datas, horários e avisos são de exemplo.
- Cadastro confirmado na hora: use a matrícula `IDP-0002` ao se cadastrar no IDP. Qualquer outro e-mail ou matrícula resulta em "Aguardando confirmação da equipe".

## O que é simulado (e onde trocar)

- **Dados**: `lib/data/repositories.ts` define as interfaces; `lib/data/mock/` tem os dados de exemplo e a implementação **em memória no servidor**. Tudo some quando o servidor reinicia, e não funciona entre várias instâncias (por exemplo, em produção na Vercel). Para o back-end real, crie outra implementação das interfaces e troque em `lib/data/index.ts`. As telas não mudam.
- **Login**: `lib/auth.ts` tem `getSession`, `signIn`, `signUp` e `signOut`, com a mesma interface da versão real. A senha é comparada em texto puro: **inseguro, não usar em produção**. A versão real precisa de hash de senha, limite de tentativas e confirmação de e-mail.
- **Acesso**: `lib/access.ts` tem `assertCanAccessUniversity`, a regra única. O aluno só vê a própria universidade. Ela é aplicada nas páginas (`lib/context.ts`) e em toda Server Action (`app/actions/`). O `proxy.ts` faz só a checagem otimista do cookie.
- **Notificações por e-mail e WhatsApp**: só a interface de preferências; nada é enviado.
- **Exclusão de conta**: remove os dados da memória. A versão real precisa registrar o pedido e cumprir o prazo da LGPD.

Nomes de pacote, datas, horários, vagas e avisos são de exemplo e estão marcados assim. **Nenhum preço foi inventado**: sem valor, a tela mostra "R$ —".

## Estrutura

```
app/                  rotas (entrada, entrar, cadastro, privacidade, termos, u/[slug]/...)
app/actions/          Server Actions (auth e área logada)
components/ui/        sistema de design: botão, campo, etiqueta, aviso, painel, logo, ícones, estampa
components/story/     página de entrada: blocos (fallback) + movimento + capelo 3D
components/app/       área logada
lib/                  tipos, esquemas (zod), sessão, acesso, formatação, dados
styles/tokens.css     cores da marca, fontes, espaçamentos
proxy.ts              checagem otimista de sessão (o antigo middleware)
```

`/componentes` é uma página interna de referência do sistema de design. Ela não aparece na navegação e não é indexada.

## Movimento e 3D

- O capelo é construído em Three.js (`components/story/Cap3D.tsx`), sem arquivo de modelo.
- Ele carrega em pedaço próprio, só na página de entrada, na primeira interação ou alguns segundos depois de a página carregar.
- Ele só desenha quando a rolagem muda (`frameloop="demand"`).
- Animações de rolagem com GSAP ScrollTrigger; rolagem suave com Lenis, só com mouse ou trackpad.
- **Sem movimento** (movimento reduzido, economia de dados, aparelho com pouca memória ou poucos núcleos): a página fica nos blocos estáticos e não baixa GSAP nem Three.
- **Sem WebGL**: há movimento, mas o capelo fica no pôster (o ícone de linha).
- A área logada nunca carrega Three nem GSAP.

Licenças: `three`, `@react-three/fiber` e `lenis` são MIT. O `gsap` usa a licença gratuita padrão (<https://gsap.com/standard-license>), que permite uso comercial.

## Pendências que dependem do dono do projeto

- **Fontes**:
  - Gilroy Light e Regular. O texto corrido usa SemiBold atrás de `--body-weight` até a Light chegar.
  - Licença comercial da New York. O arquivo atual é de uso pessoal e tem um aviso no `@font-face`.
- **Vetores oficiais** dos ícones (capelo, alianças, taça, caneta) e da estampa. Os atuais foram redesenhados a partir do manual e estão marcados como provisórios.
- **Fotos reais** de Family Day e de formatura. As atuais estão marcadas `PROVISÓRIO`: uma é de outro evento da Chroma e a outra é de banco de imagens.
- **Textos reais**, preços, datas e horários. Procure por `TODO(texto)`.
- **Textos jurídicos** de Privacidade e Termos, com advogado. Procure por `TODO(texto jurídico)`.
- **Modelo 3D final**, se desejado (`.glb` com compressão Draco ou meshopt e licença comercial).
- **Próxima etapa**: login real, banco de dados, e-mail e WhatsApp, painel da equipe e o consentimento do responsável para menores de idade.

## GitHub e deploy de teste

Esta pasta é um projeto independente. Você pode enviar o conteúdo dela como raiz de um novo repositório, ou enviar o repositório maior e definir `area-do-aluno/GITHUB` como **Root Directory** na Vercel.

O workflow do GitHub Actions executa `npm ci`, `npm run build` e `npm run typecheck` em cada push e pull request. Para testar o site interativo, use a Vercel ou um servidor Node.js; GitHub Pages não executa as Server Actions nem as sessões deste projeto.

Na Vercel, deixe o framework Next.js ser detectado automaticamente e configure:

- `SESSION_SECRET`: obrigatório em produção; gere um valor novo de pelo menos 32 caracteres e cadastre-o nas variáveis do projeto, nunca no GitHub.
- `NEXT_PUBLIC_MAIN_SITE_URL`: opcional; URL do site institucional para exibir o link de retorno.

Este projeto ainda usa contas e dados fictícios, armazenamento em memória e senha de demonstração. É somente para testes, não para receber dados reais nem para produção.
