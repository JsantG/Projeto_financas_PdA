# 📈 Simulador Financeiro — Juros Compostos & Renda Fixa Brasil

Aplicação web interativa para simulação e comparação de investimentos em **Juros Compostos** e **Renda Fixa (Brasil)**, permitindo visualizar a evolução do patrimônio ao longo do tempo de forma anual ou mensal.

---

## ✨ Funcionalidades

- **Simulação de Juros Compostos:** Cálculo de montante final, total investido e total acumulado em juros a partir de valor inicial, aporte mensal, prazo e taxa de juros.
- **Conversão Automática de Taxas:** Alternância entre taxa anual (`% a.a.`) e mensal (`% a.m.`) com exibição imediata da taxa equivalente.
- **Renda Fixa Brasil:** Aba dedicada para projeções voltadas a produtos de renda fixa nacional.
- **Evolução do Patrimônio:** Gráfico interativo comparando o **Montante Total** e o **Total Investido** com visualização **Anual** ou **Mensal**.
- **Interface Responsiva e Tema Escuro:** Controles deslizantes (*sliders*) intuitivos, botão de limpeza rápida e alternância entre tema claro e escuro.

---

## 🛠️ Tecnologias Utilizadas

### Frontend
- **React** + **TypeScript**
- **Vite** (build e servidor de desenvolvimento)
- **Tailwind CSS** (estilização)

### Backend
- **Node.js** + **JavaScript** (API REST e persistência de dados)

---

## 📁 Estrutura do Projeto

```text
Simulador_Inves_PdA/
├── src/                  # Código-fonte do frontend
│   ├── components/       # Componentes reutilizáveis da interface
│   ├── lib/              # Lógica financeira, formatação, API e testes
│   │   ├── api.ts
│   │   ├── finance.ts
│   │   ├── finance.test.ts
│   │   └── formatters.ts
│   ├── App.tsx           # Componente principal
│   ├── index.css         # Estilos globais
│   └── main.tsx          # Ponto de entrada da aplicação
├── sever/                # Backend da aplicação (API e banco de dados)
│   ├── database.js
│   ├── index.js
│   ├── package.json
│   └── routes.js
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## 🚀 Como Executar o Projeto

### Pré-requisitos
- [Node.js](https://nodejs.org/) (versão 18 ou superior)
- npm ou gerenciador de pacotes compatível

### 1. Clonar o repositório
```bash
git clone https://github.com/JsantG/Projeto_financas_PdA.git
cd Projeto_financas_PdA
```

### 2. Instalar dependências e iniciar o Frontend
Na raiz do projeto:
```bash
npm install
npm run dev
```
A aplicação estará disponível em `http://localhost:5173/`.

### 3. Iniciar o Backend
Em outro terminal, acesse a pasta do servidor, instale as dependências e inicie a API:
```bash
cd sever
npm install
node index.js
```

---

## 🧪 Testes

Para executar os testes unitários da lógica financeira (`src/lib/finance.test.ts`):
```bash
npm test
```

---

## 📄 Licença

Este projeto foi desenvolvido para fins de estudo e simulação financeira.
