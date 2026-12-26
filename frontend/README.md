# PDFMindIA

**Plataforma inteligente para análise de documentos PDF com Inteligência Artificial, RAG e chat contextual.**

O PDFMindIA é uma aplicação Full Stack que permite enviar documentos PDF, gerar resumos automáticos e interagir com o conteúdo por meio de perguntas em linguagem natural.

A aplicação utiliza Inteligência Artificial Generativa combinada com **Retrieval-Augmented Generation (RAG)** para recuperar informações relevantes do documento e fornecer respostas contextualizadas.

## Funcionalidades

- **Upload de PDF:** envio e armazenamento de documentos PDF.
- **Resumo inteligente:** geração automática de resumos utilizando modelos de IA.
- **Chat contextual:** interação com perguntas e respostas baseadas no conteúdo do documento.
- **RAG:** recuperação de trechos relevantes utilizando embeddings e ChromaDB.
- **Múltiplos provedores de IA:** integração com Google Gemini e Ollama.
- **Fallback de IA:** possibilidade de utilizar um modelo local quando o provedor principal estiver indisponível.
- **Histórico de documentos:** armazenamento e consulta dos documentos enviados.
- **Visualização de PDF:** leitura do documento diretamente na aplicação.

## Tecnologias utilizadas

### Frontend
- React 19
- TypeScript
- Vite
- React PDF
- React Markdown

### Backend
- Python
- FastAPI
- SQLAlchemy
- SQLite
- PyMuPDF

### Inteligência Artificial e RAG
- Google Gemini
- Ollama
- ChromaDB
- Embeddings com `nomic-embed-text`

## Arquitetura

O projeto utiliza uma arquitetura separada entre frontend e backend:

```text
PDFMindIA/
│
├── backend/
│   ├── main.py
│   ├── routers/
│   ├── services/
│   ├── providers/
│   ├── schemas/
│   ├── models/
│   ├── storage/
│   ├── database.py
│   ├── requirements.txt
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── services/
│   │   ├── types/
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── package.json
│   └── index.html
│
├── .gitignore
└── README.md
```

## Como executar o projeto

### Pré-requisitos

Antes de começar, instale:

- Python
- Node.js e npm
- Ollama
- Git

### 1. Clonar o repositório

```bash
git clone https://github.com/HiLucasSilva/PDFMindIA.git

cd PDFMindIA
```

### 2. Configurar o Backend

Acesse a pasta:

```bash
cd backend
```

Crie um ambiente virtual:

```bash
python -m venv .venv
```

Ative o ambiente virtual no Windows:

```powershell
.venv\Scripts\Activate.ps1
```

Instale as dependências:

```bash
pip install -r requirements.txt
```

Crie seu arquivo `.env` a partir do exemplo:

```powershell
Copy-Item .env.example .env
```

Configure as variáveis de ambiente:

```env
GEMINI_API_KEY=sua_chave_aqui
GEMINI_MODEL=gemini-3.8-flash

OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=llama3.2:latest
```

A chave do Google Gemini pode ser obtida no Google AI Studio.

**Importante:** mantenha suas chaves de API privadas e nunca publique o arquivo `.env`.

### 3. Configurar o Ollama

Com o Ollama instalado e em execução, baixe os modelos utilizados:

```bash
ollama pull llama3.2:latest
```

```bash
ollama pull nomic-embed-text:latest
```

O primeiro modelo é utilizado para geração de respostas localmente. O segundo é utilizado para gerar embeddings e permitir a recuperação semântica dos documentos.

### 4. Executar o Backend

Na pasta `backend`, execute:

```bash
uvicorn main:app --reload
```

O backend estará disponível em:

http://localhost:8000

Documentação interativa da API:

http://localhost:8000/docs

### 5. Configurar o Frontend

Abra outro terminal e acesse a pasta do frontend:

```bash
cd frontend
```

Instale as dependências:

```bash
npm install
```

Execute a aplicação:

```bash
npm run dev
```

O frontend estará disponível em:

http://localhost:5173

## Como funciona o RAG?

O PDFMindIA utiliza Retrieval-Augmented Generation para melhorar a contextualização das respostas.

O fluxo de processamento funciona da seguinte maneira:

1. O usuário envia um documento PDF.
2. O backend extrai o conteúdo utilizando PyMuPDF.
3. O texto é dividido em pequenos blocos (*chunks*).
4. São gerados embeddings para representar semanticamente os blocos.
5. Os embeddings são armazenados no ChromaDB.
6. Quando o usuário faz uma pergunta, o sistema recupera os trechos mais relevantes.
7. O conteúdo recuperado é enviado ao modelo de IA para gerar uma resposta contextualizada.

## Objetivo do projeto

O PDFMindIA foi desenvolvido como projeto de portfólio com o objetivo de aplicar conhecimentos de desenvolvimento Full Stack, integração com APIs de Inteligência Artificial, bancos de dados vetoriais e técnicas de recuperação aumentada por geração.

O projeto também representa uma oportunidade de aprofundar conhecimentos em Python, React, arquitetura de software e aplicações práticas de IA Generativa.

## Autor

**Lucas Mendonça Silva**

Desenvolvedor em evolução contínua, com interesse em desenvolvimento Full Stack, Inteligência Artificial e automação.

- GitHub: https://github.com/HiLucasSilva

---

*PDFMindIA — Transformando documentos em conhecimento.*