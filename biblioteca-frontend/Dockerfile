FROM node:18

WORKDIR /app

# Copia apenas os arquivos de dependências primeiro
COPY package*.json ./

# Instala as dependências
RUN npm install

# Copia o restante dos arquivos
COPY . .

# Garante que as permissões de execução existam
RUN chmod +x node_modules/.bin/vite

# Expõe a porta
EXPOSE 5173

# Adicione esta linha antes do CMD
ENV PATH /app/node_modules/.bin:$PATH

# Agora o container achará o 'vite' em qualquer lugar
CMD npm run dev