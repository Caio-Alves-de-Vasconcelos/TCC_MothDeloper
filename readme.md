PROJETO MOTHDELOPER | SAGA SENAI 2025

Equipe:

* Andressa Nogueira Gianini
* Caio Alves de Vasconcelos
* Felipe Marcelino Nunes
* Gustavo De Castro Vaz Tostes Teixeira
* Maria Eva Ferreira Preto

Link do projeto na Saga Senai: https://plataforma.gpinovacao.senai.br/plataforma/ideia/272372



Contextualização:

  Neste projeto estão presentes pastas com os códigos-fonte e script do banco de dados da aplicação web desenvolvida pela MothDeloper, umas das equipes participantes da Saga Senai de Inovação 2025 do curso Técnico em Desenvolvimento de Sistemas, pelo Senai Extrema - MG.



Aplicação em si:

  O site é composto por uma interface intuitiva e responsiva que apresenta, na sua página inicial, uma apresentação geral da "Sanctus Panis" - FoodTruck contratante do serviço prestado neste projeto - mostrando opções de cardápio, localização, Instagram e "sobre" da empresa. O usuário, ao clicar em "Cardápio" é levado à página de cardápio do estabelecimento onde pode selecionar seus pedidos e, em seguida, ir para o carrinho e finalizar sua compra. Na página de "Finalização" (acessada quando clica no botão de carrinho) tem todos os pedidos feitos e o valor total a pagar; ainda nessa página o usuário inclui o seu nome no pedido e a forma de pagamento, além de alguma especificidade que queira falar sobre seu lanche (pedir para tirar cebola de um hambúrguer, por exemplo). Após clicar no botão de finalizar, uma notificação aparece na tela informando que seu pedido já foi direcionado à cozinha e também o tempo estimado finalização do mesmo.

  No rodapé da página inicial há um botão direcionado à gerência do negócio, denominado "Administrador". Ao clicar nesse botão é feita a autenticação, exigindo usuário e senha. Após a verificação, se as informações corresponderem com as do banco de dados, o usuário com acesso é direcionado à tela de opções, onde tem três opções para seguir: "Página do atendente", "Adicionar cardápio" e "pedidos clientes". Cada tela dessas citadas têm sua próprias funcionalidades. A página do atendente é direcionada ao atendimento presencial do dos clientes, onde o próprio atendente realiza o pedido do cliente que se direciona ao estabelecimento e realiza seu pedido diretamente com equipe de atendimento. Já a tela de adicionar ao cardápio é a área onde o atendente insere novos produtos ao cardápio virtual do comércio. Nessa tela o atendente insere o código referente ao produto, seleciona a categoria a qual o novo produto está relacionado, o nome do lanche ou bebida, os ingredientes e o preço do mesmo; além disso tem-se a possibilidade de inserir uma imagem representativa do produto. Por fim, a tela de "pedidos clientes" é a área de impressão dos pedidos; nela o atendente verifica todos os detalhes do pedido e clica em imprimir, sendo levado imediatamente à tela de impressão, conectada à impressora do estabelecimento. 



Como testar:
  
  Para testar esse site em seu dispositivo siga esses passos:

1. Baixar o XAMPP, disponível em: https://www.apachefriends.org/pt_br/download.html , depois de baixado entrar no programa XAMPP Control Panel, dar ‘start’ no servidor Apache e no banco de dados MySQL.

2. Em seguida acessar a URL http://localhost/phpmyadmin/ no seu servidor. Clicar na aba ‘SQL’ e colar o conteúdo do arquivo ‘BD.sql’. Primeiro criar o banco de dados ‘*CREATE DATABASE sanctus\_panis;* e clica em executar; depois clicar no banco de dados ‘sanctus\_panis’ ir na aba ‘SQL’ e selecionar a seguinte consulta: ‘*CREATE TABLE usuarios( id INT AUTO\_INCREMENT PRIMARY KEY, nome VARCHAR(50) NOT NULL UNIQUE, senha VARCHAR(255) NOT NULL )ENGINE=INNODB DEFAULT CHARSET=utf8mb4; INSERT INTO `usuarios`(nome, senha) VALUES('adm2', 'adm1234');* . Está pronto o seu banco de dados.

3. Para acessar o site pelo XAMPP: mova o ‘Código final’ para pasta ‘htdocs’ que fica dentro da pasta ‘xampp’ que está localizada no caminho que foi escolhido na hora que estava baixando. Após isso, acessar no navegador http://localhost/C%C3%B3digo%20final ou digitar localhost/Código final





