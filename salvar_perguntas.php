<?php
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $dadosJson = file_get_contents('php://input');

    if (!$dadosJson) {
        http_response_code(400);
        echo json_encode(['status' => 'erro', 'mensagem' => 'Nenhum dado recebido.']);
        exit;
    }

    // Caminho do arquivo onde os dados serão salvos
    $caminhoArquivo = 'perguntas-exemplo.json';

    // Tenta salvar os dados no arquivo
    if (file_put_contents($caminhoArquivo, $dadosJson)) {
        echo json_encode(['status' => 'sucesso', 'mensagem' => 'Perguntas salvas com sucesso.']);
    } else {
        http_response_code(500);
        echo json_encode(['status' => 'erro', 'mensagem' => 'Erro ao salvar o arquivo.']);
    }
} else {
    http_response_code(405);
    echo json_encode(['status' => 'erro', 'mensagem' => 'Método não permitido.']);
}
