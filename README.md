# PDFMindIA

![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)

![Google Gemini](https://img.shields.io/badge/Google%20Gemini-8E75B2?style=for-the-badge&logo=googlegemini&logoColor=white)
![Ollama](https://img.shields.io/badge/Ollama-000000?style=for-the-badge&logo=ollama&logoColor=white)
![ChromaDB](https://img.shields.io/badge/ChromaDB-6C47FF?style=for-the-badge)

![Status](https://img.shields.io/badge/Status-Em%20desenvolvimento-orange?style=for-the-badge)

**Transformando documentos em conhecimento com Inteligência Artificial.**

O PDFMindIA é uma aplicação Full Stack desenvolvida para facilitar a análise e compreensão de documentos PDF por meio de Inteligência Artificial Generativa.

A plataforma permite enviar documentos, gerar resumos automáticos e conversar com o conteúdo utilizando perguntas em linguagem natural. Para isso, combina modelos de IA com a arquitetura **Retrieval-Augmented Generation (RAG)**, recuperando informações relevantes diretamente dos documentos.

## Demonstração da aplicação

### Tela inicial

Interface principal com envio de documentos, funcionalidades e acesso ao histórico.

![Tela inicial do PDFMindIA](docs/images/home.png)

### Análise de documentos com IA

Visualização integrada do PDF e assistente inteligente para perguntas contextualizadas sobre o documento.

![Análise de documentos com IA](docs/images/document-analysis.png)

## Funcionalidades

- **Upload de documentos:** envio de arquivos PDF com validação de formato e tamanho.
- **Resumos inteligentes:** geração automática de resumos utilizando IA.
- **Chat contextual:** perguntas e respostas baseadas no conteúdo do documento.
- **RAG:** recuperação semântica de informações relevantes com ChromaDB.
- **Múltiplos provedores de IA:** integração com Google Gemini e Ollama.
- **Fallback de IA:** alternativa de processamento local quando o provedor principal está indisponível.
- **Histórico de documentos:** armazenamento e consulta dos documentos enviados.
- **Visualização integrada:** leitura do PDF diretamente na aplicação.

## Tecnologias

| Área | Tecnologias |
|---|---|
| Frontend | React, TypeScript, Vite |
| Backend | Python, FastAPI |
| Banco de dados | SQLite, SQLAlchemy |
| Processamento de PDF | PyMuPDF |
| Banco vetorial | ChromaDB |
| Inteligência Artificial | Google Gemini, Ollama |
| Embeddings | nomic-embed-text |

## Arquitetura do projeto

O projeto possui uma arquitetura separada entre frontend e backend, facilitando a manutenção e evolução da aplicação.

```text
PDFMindIA/
│
├── backend/
│   ├── models/
│   ├── providers/
│   ├── routers/
│   ├── schemas/
│   ├── services/
│   ├── storage/
│   ├── main.py
│   ├── database.py
│   ├── requirements.txt
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── services/
│   │   ├── types/
│   │   └── App.tsx
│   ├── package.json
│   └── index.html
│
├── docs/
│   └── images/
│       ├── home.png
│       └── document-analysis.png
│
├── .gitignore
└── README.md
```

## Como funciona o RAG?

O PDFMindIA utiliza Retrieval-Augmented Generation para fornecer respostas contextualizadas a partir dos documentos enviados.

O fluxo funciona da seguinte maneira:

1. O usuário envia um documento PDF.
2. O backend extrai o texto utilizando PyMuPDF.
3. O conteúdo é dividido em pequenos blocos (*chunks*).
4. São gerados embeddings para representar semanticamente cada bloco.
5. Os vetores são armazenados no ChromaDB.
6. Quando uma pergunta é enviada, o sistema recupera os trechos mais relevantes.
7. O contexto recuperado é utilizado pelo modelo de IA para gerar uma resposta baseada no documento.

## Instalação e execução

### Pré-requisitos

- Python instalado.
- Node.js e npm.
- Ollama instalado.
- Git.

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

Crie o arquivo de configuração:

```powershell
Copy-Item .env.example .env
```

Configure suas variáveis de ambiente no arquivo `.env`:

```env
GEMINI_API_KEY=sua_chave_aqui
GEMINI_MODEL=gemini-3.8-flash

OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=llama3.2:latest
```

A chave do Gemini pode ser obtida no [Google AI Studio](https://aistudio.google.com/).

**Importante:** mantenha suas chaves de API privadas e nunca publique o arquivo `.env`.

### 3. Configurar os modelos locais

Com o Ollama instalado, baixe os modelos:

```bash
ollama pull llama3.2:latest
```

```bash
ollama pull nomic-embed-text:latest
```

O modelo `llama3.2` é utilizado para geração de respostas localmente, enquanto `nomic-embed-text` é utilizado para geração de embeddings.

### 4. Executar o Backend

Dentro da pasta `backend`, execute:

```bash
uvicorn main:app --reload
```

Backend:

http://localhost:8000

Documentação interativa da API:

http://localhost:8000/docs

### 5. Configurar e executar o Frontend

Abra outro terminal e acesse a pasta `frontend`:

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

Frontend:

http://localhost:5173

## Objetivo do projeto

O PDFMindIA foi desenvolvido como projeto de portfólio, com o objetivo de aplicar conhecimentos de desenvolvimento Full Stack, integração com APIs de Inteligência Artificial, bancos de dados vetoriais e técnicas de RAG.

O projeto também representa uma oportunidade de aprofundar conhecimentos em Python, React, arquitetura de software e aplicações práticas de IA Generativa.

## Autor

**Lucas Mendonça Silva**

Desenvolvedor interessado em desenvolvimento Full Stack, Inteligência Artificial e automação.

- GitHub: [HiLucasSilva](https://github.com/HiLucasSilva)
- Projeto: [PDFMindIA](https://github.com/HiLucasSilva/PDFMindIA)

---

*PDFMindIA — Transformando documentos em conhecimento.*