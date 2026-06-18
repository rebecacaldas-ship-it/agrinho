document.addEventListener("DOMContentLoaded", () => {
    
    // --- ESTADO INTERNO DO JOGO (PARÂMETROS REATIVOS) ---
    let gameState = {
        solo: 70,
        agua: 60,
        bio: 60,
        lucro: 50,
        turno: 1,
        consequenciaQuimicaAtiva: false // Rastreia se usou agrotóxico no turno
    };

    // Banco de Curiosidades Sustentáveis (Elemento de Aprendizado)
    const curiosidades = [
        "💡 CURIOSIDADE: A rotação de culturas quebra o ciclo de vida de pragas e enriquece o solo naturalmente sem venenos químicos.",
        "💡 CURIOSIDADE: O gotejamento subterrâneo reduz a perda por evaporação em até 45% se comparado com aspersores comuns.",
        "💡 CURIOSIDADE: Insetos benéficos (como microvespas) atacam apenas pragas-alvo, preservando abelhas e a biodiversidade.",
        "💡 CURIOSIDADE: Solos ricos em matéria orgânica funcionam como 'esponjas', retendo água durante secas extremas."
    ];

    // --- ELEMENTOS DO DOM ---
    const domSolo = document.getElementById("stat-solo");
    const domAgua = document.getElementById("stat-agua");
    const domBio = document.getElementById("stat-bio");
    const domLucro = document.getElementById("stat-lucro");
    const domTurno = document.getElementById("txt-turno");
    const mainMonitor = document.getElementById("main-monitor");
    const monitorText = document.getElementById("monitor-text");
    const eventDisplay = document.getElementById("event-display");
    const eventText = document.getElementById("event-text");
    
    // Links de Navegação Mobile
    const menuToggle = document.getElementById("menu-toggle");
    const navLinks = document.getElementById("nav-links");

    menuToggle.addEventListener("click", () => navLinks.classList.toggle("active"));

    // --- ATUALIZAÇÃO REATIVA DOS INDICADORES ---
    function updateDashboard() {
        // Trava os valores limite entre 0 e 100 (exceto dinheiro)
        gameState.solo = Math.max(0, Math.min(100, gameState.solo));
        gameState.agua = Math.max(0, Math.min(100, gameState.agua));
        gameState.bio = Math.max(0, Math.min(100, gameState.bio));

        // Atualiza elementos de texto
        domSolo.textContent = gameState.solo;
        domAgua.textContent = gameState.agua;
        domBio.textContent = gameState.bio;
        domLucro.textContent = gameState.lucro;
        domTurno.textContent = gameState.turno;

        // Efeito visual elástico nos badges de status
        document.querySelectorAll(".stat-badge").forEach(b => {
            b.classList.add("stat-pop");
            setTimeout(() => b.classList.remove("stat-pop"), 300);
        });

        verificarMetasEConquistas();
    }

    // --- SISTEMA DE DECISÕES E CONSEQUÊNCIAS ---
    document.querySelectorAll(".btn-action-trigger").forEach(button => {
        button.addEventListener("click", (e) => {
            const acao = e.target.dataset.action;
            let report = "";

            if (acao === "quimico") {
                // Decisão & Consequência de curto vs longo prazo
                gameState.lucro += 45; 
                gameState.solo -= 20;
                gameState.bio -= 25;
                gameState.consequenciaQuimicaAtiva = true;

                report = `> [AÇÃO: AGROTÓXICO QUÍMICO]\n\n💸 IMPACTO IMEDIATO: Suas colheitas cresceram limpas e rápidas! Caixa inflado em +$45.\n\n⚠️ EXPLICAÇÃO TÉCNICA: O excesso de defensivos sintéticos esterilizou os microrganismos úteis do solo e dizimou polinizadores nativos. A fertilidade futura despencou.`;
            } 
            else if (acao === "bio") {
                gameState.lucro -= 15;
                gameState.bio += 20;
                gameState.solo += 15;

                report = `> [AÇÃO: CONTROLE BIOLÓGICO]\n\n🌿 IMPACTO IMEDIATO: Insetos predadores benéficos inseridos. Custo de -$15.\n\n🍃 EXPLICAÇÃO TÉCNICA: Joaninhas e fungos naturais neutralizaram os pulgões sem poluir os lençóis freáticos. A biodiversidade aumentou em +20% e a terra recuperou sua vitalidade orgânica.`;
            } 
            else if (acao === "irrigacao") {
                gameState.lucro -= 10;
                gameState.agua += 25;
                gameState.solo += 5;

                report = `> [AÇÃO: IRRIGAÇÃO INTELIGENTE]\n\n💧 IMPACTO IMEDIATO: Tubulações inteligentes ativadas. Investimento de -$10.\n\n⚙️ EXPLICAÇÃO TÉCNICA: Sensores automatizados liberam água em doses calculadas apenas nas raízes. Evitou-se o desperdício por infiltração profunda e preservou-se a hidratação ideal do solo.`;
            }

            monitorText.innerHTML = report.replace(/\n/g, "<br>");
            updateDashboard();
            
            // Bloqueia ações múltiplas repetidas no mesmo turno para incentivar estratégia
            desabilitarBotoesAcao(true);
        });
    });

    function desabilitarBotoesAcao(status) {
        document.querySelectorAll(".btn-action-trigger").forEach(b => b.disabled = status);
    }

    // --- EVENTOS ALEATÓRIOS E TRANSIÇÃO DE ESTAÇÃO ---
    document.getElementById("btn-passar-turno").addEventListener("click", () => {
        gameState.turno += 1;
        eventDisplay.classList.add("hidden");

        // Executa a penalidade de longo prazo caso o jogador tenha abusado de químicos no turno anterior
        if (gameState.consequenciaQuimicaAtiva) {
            gameState.solo -= 10;
            gameState.lucro -= 15;
            gameState.consequenciaQuimicaAtiva = false;
            monitorText.innerHTML = `<p style="color: #FF5252">> [RESUMO DA ETAPA ANTERIOR]<br>Efeito residual de degradação química! O solo exausto reduziu o rendimento natural desta colheita automaticamente (-$15 e -10% de Solo).</p>`;
            applyScreenShake(mainMonitor);
        } else {
            // Se agiu de forma limpa, mostra uma dica/curiosidade
            const randomTrivia = curiosidades[Math.floor(Math.random() * curiosidades.length)];
            monitorText.innerHTML = `<p style="color: #69F0AE">> [RESUMO DA ETAPA ANTERIOR]<br>Sua fazenda operou sem agressões químicas extremas nesta transição.<br><br>${randomTrivia}</p>`;
        }

        // Rolagem de dados para determinar Eventos Climáticos Aleatórios (30% de chance)
        if (Math.random() < 0.4) {
            gerarEventoClimatico();
        }

        desabilitarBotoesAcao(false);
        updateDashboard();
    });

    function gerarEventoClimatico() {
        const tipos = ["seca", "praga", "enchente"];
        const eventoSorteado = tipos[Math.floor(Math.random() * tipos.length)];
        eventDisplay.classList.remove("hidden");

        if (eventoSorteado === "seca") {
            eventText.textContent = "🏜️ SECA SEVERA DETECTADA! Região sofre com calor intenso.";
            // Consequência baseada nas práticas anteriores do jogador
            if (gameState.agua < 50) {
                gameState.lucro -= 30;
                monitorText.innerHTML += `<br><br><span style="color: #FF5252">> IMPACTO: Suas reservas hídricas estavam baixas! A plantação murchou e você perdeu $30 em vendas.</span>`;
                applyScreenShake(mainMonitor);
            } else {
                gameState.lucro -= 5;
                monitorText.innerHTML += `<br><br><span style="color: #69F0AE">> MITIGAÇÃO: Seus sensores de irrigação acumularam boa eficiência de água! O impacto da estiagem foi quase nulo (-$5).</span>`;
            }
        } 
        else if (eventoSorteado === "praga") {
            eventText.textContent = "🐛 SURTO DE LAGARTAS DO CARTUCHO invadiu as cercas.";
            if (gameState.bio < 50) {
                gameState.solo -= 20;
                gameState.lucro -= 20;
                monitorText.innerHTML += `<br><br><span style="color: #FF5252">> IMPACTO: Sem biodiversidade, não há predadores! As pragas devoraram as folhas de apoio (-$20 e -20% de Solo).</span>`;
                applyScreenShake(mainMonitor);
            } else {
                monitorText.innerHTML += `<br><br><span style="color: #69F0AE">> MITIGAÇÃO: Ecossistema equilibrado! Joaninhas e microvespas nativas contiveram o surto de forma 100% biológica e gratuita!</span>`;
            }
        } 
        else if (eventoSorteado === "enchente") {
            eventText.textContent = "🌧️ TEMPESTADE TROPICAL CAUSA ACÚMULO DE ENCHENTE.";
            if (gameState.solo < 60) {
                gameState.solo -= 15;
                gameState.agua -= 15;
                monitorText.innerHTML += `<br><br><span style="color: #FF5252">> IMPACTO: Solo compactado e sem raízes sofreu erosão severa, lavando os nutrientes da fazenda (-15% Solo).</span>`;
                applyScreenShake(mainMonitor);
            } else {
                monitorText.innerHTML += `<br><br><span style="color: #69F0AE">> MITIGAÇÃO: Raízes fortes e solo saudável absorveram o excesso de chuva protegendo a topografia!</span>`;
            }
        }
    }

    // --- SISTEMA DE PROGRESSÃO (MISSÕES E CONQUISTAS) ---
    function verificarMetasEConquistas() {
        // Missão 1: Saúde do Solo > 80
        const m1 = document.getElementById("m1");
        if (gameState.solo >= 80) m1.className = "done";
        else m1.className = "undone";

        // Missão 2: Preservação da Água > 75
        const m2 = document.getElementById("m2");
        if (gameState.agua >= 75) m2.className = "done";
        else m2.className = "undone";

        // Missão 3: Lucro >= 150 e Biodiversidade ativa
        const m3 = document.getElementById("m3");
        if (gameState.lucro >= 150 && gameState.bio > 30) m3.className = "done";
        else m3.className = "undone";

        // Desbloqueio de Medalhas/Conquistas Estéticas
        if (gameState.solo >= 90) desbloquearMedalha("b-solo");
        if (gameState.bio >= 90) desbloquearMedalha("b-eco");
        if (gameState.lucro >= 200) desbloquearMedalha("b-rico");
    }

    function desbloquearMedalha(id) {
        const medalha = document.getElementById(id);
        if (medalha.classList.contains("locked")) {
            medalha.classList.remove("locked");
            medalha.classList.add("unlocked");
            // Adiciona feedback visual imediato na tela
            monitorText.innerHTML += `<br><br><span style="color: #FFD700">🏆 CONQUISTA DESBLOQUEADA: ${medalha.textContent}!</span>`;
        }
    }

    function applyScreenShake(element) {
        element.classList.add("shake");
        setTimeout(() => element.classList.remove("shake"), 350);
    }

    // --- INTERSECTION OBSERVER (ANIMAÇÕES NATURAIS) ---
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(e => { if (e.isIntersecting) e.target.classList.add("visible"); });
    }, { threshold: 0.1 });

    document.querySelectorAll(".fade-in").forEach(s => observer.observe(s));
    document.querySelector(".hero").classList.add("visible");
});
