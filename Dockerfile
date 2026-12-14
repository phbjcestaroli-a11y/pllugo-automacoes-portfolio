# Usa a imagem oficial do Playwright — já tem Chromium + todas as dependências Linux
FROM mcr.microsoft.com/playwright:v1.62.0-jammy

WORKDIR /app

# Instala dependências do Node.js
COPY package*.json ./
RUN npm ci

# Copia o código
COPY . .

# Gera o build do frontend (React → /dist)
RUN npm run build

# Pasta de outputs (planilhas baixadas pelo robô)
RUN mkdir -p outputs

# Porta do servidor
EXPOSE 3001

# Variáveis de ambiente
ENV NODE_ENV=production

# Inicia o servidor Express (serve o frontend + API)
CMD ["npm", "run", "start"]
