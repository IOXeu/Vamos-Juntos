# Vamos Juntos — Módulo de Voz

Primeira versão do módulo compartilhado pelos produtos **Vamos Juntos Pessoal** e **Vamos Juntos Empresas**.

## Modalidade A incluída
- Seleção do produto.
- Edição de título e mensagem escrita.
- Upload de imagem JPG, PNG ou WEBP (até 10 MB).
- Upload de áudio existente.
- Gravação pelo microfone em navegadores compatíveis.
- Prévia do cartão e reprodução do áudio.
- **Enviar pelo WhatsApp:** usa o compartilhamento nativo do dispositivo para enviar imagem e áudio juntos e permitir a escolha do contato. O aplicativo não lê a agenda telefônica.
- **Arquivar cartão e áudio:** gera um único ZIP com a imagem PNG e o áudio original.
- Se o navegador não oferecer compartilhamento nativo de arquivos, o sistema baixa o ZIP e abre o WhatsApp para anexação manual.

## Como testar
1. Extraia o ZIP.
2. Abra `index.html` no navegador.
3. Para testar gravação de microfone, use HTTPS ou localhost e autorize o microfone.

Não requer instalação de dependências.

## Limitações desta versão
- Não inclui síntese de voz por IA; aceita gravação humana ou arquivo de áudio pronto.
- O compartilhamento nativo depende do suporte do navegador e do sistema operacional. No fallback para computador/navegador incompatível, o usuário anexa o ZIP manualmente no WhatsApp.
- Não há contas, banco de dados, hospedagem ou armazenamento permanente. O processamento ocorre localmente no navegador.
- Modalidades B e C estão reservadas para etapas futuras.

## Próxima etapa técnica
Definir o provedor de voz IA e implementar backend seguro, mantendo chaves de API fora do navegador, autenticação, limites de uso e controles de custo.
