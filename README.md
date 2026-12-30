# Bicicleta Ergométrica Spinning Profissional

Projeto reestruturado em **HTML, CSS e JavaScript puros**, sem dependências de build ou bundles minificados.

## Estrutura de Arquivos

```text
bicicleta-ergometrica/
├── index.html        # Marcação semântica e limpa
├── css/
│   └── styles.css    # Estilos organizados por seção com variáveis CSS
├── js/
│   └── main.js       # Galeria, cronômetro, data de entrega, avaliações, carrinho e checkout
└── images/           # Pasta para as imagens do produto e avaliações (ver aviso abaixo)
```

## Aviso sobre as Imagens

No `.zip` original (gerado pelo `saveweb2zip`), todos os arquivos dentro de `images/` vieram corrompidos com apenas 9 bytes (o texto `"Not found"`).  
Para que as fotos apareçam corretamente, adicione os arquivos abaixo na pasta `images/`:

- **Produto (galeria):** `bike1.webp` até `bike9.webp`
- **Fotos das avaliações:** `rev1.webp` até `rev5.webp`
- **Avatares das avaliações:** `avatar-rafael.jpg`, `avatar-vinicius.jpg`, `avatar-diego.jpg`, `avatar-lucash.jpg`, `avatar-marcos.jpg`, `avatar-fernanda.jpg`, `avatar-paulo.jpg`, `avatar-camila.jpg`

## Como editar rapidamente

No topo de `js/main.js`, o objeto `CONFIG` centraliza:
- `checkoutUrl`: link do botão **COMPRAR**
- `countdownSeconds`: tempo inicial da oferta relâmpago (padrão: `300` = 5 minutos)
- `initialVisibleReviews`: quantidade de avaliações exibidas antes de clicar em "Ver mais"
- `storeName`: nome exibido na notificação ao seguir a loja
