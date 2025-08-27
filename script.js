document.addEventListener('DOMContentLoaded', () => {
    // --- Referências aos elementos ---
    const carroVermelho = document.getElementById('carro-vermelho');
    const carroAmarelo = document.getElementById('carro-amarelo');
    const carroVerde = document.getElementById('carro-verde');
    const pedestreVermelho = document.getElementById('pedestre-vermelho');
    const pedestreVerde = document.getElementById('pedestre-verde');
    const botaoPedestre = document.getElementById('botao-pedestre');
    const rua = document.querySelector('.rua');
    const pedestreModelo = document.getElementById('pedestre-modelo');
    const world = document.querySelector('.world');
    const faixaPedestres = document.querySelector('.faixa-pedestres');

    let isCrossing = false;
    let pedestresEsperando = [];
    const MAX_CARROS = 7;

    // --- Lógica Principal do Semáforo ---
    botaoPedestre.addEventListener('click', () => {
        if (!isCrossing && pedestresEsperando.length > 0) {
            isCrossing = true;
            botaoPedestre.disabled = true;
            iniciarTravessia();
        }
    });

    function iniciarTravessia() {
        // Carro de verde para amarelo
        setTimeout(() => {
            carroVerde.classList.remove('ativa');
            carroAmarelo.classList.add('ativa');
            pararCarrosNoSemaforo();
        }, 500);

        // Carro de amarelo para vermelho e pedestre para verde
        setTimeout(() => {
            carroAmarelo.classList.remove('ativa');
            carroVermelho.classList.add('ativa');
            pedestreVermelho.classList.remove('ativa');
            pedestreVerde.classList.add('ativa');
            
            pedestresEsperando.forEach((pedestre, index) => {
                setTimeout(() => {
                    pedestre.classList.remove('esperando');
                    pedestre.classList.add('andando');
                    pedestre.addEventListener('animationend', () => pedestre.remove());
                }, index * 500);
            });
        }, 2500);

        const duracaoAnimacaoPedestre = 10000;
        const tempoTotalTravessia = duracaoAnimacaoPedestre + (pedestresEsperando.length * 500);

        setTimeout(() => {
            pedestreVerde.classList.remove('ativa');
            pedestreVermelho.classList.add('ativa');
            pedestresEsperando = [];

            // Sinal vermelho (carros) -> Amarelo (carros)
            setTimeout(() => {
                carroVermelho.classList.remove('ativa');
                carroAmarelo.classList.add('ativa');
            }, 1000);

            // Sinal amarelo para verde (carros)
            setTimeout(() => {
                carroAmarelo.classList.remove('ativa');
                carroVerde.classList.add('ativa');
                retomarCarrosNoSemaforo();
                isCrossing = false;
                if (pedestresEsperando.length === 0) {
                    botaoPedestre.disabled = true;
                }
            }, 3000);
        }, tempoTotalTravessia);
    }

    // --- Lógica de Geração de Pedestres ---
    function gerarPedestreNaEspera() {
        if (isCrossing || pedestresEsperando.length >= 5) return;

        const novoPedestre = criarPedestreBase();
        novoPedestre.classList.add('esperando');

        const faixaX = faixaPedestres.offsetLeft + (faixaPedestres.offsetWidth / 2);
        const offsetX = Math.random() * 40 - 20;
        
    
        const calcadaInferior = document.querySelector('.calçada.inferior');
        novoPedestre.style.left = `${faixaX - (novoPedestre.offsetWidth / 2) + offsetX}px`;
        novoPedestre.style.top = `${calcadaInferior.offsetTop - novoPedestre.offsetHeight + 5 + (Math.random() * 10)}px`; // Posição na beira da calçada INFERIOR


        world.appendChild(novoPedestre);
        pedestresEsperando.push(novoPedestre);
        
        if (!isCrossing) botaoPedestre.disabled = false;
    }

    function gerarPedestrePasseando() {
        const novoPedestre = criarPedestreBase();
        novoPedestre.classList.add('passeando');

        if (Math.random() > 0.5) { // Calçada inferior
            const calcadaInferior = document.querySelector('.calçada.inferior');
            novoPedestre.style.top = `${calcadaInferior.offsetTop + Math.random() * 20}px`;
            novoPedestre.classList.add('calcada-inferior');
        } else { // Calçada superior
            const calcadaSuperior = document.querySelector('.calçada.superior');
            novoPedestre.style.top = `${calcadaSuperior.offsetTop + Math.random() * 20}px`;
            novoPedestre.classList.add('calcada-superior');
        }
        
        novoPedestre.addEventListener('animationend', () => novoPedestre.remove());
        world.appendChild(novoPedestre);
    }

    function criarPedestreBase() {
        const pedestre = pedestreModelo.cloneNode(true);
        pedestre.removeAttribute('id');
        pedestre.classList.add('pedestre');
        
        const coresCamisa = ['#c62828', '#1565c0', '#00695c', '#f57f17', '#5d4037', '#6a1b9a', '#2e7d32'];
        const coresCalca = ['#283593', '#37474f', '#212121', '#4e342e'];
        
        const camisa = pedestre.querySelector('.pedestre-torso');
        const bracos = pedestre.querySelectorAll('.pedestre-braco');
        const pernas = pedestre.querySelectorAll('.pedestre-perna');
        const corCamisa = coresCamisa[Math.floor(Math.random() * coresCamisa.length)];
        camisa.style.backgroundColor = corCamisa;
        bracos.forEach(braco => braco.style.backgroundColor = corCamisa);
        const corCalca = coresCalca[Math.floor(Math.random() * coresCalca.length)];
        pernas.forEach(perna => perna.style.backgroundColor = corCalca);

        return pedestre;
    }
    
    // --- Lógica dos Carros ---
    function criarCarro() {
        const carrosAtuais = document.querySelectorAll('.carro').length;
        if (carrosAtuais >= MAX_CARROS) return;

        const carro = document.createElement('div');
        carro.classList.add('carro');
        
        const carroDesign = document.createElement('div');
        carroDesign.classList.add('carro-design');
        const carroBase = document.createElement('div');
        carroBase.classList.add('carro-base');
        const carroCabine = document.createElement('div');
        carroCabine.classList.add('carro-cabine');
        const janelaDianteira = document.createElement('div');
        janelaDianteira.classList.add('carro-janela');
        const janelaTraseira = document.createElement('div');
        janelaTraseira.classList.add('carro-janela', 'traseira');
        carroCabine.appendChild(janelaDianteira);
        carroCabine.appendChild(janelaTraseira);
        const rodaDianteira = document.createElement('div');
        rodaDianteira.classList.add('carro-roda', 'dianteira');
        const rodaTraseira = document.createElement('div');
        rodaTraseira.classList.add('carro-roda', 'traseira');
        carroDesign.appendChild(carroBase);
        carroDesign.appendChild(carroCabine);
        carro.appendChild(rodaDianteira);
        carro.appendChild(rodaTraseira);
        carro.appendChild(carroDesign);
        const cores = ['#c62828', '#283593', '#f57f17', '#00695c', '#5d4037', '#e91e63'];
        const velocidade = Math.random() * (12 - 8) + 8;
        carroBase.style.backgroundColor = cores[Math.floor(Math.random() * cores.length)];
        carro.style.animationDuration = `${velocidade}s`;
        const ruaTop = rua.offsetTop;
        if (Math.random() > 0.5) {
            carro.style.top = `${ruaTop + 20}px`; // Pista de cima
        } else {
            carro.style.top = `${ruaTop + 100}px`; // Pista de baixo
        }
        world.appendChild(carro);
        
        if (!carroVerde.classList.contains('ativa')) {
            carro.classList.add('parado');
        }
        
        carro.addEventListener('animationend', () => carro.remove());
    }

    function pararCarrosNoSemaforo() {
        const limiteParada = faixaPedestres.offsetLeft - 20; 
        document.querySelectorAll('.carro').forEach(carro => {
            const frenteCarro = carro.offsetLeft + carro.offsetWidth;
            if (frenteCarro > limiteParada && carro.offsetLeft < (limiteParada + 100)) {
                 carro.classList.add('parado');
            }
        });
    }

    function retomarCarrosNoSemaforo() {
        document.querySelectorAll('.carro').forEach(carro => {
            carro.classList.remove('parado');
        });
    }

    // --- Inicialização do sistema ---
    botaoPedestre.disabled = true; 
    setInterval(gerarPedestreNaEspera, 4000);
    setInterval(gerarPedestrePasseando, 3000);
    setInterval(criarCarro, 2000);
});