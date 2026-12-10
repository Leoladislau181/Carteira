# Carteira — Gestão Financeira Pessoal

Aplicação web responsiva para controle financeiro pessoal com contas bancárias, cartões de crédito e débito, lançamentos (entradas, saídas e transferências), metas de economia e exportação CSV, sincronizados em tempo real via Firebase Auth e Cloud Firestore.

## Funcionalidades

- **Visão geral**: Saldo consolidado, fluxo de entradas e saídas do mês, gráfico comparativo de 6 meses, distribuição de gastos por categoria e resumo de contas, cartões e metas.
- **Contas e cartões**: Cadastro de contas (corrente, poupança, investimentos e dinheiro) e cartões de crédito/débito com controle de limite, fechamento, vencimento e pagamento de fatura integrado.
- **Lançamentos**: Registro e edição de entradas, saídas (via conta ou cartão) e transferências entre contas com recálculo atômico de saldos, busca em tempo real, filtros e exportação em CSV.
- **Metas (caixinhas)**: Criação de objetivos financeiros com depósito e resgate vinculados às contas.
- **Experiência mobile**: Layout adaptado para telas pequenas com barra de navegação inferior, gavetas deslizantes nos formulários e áreas de toque mínimas de 44px.

## Tecnologias

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, Lucide Icons
- **Backend / Dados**: Firebase Authentication (Google Sign-In) e Cloud Firestore
- **Qualidade**: TypeScript (`tsc --noEmit`) e `@firebase/eslint-plugin-security-rules`

## Estrutura do projeto

```text
.
├── .github/workflows/ci.yml   # Pipeline de CI (typecheck, lint de regras e build)
├── firebase-applet-config.json # Configuração pública do app Web Firebase
├── firebase-blueprint.json    # Especificação de entidades e coleções Firestore
├── firestore.rules            # Regras de segurança do Firestore
├── security_spec.md           # Matriz de invariantes e casos de teste de segurança
├── index.html
├── package.json
└── src/
    ├── components/            # Modais, autenticação e views do painel
    ├── lib/                   # Inicialização Firebase e utilitários de formatação
    ├── services/              # Operações atômicas no Firestore
    └── types/                 # Tipos TypeScript e limites de validação
```

## Como executar localmente

### 1. Instalar dependências

```bash
npm install
```

### 2. Configurar Firebase

O arquivo `firebase-applet-config.json` contém as credenciais públicas do aplicativo Web Firebase e o identificador do banco Firestore (`firestoreDatabaseId`). Caso utilize outro projeto Firebase:

1. Crie um aplicativo Web no [Firebase Console](https://console.firebase.google.com/).
2. Ative **Authentication > Sign-in method > Google**.
3. Ative **Cloud Firestore** e atualize `firebase-applet-config.json` com os dados do seu projeto.
4. Implante as regras de segurança definidas em `firestore.rules`:

```bash
firebase deploy --only firestore:rules
```

### 3. Iniciar servidor de desenvolvimento

```bash
npm run dev
```

A aplicação ficará disponível em `http://localhost:3000`.

## Publicação na Vercel

1. Envie o repositório para o GitHub.
2. No painel da [Vercel](https://vercel.com/new), importe o repositório (`Framework Preset: Vite`, comando `npm run build`, saída `dist`). O arquivo `vercel.json` já configura o roteamento SPA e os cabeçalhos adequados para login com popup.
3. Após o primeiro deploy, copie o domínio gerado (ex.: `seu-projeto.vercel.app`) e adicione-o em **Firebase Console → Authentication → Settings → Authorized domains** para habilitar o login com Google em produção.

## Scripts disponíveis

- `npm run dev` — Inicia o servidor Vite na porta 3000.
- `npm run build` — Gera o bundle de produção em `dist/`.
- `npm run lint` — Executa verificação de tipos TypeScript (`tsc --noEmit`).
- `npm run lint:rules` — Valida `firestore.rules` com `@firebase/eslint-plugin-security-rules`.
- `npm run preview` — Visualiza localmente o build de produção.
