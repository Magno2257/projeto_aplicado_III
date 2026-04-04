📚 Projeto de Gerenciamento de Biblioteca
Este sistema automatiza a administração de acervos escolares, permitindo buscas avançadas, reservas online e controle eficiente de empréstimos e devoluções. A solução foca na segurança dos dados e na acessibilidade entre dispositivos móveis e desktops.

🚀 Rodando localmente
A maneira mais rápida e segura de rodar o projeto com todas as dependências (Banco de Dados, Backend e Frontend) é utilizando o Docker, garantindo que o ambiente seja idêntico em qualquer máquina.

📋 Pré-requisitos
Docker Desktop instalado e em execução.

Git instalado para clonar o repositório.

🛠️ Passo a Passo
Clone o repositório:

Bash
git clone https://github.com/Magno2257/projeto_aplicado_III.git

cd projeto_aplicado_III

Suba o ambiente com Docker Compose:
Este comando irá baixar as imagens, configurar as redes internas e iniciar todos os serviços (Banco de Dados, API e Interface) automaticamente.

Bash

docker-compose up --build

Acesse a aplicação:
Após o carregamento, abra o seu navegador e acesse:

Frontend: http://localhost:3000

Backend (API): http://localhost:5000
