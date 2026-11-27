# Painel de Aditivos — SESA/CE

Painel operacional para acompanhamento dos **Termos Aditivos de Prorrogação Contratual** da Secretaria da Saúde do Estado do Ceará (SESA/CE), com esteira visual de etapas, controle manual das etapas do ISGH, histórico de movimentações e consulta ao SUITE.

## Como usar no computador

1. Dê um duplo clique em **`iniciar_painel.bat`**.
2. O painel será aberto automaticamente no navegador com o indicador **Sistema funcionando** no topo.
3. Mantenha a janela do terminal aberta enquanto estiver usando o painel.

## Como publicar a partir do GitHub (Nuvem)

O projeto já está preparado para deploy direto do GitHub em plataformas Python (como **Railway** ou **Render**):

- **Comando de inicialização:** `python servidor.py` (já definido em `Procfile`).
- **Dependências:** nenhuma biblioteca externa necessária (usa apenas Python 3 padrão).
- **Variáveis opcionais:**
  - `PORT`: lida automaticamente da plataforma de hospedagem.
  - `DATA_DIR`: caminho de um volume persistente para manter os dados salvos entre reinicializações.

> **Dica:** recomenda-se manter o repositório como **Privado** no GitHub por conter números de NUPs internos.

## Estrutura do projeto

```text
carrinhos/
├── .gitignore           # Ignora arquivos temporários e dados locais
├── Procfile             # Comando de inicialização para deploy em nuvem
├── requirements.txt     # Marcador de projeto Python (sem dependências externas)
├── iniciar_painel.bat   # Atalho para abrir o painel localmente no Windows
├── servidor.py          # Servidor web e integração com o SUITE
├── README.md            # Este guia
└── web/
    ├── index.html       # Estrutura da página
    ├── tokens.css       # Tokens visuais
    ├── styles.css       # Estilos da interface
    └── app.js           # Comportamento da esteira, controles e histórico
```

## Principais ações

- **Clique no carrinho:** abre o controle rápido para **Retornar** ou **Avançar** em qualquer etapa, ou escolher uma etapa específica.
- **Botões rápidos do ISGH:** movem direto entre a Etapa 3, Etapa 4 (`✓ Concluído`) e Etapa 5 sem telas extras.
- **Consultar SUITE:** atualiza as etapas automaticamente a partir do SUITE, preservando os processos nas etapas manuais do ISGH (4 e 17).
- **Histórico:** exibe o registro cronológico de todas as movimentações realizadas.
