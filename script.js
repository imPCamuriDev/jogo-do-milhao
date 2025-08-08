class JogoDoMilhao {
    constructor() {
        this.perguntas = [];
        this.perguntaAtual = 0;
        this.pontuacao = 0;
        this.perguntasJogo = [];
        this.respostaSelecionada = false;
        
        this.inicializarEventos();
        this.carregarPerguntasDoJSON();
        this.mostrarTelaJogo();
        this.criarParticulas();
    }

    inicializarEventos() {
        // Navegação
        document.getElementById('btnCadastro').addEventListener('click', () => this.mostrarTelaCadastro());
        document.getElementById('btnJogar').addEventListener('click', () => this.mostrarTelaJogo());
        document.getElementById('btnImportar').addEventListener('click', () => this.importarJSON());
        document.getElementById('btnExportar').addEventListener('click', () => this.exportarJSON());
        
        // Cadastro
        document.getElementById('formCadastro').addEventListener('submit', (e) => this.cadastrarPergunta(e));
        
        // Jogo
        document.getElementById('btnIniciarJogo').addEventListener('click', () => this.iniciarJogo());
        document.getElementById('btnProximaPergunta').addEventListener('click', () => this.proximaPergunta());
        document.getElementById('btnReiniciar').addEventListener('click', () => this.reiniciarJogo());
        document.getElementById('btnJogarNovamente').addEventListener('click', () => this.reiniciarJogo());
        
        // Import file
        document.getElementById('fileInput').addEventListener('change', (e) => this.lerArquivoJSON(e));
    }

    criarParticulas() {
        const particlesContainer = document.getElementById('particles');
        
        for (let i = 0; i < 50; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';
            particle.style.left = Math.random() * 100 + '%';
            particle.style.animationDelay = Math.random() * 3 + 's';
            particle.style.animationDuration = (Math.random() * 3 + 2) + 's';
            particlesContainer.appendChild(particle);
        }
    }

    async carregarPerguntasDoJSON() {
        try {
            const response = await fetch('./perguntas-exemplo.json');
            if (response.ok) {
                this.perguntas = await response.json();
                this.atualizarListaPerguntas();
                this.mostrarNotificacao(`${this.perguntas.length} perguntas carregadas do JSON!`, 'success');
            } else {
                this.perguntas = [];
                this.atualizarListaPerguntas();
                this.mostrarNotificacao('Arquivo JSON não encontrado. Cadastre suas perguntas!', 'error');
            }
        } catch (error) {
            this.perguntas = [];
            this.atualizarListaPerguntas();
            this.mostrarNotificacao('Erro ao carregar perguntas do JSON!', 'error');
        }
    }

    async salvarPerguntasNoJSON() {
        try {
            const response = await fetch('salvar_perguntas.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(this.perguntas)
            });
    
            const resultado = await response.json();
    
            if (response.ok && resultado.status === 'sucesso') {
                this.mostrarNotificacao('Perguntas salvas no servidor com sucesso!', 'success');
            } else {
                this.mostrarNotificacao('Erro ao salvar no servidor: ' + resultado.mensagem, 'error');
            }
        } catch (error) {
            this.mostrarNotificacao('Erro na comunicação com o servidor!', 'error');
        }
    }
    

    exportarJSON() {
        const dataStr = JSON.stringify(this.perguntas, null, 2);
        const dataBlob = new Blob([dataStr], {type: 'application/json'});
        
        const link = document.createElement('a');
        link.href = URL.createObjectURL(dataBlob);
        link.download = 'perguntas-jogo-milhao.json';
        link.click();
        
        this.mostrarNotificacao('Arquivo JSON exportado com sucesso!', 'success');
    }

    importarJSON() {
        document.getElementById('fileInput').click();
    }

    lerArquivoJSON(event) {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const perguntasImportadas = JSON.parse(e.target.result);
                
                // Validar estrutura das perguntas
                if (this.validarPerguntasJSON(perguntasImportadas)) {
                    this.perguntas = perguntasImportadas;
                    this.atualizarListaPerguntas();
                    this.mostrarNotificacao('Perguntas importadas com sucesso!', 'success');
                } else {
                    this.mostrarNotificacao('Formato de arquivo inválido!', 'error');
                }
            } catch (error) {
                this.mostrarNotificacao('Erro ao ler o arquivo JSON!', 'error');
            }
        };
        reader.readAsText(file);
    }

    validarPerguntasJSON(perguntas) {
        if (!Array.isArray(perguntas)) return false;
        
        return perguntas.every(pergunta => 
            pergunta.hasOwnProperty('pergunta') &&
            pergunta.hasOwnProperty('opcoes') &&
            pergunta.hasOwnProperty('respostaCorreta') &&
            pergunta.opcoes.hasOwnProperty('A') &&
            pergunta.opcoes.hasOwnProperty('B') &&
            pergunta.opcoes.hasOwnProperty('C') &&
            pergunta.opcoes.hasOwnProperty('D') &&
            ['A', 'B', 'C', 'D'].includes(pergunta.respostaCorreta)
        );
    }

    mostrarNotificacao(mensagem, tipo) {
        const notificacao = document.createElement('div');
        notificacao.className = `fixed top-4 right-4 z-50 p-4 rounded-xl font-semibold text-white transform translate-x-full transition-transform duration-300 ${
            tipo === 'success' ? 'bg-green-600' : 'bg-red-600'
        }`;
        notificacao.innerHTML = `
            <i class="fas fa-${tipo === 'success' ? 'check' : 'times'} mr-2"></i>
            ${mensagem}
        `;
        
        document.body.appendChild(notificacao);
        
        setTimeout(() => {
            notificacao.classList.remove('translate-x-full');
        }, 100);
        
        setTimeout(() => {
            notificacao.classList.add('translate-x-full');
            setTimeout(() => {
                document.body.removeChild(notificacao);
            }, 300);
        }, 3000);
    }

    cadastrarPergunta(e) {
        e.preventDefault();
        
        const pergunta = document.getElementById('pergunta').value.trim();
        const opcaoA = document.getElementById('opcaoA').value.trim();
        const opcaoB = document.getElementById('opcaoB').value.trim();
        const opcaoC = document.getElementById('opcaoC').value.trim();
        const opcaoD = document.getElementById('opcaoD').value.trim();
        const respostaCorreta = document.getElementById('respostaCorreta').value;

        if (!pergunta || !opcaoA || !opcaoB || !opcaoC || !opcaoD || !respostaCorreta) {
            this.mostrarNotificacao('Por favor, preencha todos os campos!', 'error');
            return;
        }

        const novaPergunta = {
            id: Date.now(),
            pergunta,
            opcoes: { A: opcaoA, B: opcaoB, C: opcaoC, D: opcaoD },
            respostaCorreta
        };

        this.perguntas.push(novaPergunta);
        this.salvarPerguntasNoJSON();
        this.atualizarListaPerguntas();

        // Limpar formulário com animação
        document.getElementById('formCadastro').reset();
        
        this.mostrarNotificacao('Pergunta cadastrada com sucesso!', 'success');
    }

    atualizarListaPerguntas() {
        const lista = document.getElementById('listaPerguntas');
        lista.innerHTML = '';

        if (this.perguntas.length === 0) {
            lista.innerHTML = `
                <div class="text-center py-12">
                    <i class="fas fa-question-circle text-6xl text-gray-500 mb-4"></i>
                    <p class="text-gray-400 text-xl">Nenhuma pergunta cadastrada ainda.</p>
                </div>
            `;
            return;
        }

        this.perguntas.forEach((pergunta, index) => {
            const div = document.createElement('div');
            div.className = 'glass-effect p-6 rounded-xl border border-gold/20 animate-slide-up';
            div.style.animationDelay = `${index * 0.1}s`;
            div.innerHTML = `
                <div class="flex justify-between items-start">
                    <div class="flex-1">
                        <div class="flex items-center mb-4">
                            <div class="w-8 h-8 bg-gold text-dark-blue rounded-full flex items-center justify-center font-bold mr-3">
                                ${index + 1}
                            </div>
                            <h4 class="font-bold text-xl text-gold">${pergunta.pergunta}</h4>
                        </div>
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm mb-4">
                            <div class="flex items-center p-2 bg-green-900/30 rounded-lg">
                                <span class="text-green-400 font-bold mr-2">A)</span>
                                <span>${pergunta.opcoes.A}</span>
                            </div>
                            <div class="flex items-center p-2 bg-blue-900/30 rounded-lg">
                                <span class="text-blue-400 font-bold mr-2">B)</span>
                                <span>${pergunta.opcoes.B}</span>
                            </div>
                            <div class="flex items-center p-2 bg-yellow-900/30 rounded-lg">
                                <span class="text-yellow-400 font-bold mr-2">C)</span>
                                <span>${pergunta.opcoes.C}</span>
                            </div>
                            <div class="flex items-center p-2 bg-red-900/30 rounded-lg">
                                <span class="text-red-400 font-bold mr-2">D)</span>
                                <span>${pergunta.opcoes.D}</span>
                            </div>
                        </div>
                        <div class="flex items-center p-3 bg-green-600/20 rounded-lg border border-green-500/30">
                            <i class="fas fa-check-circle text-green-400 mr-2"></i>
                            <span class="text-green-400 font-semibold">Resposta Correta: ${pergunta.respostaCorreta}) ${pergunta.opcoes[pergunta.respostaCorreta]}</span>
                        </div>
                    </div>
                    <button onclick="jogo.excluirPergunta(${pergunta.id})" class="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-semibold transition-all duration-300 transform hover:scale-105 ml-4">
                        <i class="fas fa-trash mr-1"></i>Excluir
                    </button>
                </div>
            `;
            lista.appendChild(div);
        });
    }

    excluirPergunta(id) {
        if (confirm('Tem certeza que deseja excluir esta pergunta?')) {
            this.perguntas = this.perguntas.filter(p => p.id !== id);
            this.salvarPerguntasNoJSON();
            this.atualizarListaPerguntas();
        }
    }

    mostrarTelaCadastro() {
        document.getElementById('telaCadastro').classList.remove('hidden');
        document.getElementById('telaJogo').classList.add('hidden');
    }

    mostrarTelaJogo() {
        document.getElementById('telaCadastro').classList.add('hidden');
        document.getElementById('telaJogo').classList.remove('hidden');
    }

    iniciarJogo() {
        if (this.perguntas.length === 0) {
            this.mostrarNotificacao('Cadastre algumas perguntas antes de jogar!', 'error');
            return;
        }

        this.perguntaAtual = 0;
        this.pontuacao = 0;
        this.perguntasJogo = [...this.perguntas].sort(() => Math.random() - 0.5);
        this.respostaSelecionada = false;

        document.getElementById('mensagemInicial').classList.add('hidden');
        document.getElementById('resultadoFinal').classList.add('hidden');
        document.getElementById('areaPergunta').classList.remove('hidden');

        this.mostrarPergunta();
    }

    mostrarPergunta() {
        if (this.perguntaAtual >= this.perguntasJogo.length) {
            this.finalizarJogo(true);
            return;
        }

        const pergunta = this.perguntasJogo[this.perguntaAtual];
        
        document.getElementById('numeroPergunta').textContent = this.perguntaAtual + 1;
        document.getElementById('totalPerguntas').textContent = this.perguntasJogo.length;
        document.getElementById('pontuacao').textContent = this.pontuacao;
        document.getElementById('textoPergunta').textContent = pergunta.pergunta;

        const opcoesContainer = document.getElementById('opcoes');
        opcoesContainer.innerHTML = '';

        const cores = ['green', 'blue', 'yellow', 'red'];
        ['A', 'B', 'C', 'D'].forEach((letra, index) => {
            const button = document.createElement('button');
            button.className = `option-button glass-effect hover:bg-white/10 text-white p-6 rounded-xl text-left transition-all duration-300 transform hover:scale-105 border-2 border-transparent hover:border-${cores[index]}-400/50`;
            button.innerHTML = `
                <div class="flex items-center">
                    <div class="w-10 h-10 bg-${cores[index]}-600 text-white rounded-full flex items-center justify-center font-bold mr-4 text-lg">
                        ${letra}
                    </div>
                    <span class="text-lg font-medium">${pergunta.opcoes[letra]}</span>
                </div>
            `;
            button.addEventListener('click', () => this.selecionarResposta(letra));
            opcoesContainer.appendChild(button);
        });

        // Esconder botões de navegação
        document.getElementById('btnProximaPergunta').classList.add('hidden');
        document.getElementById('btnReiniciar').classList.add('hidden');
        this.respostaSelecionada = false;
    }

    selecionarResposta(letraSelecionada) {
        if (this.respostaSelecionada) return;
        
        this.respostaSelecionada = true;
        const pergunta = this.perguntasJogo[this.perguntaAtual];
        const respostaCorreta = pergunta.respostaCorreta;
        
        // Marcar todas as opções
        const opcoes = document.querySelectorAll('.option-button');
        opcoes.forEach((opcao, index) => {
            const letra = ['A', 'B', 'C', 'D'][index];
            opcao.style.pointerEvents = 'none';
            
            if (letra === respostaCorreta) {
                // Resposta correta sempre verde
                opcao.classList.add('correct-answer');
                opcao.classList.remove('glass-effect');
            } else if (letra === letraSelecionada) {
                // Resposta selecionada incorreta fica vermelha
                opcao.classList.add('wrong-answer');
                opcao.classList.remove('glass-effect');
            } else {
                // Outras opções ficam mais escuras
                opcao.classList.add('opacity-30');
            }
        });

        // Verificar se acertou
        if (letraSelecionada === respostaCorreta) {
            this.pontuacao += 1000;
            document.getElementById('pontuacao').textContent = this.pontuacao;
            
            // Efeito de sucesso
            setTimeout(() => {
                this.criarEfeitoSucesso();
            }, 500);
        } else {
            // Se errou, encerra o jogo
            setTimeout(() => this.finalizarJogo(false), 2000);
            return;
        }

        // Mostrar botão para próxima pergunta
        setTimeout(() => {
            document.getElementById('btnProximaPergunta').classList.remove('hidden');
        }, 1500);
    }

    criarEfeitoSucesso() {
        // Criar confetes
        for (let i = 0; i < 20; i++) {
            const confete = document.createElement('div');
            confete.className = 'fixed w-2 h-2 bg-gold rounded-full pointer-events-none z-50';
            confete.style.left = Math.random() * window.innerWidth + 'px';
            confete.style.top = '-10px';
            confete.style.animation = `particle ${Math.random() * 2 + 1}s linear forwards`;
            document.body.appendChild(confete);
            
            setTimeout(() => {
                document.body.removeChild(confete);
            }, 3000);
        }
    }

    proximaPergunta() {
        this.perguntaAtual++;
        this.mostrarPergunta();
    }

    finalizarJogo(completou) {
        document.getElementById('areaPergunta').classList.add('hidden');
        document.getElementById('resultadoFinal').classList.remove('hidden');
        
        const titulo = document.getElementById('tituloResultado');
        const mensagem = document.getElementById('mensagemResultado');
        const icone = document.getElementById('iconResultado');
        
        if (completou) {
            titulo.textContent = '🎉 Parabéns! Você é um Milionário!';
            titulo.className = 'text-5xl font-bold mb-6 bg-gradient-to-r from-gold to-yellow-400 bg-clip-text text-transparent';
            mensagem.textContent = `Você respondeu todas as ${this.perguntasJogo.length} perguntas corretamente!`;
            icone.className = 'fas fa-trophy text-gold text-8xl animate-bounce-slow';
            
            // Efeito especial de vitória
            this.criarEfeitoVitoria();
        } else {
            titulo.textContent = '😔 Que pena! Tente novamente!';
            titulo.className = 'text-5xl font-bold mb-6 text-red-400';
            mensagem.textContent = `Você acertou ${this.perguntaAtual} de ${this.perguntasJogo.length} perguntas.`;
            icone.className = 'fas fa-heart-broken text-red-400 text-8xl animate-bounce-slow';
        }
        
        document.getElementById('pontuacaoFinal').textContent = this.pontuacao;
    }

    criarEfeitoVitoria() {
        // Criar muitos confetes dourados
        for (let i = 0; i < 100; i++) {
            setTimeout(() => {
                const confete = document.createElement('div');
                confete.className = 'fixed w-3 h-3 bg-gold rounded-full pointer-events-none z-50';
                confete.style.left = Math.random() * window.innerWidth + 'px';
                confete.style.top = '-10px';
                confete.style.animation = `particle ${Math.random() * 3 + 2}s linear forwards`;
                document.body.appendChild(confete);
                
                setTimeout(() => {
                    if (document.body.contains(confete)) {
                        document.body.removeChild(confete);
                    }
                }, 5000);
            }, i * 50);
        }
    }

    reiniciarJogo() {
        document.getElementById('areaPergunta').classList.add('hidden');
        document.getElementById('resultadoFinal').classList.add('hidden');
        document.getElementById('mensagemInicial').classList.remove('hidden');
        
        this.perguntaAtual = 0;
        this.pontuacao = 0;
        this.respostaSelecionada = false;
    }
}

// Inicializar o jogo
const jogo = new JogoDoMilhao();