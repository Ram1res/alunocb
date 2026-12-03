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

A área logada é um produto da Casa Brasília. A universidade aparece em detalhes: o logo oficial pequeno (`public/universidades`), um elemento do logo e uma cor. A Thomas Jefferson ainda aparece só pelo nome, sem logo. Pacotes, prazos, datas, horários e avisos são de exemplo.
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

- **Capelo:** é construído em three.js puro (`components/story/Cap3D.tsx`), sem arquivo de modelo e sem `@react-three/fiber`.
- **Carregamento:** o capelo vem em pedaço próprio, só na página de entrada, enquanto a tela "Espaço Aluno" está aberta.
- **Desenho:** ele só redesenha quando algo muda: o giro, a rolagem ou a borla.
- **Rolagem:** a suave usa Lenis, só com mouse ou trackpad. As animações de rolagem são CSS e um controlador leve (`components/story/StoryMotion.tsx`), sem GSAP.
- **Sem movimento** (movimento reduzido, economia de dados, aparelho com pouca memória ou poucos núcleos): a página fica nos blocos estáticos e não baixa o three.
- **Sem WebGL:** o capelo fica no pôster (`public/capelo-chapado.webp`).
- **Área logada:** nunca carrega three.

Licenças: `three` e `lenis` são MIT.

## Pendências que dependem do dono do projeto

- **Fontes**:
  - Gilroy Light e Regular. O texto corrido usa SemiBold atrás de `--body-weight` até a Light chegar.
  - Licença comercial da New York. O arquivo atual é de uso pessoal e tem um aviso no `@font-face`.
- **Vetores oficiais** dos ícones (capelo, alianças, taça, caneta) e da estampa. Os atuais foram redesenhados a partir do manual e estão marcados como provisórios.
- **Fotos:** as atuais são reais, enviadas pelo dono do projeto (`public/fotos`). Faltam fotos em resolução maior para o fundo do convite final.
- **Logo da Thomas Jefferson** (as outras estão em `public/universidades`).
- **Textos reais**, preços, datas e horários. Procure por `TODO(texto)`.
- **Textos jurídicos** de Privacidade e Termos, com advogado. Procure por `TODO(texto jurídico)`.
- **Modelo 3D final**, se desejado (`.glb` com compressão Draco ou meshopt e licença comercial).
- **Próxima etapa**: login real, banco de dados, e-mail e WhatsApp, painel da equipe e o consentimento do responsável para menores de idade.

## GitHub e deploy de teste (Vercel)

Esta pasta é um **projeto independente**. Envie o conteúdo dela como **raiz de um repositório próprio**: ela não faz parte do repositório do site principal.

### 1. Antes de subir

- **Tire a pasta do Google Drive** (por exemplo, para `~/Projetos/area-do-aluno`). Isso vale também para qualquer pasta com `.git`. A sincronização do Drive corrompe a pasta `.git`: aparecem erros como `bad object`, `index.lock` e arquivos duplicados "(1)".
- Não suba `node_modules`, `.next` nem `.env*`. O `.gitignore` já cuida disso.
- **Fonte New York:** o arquivo em `public/fonts` é de **uso pessoal**. Num repositório público ou num site no ar, ele fica disponível para download. Use um repositório **privado** até ter a licença comercial, ou remova o arquivo. O CSS já cai para Georgia.

### 2. GitHub

```bash
cd ~/Projetos/area-do-aluno        # a pasta copiada para fora do Drive
git init -b main                   # se ainda não houver repositório
git add -A
git commit -m "Área do Aluno"
git remote add origin https://github.com/<usuario>/<repositorio>.git
git push -u origin main
```

O workflow `.github/workflows/ci.yml` roda `npm ci`, `npm run build` e `npm run typecheck` em cada push, com Node 22. Antes de subir, rode o mesmo localmente:

```bash
npm ci && npm run build && npm run typecheck
```

### 3. Vercel

1. **Add New → Project:** importe o repositório. O framework Next.js é detectado sozinho, e o **Root Directory** é a raiz do repositório.
2. **Settings → Environment Variables:**
   - `SESSION_SECRET` (**obrigatório**): gere com `openssl rand -base64 32` e cadastre em Production e Preview. Sem ela, entrar e criar conta dão erro 500 com a mensagem "Defina SESSION_SECRET". Nunca coloque esse valor no GitHub.
   - `NEXT_PUBLIC_MAIN_SITE_URL` (opcional): endereço do site institucional, para o link "Voltar ao site".
3. **Redeploy** depois de cadastrar as variáveis: elas só valem para os builds novos.
4. **No site principal**, cadastre `NEXT_PUBLIC_AREA_ALUNO_URL` com o endereço deste deploy, para o link "Área do aluno".

### Limites da demonstração na Vercel

- Os dados ficam **em memória**. Cadastros, reservas e escolhas somem quando a função reinicia, e podem não aparecer se a requisição cair em outra instância. Para testar, use as contas de demonstração.
- Senha em texto e dados fictícios: **só para testes**, nunca para dados reais.
- GitHub Pages não serve: o projeto precisa de servidor Node.js (Server Actions e sessões).
