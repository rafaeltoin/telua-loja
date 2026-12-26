// Tudo o que muda no dia a dia da loja fica neste arquivo.

const LOJA = {
  // Número com DDI e DDD, só dígitos. Exemplo: "5585999990000".
  // Enquanto estiver vazio, o site copia o pedido em vez de abrir o WhatsApp.
  whatsapp: "",
  // Aviso no topo do site. Deixe "" quando a loja estiver valendo.
  aviso: "Site em preparação: peças, cores e preços ainda podem mudar",
};

// Tabela da ficha do macacão longo run. Conferir na peça real antes de publicar.
const MEDIDAS = [
  { tam: "P", de: 34, ate: 36 },
  { tam: "M", de: 38, ate: 40 },
  { tam: "G", de: 42, ate: 44 },
  { tam: "PS", de: 46, ate: 50 },
];

// As peças ficam em pecas.js, gerado pela aba Gestão.

// x e y são a posição do ponto na foto, em %. "video" é opcional.
const FASES = [
  { id: "amanhecer", nome: "Amanhecer", video: "amanhecer",
    frase: "Antes de a cidade acordar, ela já está no parque.",
    pontos: [{ peca: "baby-look", x: 44, y: 35 }, { peca: "short-saia", x: 52, y: 51 }] },
  { id: "sol-alto", nome: "Sol alto", video: "sol-alto",
    frase: "Luz forte, passo firme e o dia inteiro pela frente.",
    pontos: [{ peca: "macacao-longo", x: 49, y: 43 }] },
  { id: "fim-de-tarde", nome: "Fim de tarde",
    frase: "O expediente acabou. Agora o tempo é dela.",
    pontos: [{ peca: "macacao-plus", x: 55, y: 45 }] },
  { id: "noite", nome: "Noite",
    frase: "A lua sobe e o passo fica mais calmo.",
    pontos: [{ peca: "conjunto-run", x: 50, y: 50 }] },
];
