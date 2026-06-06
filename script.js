// ==========================================
// 1. GERENCIAMENTO DE TEMA (DARK MODE)
// ==========================================
const themeToggle = document.getElementById('theme-toggle');
const body = document.body;
const savedTheme = localStorage.getItem('lowfodmap_theme');

if (savedTheme) {
    body.setAttribute('data-theme', savedTheme);
    themeToggle.textContent = savedTheme === 'dark' ? '☀️' : '🌙';
}

themeToggle.addEventListener('click', () => {
    const isDark = body.getAttribute('data-theme') === 'dark';
    if (isDark) {
        body.removeAttribute('data-theme');
        localStorage.setItem('lowfodmap_theme', 'light');
        themeToggle.textContent = '🌙';
    } else {
        body.setAttribute('data-theme', 'dark');
        localStorage.setItem('lowfodmap_theme', 'dark');
        themeToggle.textContent = '☀️';
    }
});

// ==========================================
// 2. PROGRESS BAR (LEITURA)
// ==========================================
window.onscroll = function() {
    const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
    const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const scrolled = (winScroll / height) * 100;
    document.getElementById("myBar").style.width = scrolled + "%";
};

// ==========================================
// 2.5 INTERSECTION OBSERVER (ANIMAÇÕES NO SCROLL)
// ==========================================
const fadeElements = document.querySelectorAll('.fade-in');
const appearOptions = {
    threshold: 0.15,
    rootMargin: "0px 0px -50px 0px"
};
const appearOnScroll = new IntersectionObserver(function(entries, observer) {
    entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
    });
}, appearOptions);

fadeElements.forEach(el => appearOnScroll.observe(el));

// Ripple Effect nos botões primários
document.querySelectorAll('.btn-primary').forEach(btn => {
    btn.addEventListener('click', function(e) {
        const rect = this.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const ripple = document.createElement('span');
        ripple.className = 'ripple';
        ripple.style.left = `${x}px`;
        ripple.style.top = `${y}px`;
        this.appendChild(ripple);
        setTimeout(() => ripple.remove(), 600);
    });
});

// ==========================================
// 3. BANCO DE DADOS: CONDIÇÕES (10 EXIGIDAS)
// ==========================================
const conditions = [
    { 
        id: 'sii', title: 'Síndrome do Intestino Irritável', emoji: '🧠', 
        what: '<p>A SII é classificada pelos Critérios de Roma IV como um distúrbio da interação cérebro-intestino. O órgão não apresenta feridas, inflamações ou alterações visíveis em exames (como a colonoscopia), mas possui uma hipersensibilidade visceral e alterações na motilidade. É como se o "sistema de alarme" do intestino fosse hiperativo.</p>', 
        symp: '<p>Os sintomas mais comuns incluem dor ou desconforto abdominal recorrente associado a mudanças no formato das fezes (diarreia, constipação ou padrão misto). Estufamento extremo e gases também são relatos quase diários dos pacientes.</p>', 
        food: '<p>Como o intestino com SII é extremamente sensível à distensão (esticamento), alimentos ricos em carboidratos que fermentam rápido no intestino puxam água e geram gases velozmente. Isso distende a parede intestinal e o cérebro interpreta esse pequeno inchaço como uma dor intensa.</p>', 
        helps: '<p>A estratégia reduz temporariamente a ingestão desse "combustível" bacteriano. Ao diminuir a carga de FODMAPs, reduzimos o volume de água e gases, "desinflando" o intestino e dando descanso aos nervos irritados.</p>', 
        expect: '<p>Mais de 70% dos pacientes relatam melhora significativa da dor e do estufamento entre a 2ª e a 4ª semana da Fase 1. A qualidade de vida melhora consideravelmente.</p>', 
        alert: '<p>Sangramento nas fezes, perda de peso sem intenção, dor que acorda à noite ou febre <strong>não</strong> são sintomas de SII. Nesses casos, o médico deve investigar outras causas orgânicas.</p>' 
    },
    { 
        id: 'distensao', title: 'Distensão Abdominal', emoji: '🎈', 
        what: '<p>Distensão é o aumento físico e visível do perímetro abdominal (a famosa "barriga de grávida" ao final do dia). Diferencia-se do inchaço (bloating), que é apenas a *sensação* de estômago cheio, embora ambos frequentemente ocorram juntos.</p>', 
        symp: '<p>Necessidade de abrir o botão da calça ao longo do dia, sensação de aperto abdominal e desconforto extremo pós-prandial (após comer).</p>', 
        food: '<p>Alimentos ricos em frutanos (como cebola, alho, trigo) e GOS (leguminosas como feijão) são rapidamente metabolizados pelas bactérias do intestino, produzindo gases (hidrogênio e metano) que fisicamente expandem o órgão.</p>', 
        helps: '<p>Remover os agentes fermentadores diminui drasticamente a produção de gases diária, evitando que o abdômen seja forçado a se distender.</p>', 
        expect: '<p>Um abdômen visivelmente mais plano e maior conforto ao usar roupas normais até o final do dia.</p>', 
        alert: '<p>Distensão muito rígida, acompanhada de incapacidade de soltar gases ou ir ao banheiro, pode indicar obstrução intestinal. Busque o pronto-socorro.</p>' 
    },
    { 
        id: 'gases', title: 'Excesso de Gases', emoji: '💨', 
        what: '<p>Embora passar gases de 10 a 20 vezes ao dia seja perfeitamente normal e saudável, o *excesso* se caracteriza pela produção exagerada de flatulência ou eructação (arrotos), causando desconforto social e físico crônico.</p>', 
        symp: '<p>Flatulência excessiva, odores fortes (às vezes dependentes do consumo de compostos sulfurosos), cólicas passageiras e sons abdominais altos (borborigmos).</p>', 
        food: '<p>Sem os processos digestivos iniciais adequados, carboidratos não digeridos chegam ao cólon. Ali, servem de banquete para trilhões de bactérias que os fermentam e liberam gases como subproduto desse metabolismo.</p>', 
        helps: '<p>A dieta age como um "corte no suprimento". Ao privar temporariamente as bactérias de sua comida favorita (FODMAPs), o volume de gases produzido cai abruptamente.</p>', 
        expect: '<p>Uma redução brutal na quantidade de episódios de gases por dia, trazendo paz de espírito em ambientes sociais e de trabalho.</p>', 
        alert: '<p>É essencial investigar a mastigação rápida e a aerofagia (engolir ar), além de descartar supercrescimento bacteriano (SIBO) com o seu médico.</p>' 
    },
    { 
        id: 'dor', title: 'Dor Abdominal Funcional', emoji: '😣', 
        what: '<p>Condição onde a dor crônica na região da barriga é o sintoma primário e debilitante. Essa dor não é explicada por anomalias estruturais, metabólicas ou doenças inflamatórias clássicas quando o paciente realiza exames.</p>', 
        symp: '<p>Dores do tipo cólica, agulhadas ou um peso constante, que normalmente têm relação com a alimentação ou que melhoram temporariamente após uma ida ao banheiro.</p>', 
        food: '<p>A presença de certos alimentos eleva o volume líquido e gasoso na luz intestinal. Esse volume ativa os mecanorreceptores (receptores de pressão) que, por estarem hipersensibilizados, disparam um sinal de dor severa para o cérebro.</p>', 
        helps: '<p>Minimizando o efeito osmótico (puxar água) e fermentativo (gerar gás) da digestão, o intestino sofre menos estiramento físico, calando os sinais de dor.</p>', 
        expect: '<p>Redução da frequência das crises de cólica e menor dependência de analgésicos e antiespasmódicos.</p>', 
        alert: '<p>Dores agudas, localizadas em quadrantes específicos (como fossa ilíaca direita), febre ou abdômen duro como tábua exigem emergência cirúrgica (ex: apendicite).</p>' 
    },
    { 
        id: 'diarreia', title: 'Diarreia Funcional', emoji: '🚽', 
        what: '<p>Caracteriza-se pela ocorrência recorrente de fezes líquidas, pastosas ou amolecidas (Tipos 6 e 7 na Escala de Bristol). Diferente das infecções intestinais, ocorre cronicamente sem presença de vírus, bactérias patogênicas ou inflamação no órgão.</p>', 
        symp: '<p>Idas frequentes ao banheiro, urgência para evacuar (medo de não chegar a tempo) e, muitas vezes, piora logo pela manhã ou imediatamente após as refeições.</p>', 
        food: '<p>Alguns FODMAPs — especialmente a Frutose e os Polióis (Sorbitol, Manitol) — possuem um forte efeito osmótico. Eles arrastam muita água da corrente sanguínea para dentro do intestino, transformando as fezes em líquido.</p>', 
        helps: '<p>Ao retirar esses açúcares "sugadores de água", o intestino grosso consegue reabsorver os líquidos normalmente, permitindo que as fezes se formem e ganhem consistência sólida.</p>', 
        expect: '<p>Trânsito intestinal mais lento e fezes mais bem formadas em poucos dias, diminuindo a ansiedade de precisar de um banheiro por perto a todo momento.</p>', 
        alert: '<p>Diarreia noturna (que acorda a pessoa), presença de sangue/pus nas fezes ou sinais de desnutrição grave indicam necessidade urgente de avaliação (Doença Inflamatória, Parasitas, etc.).</p>' 
    },
    { 
        id: 'constipacao', title: 'Constipação Funcional', emoji: '🧱', 
        what: '<p>O popular "intestino preso". Condição caracterizada por dificuldade crônica para evacuar, trânsito intestinal lento e fezes ressecadas ou em formato de bolinhas duras (Tipos 1 e 2 na Escala de Bristol).</p>', 
        symp: '<p>Evacuações infrequentes (menos de 3x por semana), esforço excessivo, sensação de bloqueio retal e de que a evacuação foi incompleta.</p>', 
        food: '<p>Pesquisas recentes indicam que certos microorganismos (Archaea) se alimentam da fermentação intestinal e produzem gás Metano. O metano atua como um paralisante químico, retardando o trânsito do intestino.</p>', 
        helps: '<p>Ao equilibrar o tipo de carboidrato ingerido, cortamos a produção exagerada de metano. Além disso, a dieta ensina o paciente a consumir fibras seguras (como aveia e psyllium) que ajudam a formar o bolo fecal de maneira saudável.</p>', 
        expect: '<p>O intestino tende a "acordar" e a motilidade acelera. No entanto, pacientes constipados costumam levar mais tempo (até 6 semanas) para verem resultados em relação aos de diarreia.</p>', 
        alert: '<p>Constipação severa recente (mudança de hábito em pessoas acima de 50 anos) ou fezes em formato de "fita/lápis" requerem colonoscopia preventiva.</p>' 
    },
    { 
        id: 'sensibilidade', title: 'Sensibilidade Alimentar', emoji: '🌾', 
        what: '<p>Condição onde o paciente experimenta sintomas gastrointestinais e extraintestinais após o consumo de certos grupos de alimentos. É frequentemente confundida com alergias, mas não envolve os mesmos mecanismos imunológicos crônicos de uma doença celíaca, por exemplo.</p>', 
        symp: '<p>Além do clássico inchaço e dor após consumir trigo ou laticínios, o paciente relata névoa mental ("brain fog"), fadiga excessiva, letargia e até dores articulares (frequentemente cruzado com quadros de fibromialgia).</p>', 
        food: '<p>Por muito tempo a culpa recaiu apenas sobre o Glúten. No entanto, estudos mostraram que muitos pacientes que acreditavam ter sensibilidade ao glúten, na verdade, reagem negativamente aos Frutanos (FODMAPs presentes nos mesmos grãos de trigo, centeio e cevada).</p>', 
        helps: '<p>A estratégia permite mapear com exatidão científica qual é a verdadeira molécula desencadeadora. Através da Fase 2 (Reintrodução), o paciente descobre se o seu vilão é o açúcar do trigo ou outra proteína estrutural.</p>', 
        expect: '<p>Uma drástica melhora na energia diária e libertação do medo de comer, permitindo uma dieta futura muito mais variada (Fase 3).</p>', 
        alert: '<p>⚠️ Nunca retire totalmente o glúten da sua dieta ANTES de realizar os exames de sangue e endoscópicos recomendados pelo seu médico para descartar a Doença Celíaca, senão ocorrerá um falso negativo no teste.</p>' 
    },
    { 
        id: 'dii', title: 'DII (Em Remissão)', emoji: '🔥', 
        what: '<p>As Doenças Inflamatórias Intestinais (DII), englobando Doença de Crohn e Retocolite Ulcerativa, são autoimunes e causam ulcerações severas na mucosa. Cerca de 30% dos pacientes, mesmo quando a inflamação é tratada e os exames estão limpos (remissão), continuam sofrendo com sintomas similares à SII.</p>', 
        symp: '<p>Fadiga, urgência evacuatória residual, diarreia branda e gases, mesmo com os níveis de calprotectina fecal e inflamação controlados pelo uso de biológicos ou imunossupressores.</p>', 
        food: '<p>O intestino, recém recuperado de uma inflamação forte, permanece com as cicatrizes do trauma e hiper-reativo. Os gases e os líquidos gerados pela digestão de FODMAPs incomodam intensamente esse tecido em cicatrização.</p>', 
        helps: '<p>É uma dieta adjuvante (suporte). Ela controla o volume funcional dentro do tubo, entregando conforto, diminuindo o número de idas ao banheiro para que o paciente retome o controle da sua rotina.</p>', 
        expect: '<p>Excelente controle sintomático sobreposto. O paciente se sente saudável novamente.</p>', 
        alert: '<p>A dieta Low FODMAP <strong>jamais</strong> trata a causa raiz e nem controla a inflamação da DII ativa. Ela só deve ser aplicada quando autorizada pelo gastroenterologista durante a fase de remissão.</p>' 
    },
    { 
        id: 'endometriose', title: 'Endometriose (Sintomas GI)', emoji: '🌸', 
        what: '<p>Doença na qual um tecido semelhante ao revestimento uterino cresce em outras partes da região pélvica, e até mesmo na superfície dos intestinos. Isso gera uma inflamação cíclica crônica em órgãos adjacentes.</p>', 
        symp: '<p>Sintomas que pioram absurdamente perto da menstruação: dor ao evacuar (disquezia), distensão abdominal severa (conhecida clinicamente como "endo-belly"), náuseas e cólicas pélvicas que se misturam com cólicas intestinais.</p>', 
        food: '<p>Devido ao fenômeno neurológico de "sensibilização cruzada", a inflamação no útero/ovários torna os nervos do intestino hiper-reativos. Qualquer digestão que gere distensão normal passa a doer o dobro.</p>', 
        helps: '<p>Ao implementar uma restrição de FODMAPs (especialmente alguns dias antes e durante o período menstrual), minimizamos os gases intestinais. Menos pressão contra tecidos pélvicos inflamados resulta em muito menos dor.</p>', 
        expect: '<p>Redução drástica do inchaço extremo (endo-belly) e melhora considerável da dor evacuatória ao longo do ciclo.</p>', 
        alert: '<p>A base do tratamento é ginecológica e frequentemente cirúrgica/hormonal. A intervenção nutricional serve para otimizar o conforto da mulher e reduzir inflamação secundária.</p>' 
    },
    { 
        id: 'posinfeccao', title: 'Pós-infecção Intestinal', emoji: '🦠', 
        what: '<p>Muitas pessoas saudáveis sofrem um episódio grave de intoxicação alimentar bacteriana, virose severa ou até COVID-19 gástrica e percebem que o intestino "nunca mais voltou ao normal". Esse quadro é chamado de SII Pós-Infecciosa.</p>', 
        symp: '<p>Intestino que se tornou caprichoso e irritável logo após a infecção, alternando diarreia e fases de constipação, além de não tolerar mais alimentos que o paciente amava no passado.</p>', 
        food: '<p>A infecção original alterou drasticamente a composição da flora intestinal (disbiose), machucou as microvilosidades responsáveis por absorver nutrientes e reduziu a produção de enzimas digestivas. Comidas normais passam a fermentar fortemente.</p>', 
        helps: '<p>A dieta age como um "gesso" para um osso quebrado. Reduzindo o estresse digestivo temporariamente, permitimos que a mucosa intestinal e as junções celulares tenham paz para se regenerar perfeitamente.</p>', 
        expect: '<p>Esta é uma das condições com maior chance de recuperação total. Após a cicatrização auxiliada pela fase de restrição, a maioria dos pacientes consegue reintroduzir quase todos os alimentos do passado sem sofrimento.</p>', 
        alert: '<p>Caso os sintomas persistam por meses, é importante rastrear parasitoses crônicas, supercrescimento fúngico (SIFO) ou bacteriano (SIBO) por meio de exames adequados.</p>' 
    }
];

// Condições Grid (Index.html)
const gridCondicoes = document.getElementById('conditions-grid');
if (gridCondicoes) {
    conditions.forEach(c => {
        const div = document.createElement('div');
        div.className = 'card text-center card-hover';
        div.innerHTML = `<div class="emoji-large">${c.emoji}</div><h3 class="mt-1">${c.title}</h3>`;
        // Ao invés de abrir modal, redireciona para a nova página passando o ID
        div.onclick = () => {
            window.location.href = 'condicao.html?id=' + c.id;
        };
        gridCondicoes.appendChild(div);
    });
}

// Nova Página: Condição Detalhes (condicao.html)
const detailContainer = document.getElementById('condition-detail');
if (detailContainer) {
    const urlParams = new URLSearchParams(window.location.search);
    const condId = urlParams.get('id');
    const cond = conditions.find(c => c.id === condId);
    
    if (cond) {
        document.getElementById('c-emoji').textContent = cond.emoji;
        document.getElementById('c-title').textContent = cond.title;
        document.title = cond.title + " | Low FODMAP";
        
        document.getElementById('c-what').innerHTML = cond.what;
        document.getElementById('c-symp').innerHTML = cond.symp;
        document.getElementById('c-food').innerHTML = cond.food;
        document.getElementById('c-helps').innerHTML = cond.helps;
        document.getElementById('c-expect').innerHTML = cond.expect;
        document.getElementById('c-alert').innerHTML = cond.alert;
    } else {
        detailContainer.innerHTML = '<h2>Condição não encontrada no nosso banco de dados.</h2><a href="index.html" class="btn btn-primary mt-2">← Voltar ao Início</a>';
    }
}

// ==========================================
// 4. MOTOR DE BUSCA DE ALIMENTOS
// ==========================================
const dbAlimentos = [
    { n: 'Banana', m: '🍌 Verde/firme: ✅ Liberada. Madura/pintada: ❌ Alto teor.' },
    { n: 'Maçã', m: '🍎 ❌ Alto FODMAP (Frutose e Sorbitol). Evite.' },
    { n: 'Alho', m: '🧄 ❌ Alto FODMAP (Frutano). Use azeite aromatizado como substituto.' },
    { n: 'Cebola', m: '🧅 ❌ Alto FODMAP. A parte verde da cebolinha é ✅ liberada.' },
    { n: 'Leite', m: '🥛 Leite de vaca tradicional: ❌ Alto. Sem lactose: ✅ Liberado.' },
    { n: 'Arroz', m: '🍚 ✅ Baixo FODMAP. Branco ou integral.' },
    { n: 'Morango', m: '🍓 ✅ Baixo FODMAP.' },
    { n: 'Feijão', m: '🫘 ❌ Alto FODMAP (GOS). Gera muitos gases na fase inicial.' }
];

const foodSearch = document.getElementById('food-search');
if (foodSearch) {
    foodSearch.addEventListener('input', e => {
        const val = e.target.value.toLowerCase().trim();
        const res = document.getElementById('search-result');
        if (val.length < 2) { res.innerHTML = ''; return; }
        
        const found = dbAlimentos.filter(a => a.n.toLowerCase().includes(val));
        if (found.length > 0) {
            res.innerHTML = found.map(f => `<div class="p-1 mb-1" style="background:var(--bg-color);border-radius:8px;"><strong>${f.n}:</strong> ${f.m}</div>`).join('');
        } else {
            res.innerHTML = `<p class="text-muted">Não encontrado. Na dúvida, consulte o app da Monash University.</p>`;
        }
    });
}

// ==========================================
// 6. QUIZ INTERATIVO (10 PERGUNTAS)
// ==========================================
const quiz = [
    { q: "Low FODMAP serve para emagrecer?", opts: ["Sim", "Não, é para controle de sintomas"], a: 1 },
    { q: "Devo cortar FODMAPs para sempre?", opts: ["Não, apenas 2-6 semanas", "Sim, eternamente"], a: 0 },
    { q: "Alimentos sem glúten são sempre Low FODMAP?", opts: ["Sempre", "Não. Podem ter maçã, mel, etc."], a: 1 },
    { q: "Qual a porção da dieta que mais importa?", opts: ["Tamanho não importa", "Porções são cruciais (empilhamento)"], a: 1 },
    { q: "Posso fazer a dieta sozinho?", opts: ["Sim", "Não, exige acompanhamento profissional"], a: 1 },
    { q: "Qual destes tem ALTO teor de FODMAP?", opts: ["Morango", "Cebola e Alho"], a: 1 },
    { q: "Qual a Fase 2 da dieta?", opts: ["Reintrodução", "Restrição Severa"], a: 0 },
    { q: "Leite sem lactose é permitido?", opts: ["Sim, a lactose já foi quebrada", "Não"], a: 0 },
    { q: "O que a letra 'P' significa?", opts: ["Proteínas", "Polióis (Sorbitol/Manitol)"], a: 1 },
    { q: "Esta dieta cura o intestino irritável?", opts: ["Sim", "Não, ela maneja os sintomas"], a: 1 }
];

let qAtual = 0;
const qText = document.getElementById('q-text');
const qOpts = document.getElementById('q-options');
const qFeed = document.getElementById('q-feedback');
const qNext = document.getElementById('q-next');

function loadQ() {
    qFeed.textContent = ''; qNext.classList.add('hidden'); qOpts.innerHTML = '';
    qText.textContent = `${qAtual + 1}/10 - ${quiz[qAtual].q}`;
    quiz[qAtual].opts.forEach((op, i) => {
        const btn = document.createElement('button');
        btn.className = 'quiz-btn';
        btn.textContent = op;
        btn.onclick = () => {
            Array.from(qOpts.children).forEach(b => b.disabled = true);
            if (i === quiz[qAtual].a) { btn.classList.add('correct'); qFeed.innerHTML = '✅ Correto!'; qFeed.className = 'text-green bold'; }
            else { btn.classList.add('wrong'); qFeed.innerHTML = '❌ Incorreto.'; qFeed.className = 'text-red bold'; }
            qNext.classList.remove('hidden');
        };
        qOpts.appendChild(btn);
    });
}
if (qNext) {
    qNext.onclick = () => {
        qAtual++;
        if(qAtual < quiz.length) loadQ();
        else { qText.textContent = '🎉 Quiz Finalizado!'; qOpts.innerHTML=''; qNext.classList.add('hidden'); qFeed.textContent=''; qAtual=0; setTimeout(loadQ, 3000); }
    };
    loadQ();
}

// ==========================================
// 7. GERADOR DE 30 FAQS E MITOS
// ==========================================
const faqs = [
    { p: "1. Low FODMAP emagrece?", r: "Mito. O objetivo não é restrição calórica. Se perder peso sem querer, avise seu nutricionista." },
    { p: "2. Nunca mais poderei comer cebola e alho?", r: "Mito. A exclusão dura apenas de 2 a 6 semanas na Fase 1. Na Fase 3 você consumirá o quanto tolerar." },
    { p: "3. É uma dieta para a vida toda?", r: "Não! Ficar nela a longo prazo prejudica as bactérias boas do intestino." },
    { p: "4. Quem pode fazer?", r: "Pacientes diagnosticados clinicamente com SII ou condições correlatas, sob orientação médica." },
    { p: "5. Posso fazer sozinho?", r: "Perigoso. Há risco de desnutrição e de piora da microbiota. Busque um nutricionista." },
    { p: "6. E se eu errar na Fase 1?", r: "Não se desespere. Apenas retome na próxima refeição. O importante é a consistência geral." },
    { p: "7. Pão de fermentação natural (sourdough) é permitido?", r: "Geralmente sim, se for de espelta ou aveia, pois as bactérias da massa quebram os frutanos antes de você comer." },
    { p: "8. Posso tomar café?", r: "Café puro não tem FODMAP, mas a cafeína é um estimulante intestinal. Se tiver diarreia, reduza." },
    { p: "9. Todo alimento sem glúten é seguro?", r: "Mito! Muitos pães sem glúten levam farinha de lentilha, maçã ou inulina, que são ricos em FODMAPs." },
    { p: "10. Açúcar comum é Low FODMAP?", r: "Sim (sacarose é absorvida facilmente), mas o excesso faz mal à saúde em geral." },
    { p: "11. Tem problema usar adoçante?", r: "Depende. Xilitol, Manitol e Sorbitol (polióis) causam diarreia e gases. Stevia e sucralose são seguros." },
    { p: "12. Arroz e batata estão liberados?", r: "Sim, são fontes de carboidratos com baixo teor de FODMAP." },
    { p: "13. Preciso pesar a comida?", r: "A dieta funciona por porções. Ex: 1/3 de xícara de um alimento pode ser seguro, mas 1 xícara não." },
    { p: "14. Carne tem FODMAP?", r: "Não. Proteínas puras (carne, frango, peixe, ovo) não contém carboidratos, logo não têm FODMAPs." },
    { p: "15. Posso beber álcool?", r: "Cerveja (em grandes quantidades) e vinhos doces ou licores são problemáticos. Cuidado." },
    { p: "16. Tomate é liberado?", r: "Tomate comum é seguro, mas o tomate cereja e tomates secos possuem limite de porção." },
    { p: "17. Aipo faz mal?", r: "Contém Manitol. Deve ser restrito na Fase 1." },
    { p: "18. O que é 'empilhamento' (stacking)?", r: "Comer vários alimentos 'baixos' na mesma refeição que, somados, ultrapassam o limite seguro no intestino." },
    { p: "19. Chia e Linhaça posso comer?", r: "Sim, em quantidades normais (cerca de 2 colheres de sopa) costumam ser seguras." },
    { p: "20. Feijão verde pode?", r: "Diferente do feijão carioca/preto, o feijão verde tem menos FODMAP e é tolerado em pequenas porções." },
    { p: "21. A dieta vai melhorar minha dor nas costas?", r: "Se a dor for irradiada de gases presos (distensão), pode melhorar indiretamente." },
    { p: "22. Iogurte sem lactose é seguro?", r: "Sim. A exclusão é da LACTOSE, não da proteína do leite." },
    { p: "23. Suplementos proteicos (Whey) atrapalham?", r: "Whey concentrado tem lactose. Prefira o Isolado, que é praticamente isento." },
    { p: "24. Fazer exercício atrapalha a dieta?", r: "Ao contrário. Exercício leve/moderado estimula o trânsito intestinal e ajuda a soltar gases." },
    { p: "25. Tenho constipação. A dieta vai piorar?", r: "Como reduz fibras fermentáveis, pode ressecar. É vital comer aveia, kiwi e beber muita água." },
    { p: "26. Como substituo a cebola na comida?", r: "Use azeite extraído com alho/cebola (os FODMAPs são solúveis em água, não em óleo) ou a parte verde da cebolinha." },
    { p: "27. Posso mastigar chiclete?", r: "Evite. Chicletes sem açúcar têm Xilitol/Sorbitol, e mastigar faz engolir ar (gases)." },
    { p: "28. Remédio para gases (Simeticona) ajuda?", r: "Rompe as bolhas grandes, mas não impede a fermentação. A dieta vai na raiz do problema." },
    { p: "29. Mel de abelha é saudável, por que cortar?", r: "Tem excesso de frutose livre, dificultando a absorção. Use xarope de bordo (Maple) como substituto." },
    { p: "30. Quanto tempo demora para fazer efeito?", r: "Muitos sentem alívio em 3 a 7 dias, mas o tempo médio para avaliar falha ou sucesso é de 4 semanas." }
];

const faqContainer = document.getElementById('faq-container');
if (faqContainer) {
    faqs.forEach(f => {
        const item = document.createElement('div');
        item.className = 'faq-item';
        item.innerHTML = `
            <button class="faq-header">${f.p} <span>+</span></button>
            <div class="faq-content"><p class="mt-1">${f.r}</p></div>
        `;
        faqContainer.appendChild(item);
    });
}

// Atribui evento de clique para TODOS os accordions da página (Alimentos, FAQs, etc.)
document.querySelectorAll('.faq-header').forEach(header => {
    header.onclick = () => {
        const item = header.parentElement;
        const ativo = item.classList.contains('active');
        
        // Seleciona o container pai para fechar apenas os itens do mesmo grupo (ex: não fecha o guia de alimentos se clicar numa FAQ)
        const container = item.parentElement;
        container.querySelectorAll('.faq-item').forEach(i => i.classList.remove('active'));
        
        // Abre o atual se estava fechado (O CSS cuida da rotação do + para x animado)
        if (!ativo) {
            item.classList.add('active');
        }
    };
});
