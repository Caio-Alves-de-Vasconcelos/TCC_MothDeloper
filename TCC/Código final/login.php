<!--Código PHP-->
<?php
session_start();

#Mensagens de Flash
function add_flash($type, $msg) {
    $_SESSION['flash'][] = ['type' => $type, 'message' => $msg];
}
function render_flashes() {
    if (!empty($_SESSION['flash'])) {
        foreach ($_SESSION['flash'] as $f) {
            echo "<div class='mensagem-login alert-{$f['type']}'>{$f['message']}</div>";
        }
        unset($_SESSION['flash']);
    }
}

/* === CSRF Token === */
if (!isset($_SESSION['csrf_token'])) {
    $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
}
$csrf_token = $_SESSION['csrf_token'];

#Fazendo a conexão com o banco
try {
    $pdo = new PDO("mysql:host=127.0.0.1;dbname=sanctus_panis;charset=utf8mb4", "root", "", [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC
    ]);
} catch (PDOException $e) {
    $pdo = null;
    add_flash('error', 'Erro ao conectar ao banco.');
}

#Processo de login
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $token = $_POST['csrf_token'] ?? '';
    if (!hash_equals($csrf_token, $token)) {
        add_flash('error', 'Falha na validação do formulário.');
    } else {
        #Variaveis com as credenciais do banco
        $nome  = trim($_POST['login'] ?? '');
        $senha = trim($_POST['senha'] ?? '');

        #Erro caso o campo esteja vazio
        if ($nome === '' || $senha === '') {
            add_flash('error', 'Preencha todos os campos.');
        } elseif ($pdo) {
            $stmt = $pdo->prepare("SELECT senha FROM usuarios WHERE nome = :nome");
            $stmt->execute([':nome' => $nome]);
            $user = $stmt->fetch();

            #Validação das credenciais
            if ($user && $senha === $user['senha']) {
                add_flash('success', 'Login realizado com sucesso!');
                header("Location: opcoes.html");
                exit;
            } else {
                add_flash('error', 'Nome ou senha incorretos.');
            }
        }
    }
}
?>

<!--Código HTML-->
<!DOCTYPE html>
<html lang="pt-br">
<head>
    <meta charset="UTF-8">
    <title>Administrador</title>
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <link rel="stylesheet" href="styles_adm.css">
    <link href="https://fonts.googleapis.com/css2?family=Bowlby+One+SC&display=swap" rel="stylesheet">
    <link href="https://fonts.cdnfonts.com/css/norwester" rel="stylesheet">
    <link rel="shortcut icon" href="imagens/favicon.2.ico" type="image/x-icon">
    <meta name="theme-color" content="#f5f5f5">
</head>
<body>
    <header class="cor-cabecalho">
        <div class="Superior_Tela01">
            <div class="logo"><img src="imagens/Logo_sem_fundo.png" alt="Logo Sanctus Panis"></div>
            <h1>ADMINISTRADOR</h1>
            <div class="logo"><img src="imagens/Logo_sem_fundo.png" alt="Logo Sanctus Panis"></div>
        </div>
    </header>

    <section class="voltar-container">
        <a href="index.html" target="_self" class="botao-voltar">
            <img src="./imagens/SetaVoltar.png" alt="ícone de seta voltando">
            <p>Voltar</p>
        </a>
    </section>

    <section class="logo-maior">
        <img src="imagens/Sanctus Panis.png" alt="Logo principal">
    </section>

    <!-- Flash messages -->
    <?php render_flashes(); ?>

    <!-- Formulário de Login -->
    <form class="form-login" method="POST">
        <input type="hidden" name="csrf_token" value="<?= htmlspecialchars($csrf_token) ?>">
        <div class="login">
            <label for="login">Digite o login:</label><br>
            <input type="text" name="login" id="login" required>
        </div>
        <div class="senha">
            <label for="senha">Digite a senha:</label><br>
            <input type="password" name="senha" id="senha" required>
        </div>
        <div class="acessar-container">
            <a href="opcoes.html" target="_self">
              <button class="botao-acessar" id="btnAcessar">Acessar</button>  
            </a>
        </div>
    </form>

    <section class="container-senha-img">
        <div class="perca-senha">
            <p>Em caso de perda da senha, entrar em contato com a</p>
            <img src="./imagens/MothDeloper.png" alt="logo e nome da empresa" class="imagem-nome-logo">
        </div>
    </section>

    <script src="script_adm.js"></script>
</body>
</html>
