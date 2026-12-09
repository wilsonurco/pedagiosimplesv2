# Compartilhamento opcional na adesão à TAG

Implementação de 2026-12-09 no Pedágio Simples.

O CTA do dashboard e da confirmação de pagamento abre o mesmo modal. Fechar mantém o usuário no Pedágio Simples. Os dois botões do modal abrem imediatamente, em nova aba, o mesmo endereço exato:

`https://web.movemais.com/para-voce?utm_source=pedagiosimples#planos`

O aceite não acrescenta parâmetros, não espera confirmação de preenchimento e não fecha a página de planos após um tempo limite. A recusa não envia dados nem instala ouvinte de transferência. O modal inclui menção à LGPD e o [Aviso de Privacidade da Move Mais](https://web.movemais.com/api/documentos/politica-de-privacidade), em nova aba.

## Transferência opcional ainda depende do destino

O site Move Mais precisa implementar um receptor compatível para aproveitar o cadastro. O projeto `~/novo-site-mm` permanece sem alterações nesta tarefa; a transferência real não foi validada em produção. A ausência de receptor não causa erro nem impede a navegação para os planos.

Somente após o aceite, o remetente mantém por até 15 segundos um ouvinte em memória:

1. O destino deve verificar uma lista explícita de origens autorizadas e `event.source === window.opener`, e anunciar `{ type: 'mm:adesao:pronto', version: 1 }` à origem exata do Pedágio Simples.
2. O Pedágio Simples confere a origem `https://web.movemais.com` e a referência da aba antes de enviar, uma única vez, `{ type: 'ps:adesao:preencher', version: 1, dados, consentimento }` à origem exata. `dados` permite apenas `nome`, `cpf`, `dataNascimento`, `email`, `telefone`, `cep`, `endereco`, `numero`, `complemento`, `bairro`, `cidade`, `estado` presentes no cadastro da sessão.
3. O receptor deve tratar os campos como entrada não confiável, preservar edição do usuário e o preenchimento entre a página de planos e a adesão, manter as validações normais e permitir revisão, sem marcar termos ou outros consentimentos. No projeto local, mapear `dataNascimento` para `nascimento` e `estado` para `uf`.
4. O receptor responde `{ type: 'mm:adesao:recebido', version: 1 }` à origem exata e remove seu vínculo com o opener.
5. O remetente remove o ouvinte após confirmação, cancelamento ou 15 segundos, sem fechar a nova aba nem apresentar erro por ausência de receptor.

Senha, veículo e pagamento não entram no envio. Nenhum dado pessoal é colocado em URL, localStorage ou sessionStorage pelo remetente. O metadado em memória não constitui registro persistente de consentimento nem avaliação jurídica de conformidade.

## Histórico

- 2026-12-09: Wilson definiu a página de planos acima como destino idêntico dos dois botões. Substituiu a navegação para `/adesao` e a espera obrigatória por confirmação, que causava erro quando o receptor não estava implementado.
