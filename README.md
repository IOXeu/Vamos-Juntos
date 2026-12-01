# Vamos Juntos — Módulo de Voz

Primeira versão do módulo compartilhado pelos produtos **Vamos Juntos Pessoal** e **Vamos Juntos Empresas**.

## Modalidade A incluída
- Seleção do produto.
- Edição de título e mensagem escrita.
- Upload de imagem JPG, PNG ou WEBP (até 10 MB).
- Upload de áudio existente.
- Gravação pelo microfone em navegadores compatíveis.
- Prévia do cartão e reprodução do áudio.
- Exportação da imagem em PNG e do áudio em arquivo separado.
- Compartilhamento nativo quando o navegador aceita os dois arquivos. Caso contrário, os arquivos são baixados e o WhatsApp é aberto para anexação manual.

## Como testar
1. Extraia o ZIP.
2. Abra `index.html` no navegador.
3. Para testar gravação de microfone, use HTTPS ou localhost e autorize o microfone.

Não requer instalação de dependências.

## Limitações desta versão
- Não inclui síntese de voz por IA; aceita gravação humana ou arquivo de áudio pronto.
- O envio direto de anexos pelo WhatsApp não é automatizado. O compartilhamento depende dos recursos do navegador/dispositivo; no fallback, o usuário anexa os dois arquivos.
- Não há contas, banco de dados, hospedagem ou armazenamento permanente. O processamento ocorre localmente no navegador.
- Modalidades B e C estão reservadas para etapas futuras.

## Próxima etapa técnica
Definir o provedor de voz IA e implementar backend seguro, mantendo chaves de API fora do navegador, autenticação, limites de uso e controles de custo.
