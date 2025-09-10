function encontrarRaiz() {
    const funcaoTexto = document.getElementById('inputFuncao').value;
    const digitos = parseInt(document.getElementById('inputPrecisao').value, 10);

    let inicio = -1000;
    let fim = 1000;

    const precisaoAlvo = Math.pow(10, -digitos);

    const divSaida = document.getElementById('saidaRaiz');
    divSaida.innerHTML = "";

    let fn;
    try {
        const arvore = math.parse(funcaoTexto);
        fn = x => arvore.evaluate({ x: x });
    } catch (erro) {
        divSaida.innerHTML = `Erro: ${erro.message}`;
        return;
    }

    if (fn(inicio) * fn(fim) >= 0) {
        divSaida.innerHTML = "Não há garantia de raiz no intervalo.";
        return;
    }

    let contador = 1;
    const maximo = 1000;
    let meio;

    while ((fim - inicio) >= precisaoAlvo && contador < maximo) {
        meio = (inicio + fim) / 2;
        if (fn(meio) === 0.0) {
            break;
        }
        if (fn(inicio) * fn(meio) < 0) {
            fim = meio;
        } else {
            inicio = meio;
        }
        contador++;
    }

    divSaida.innerHTML = `Ponto de intersecção: <strong>${meio.toFixed(digitos + 1)}</strong><br>
        (Encontrado em ${contador} iterações com precisão de ${precisaoAlvo})`;
}

function luComPivoteamento(M) {
    const n = M.length;
    let L = Array(n).fill(0).map(() => Array(n).fill(0));
    let U = JSON.parse(JSON.stringify(M));
    let P = Array(n).fill(0).map((_, i) => {
        let linha = Array(n).fill(0);
        linha[i] = 1;
        return linha;
    });
    let p = Array(n).fill(0).map((_, i) => i);

    for (let k = 0; k < n; k++) {
        let maxVal = 0;
        let idxMax = k;
        for (let i = k; i < n; i++) {
            if (Math.abs(U[i][k]) > maxVal) {
                maxVal = Math.abs(U[i][k]);
                idxMax = i;
            }
        }

        if (maxVal === 0) {
            throw new Error("Matriz singular.");
        }

        [U[k], U[idxMax]] = [U[idxMax], U[k]];
        [p[k], p[idxMax]] = [p[idxMax], p[k]];
        [P[k], P[idxMax]] = [P[idxMax], P[k]];

        for (let i = 0; i < k; i++) {
            [L[k][i], L[idxMax][i]] = [L[idxMax][i], L[k][i]];
        }

        for (let i = k + 1; i < n; i++) {
            const fator = U[i][k] / U[k][k];
            L[i][k] = fator;
            for (let j = k; j < n; j++) {
                U[i][j] -= fator * U[k][j];
            }
        }
    }
    for (let i = 0; i < n; i++) {
        L[i][i] = 1;
    }

    return { L, U, P, p };
}

function substituicaoDireta(L, b) {
    const n = L.length;
    const y = new Array(n).fill(0);

    for (let i = 0; i < n; i++) {
        let soma = 0;
        for (let j = 0; j < i; j++) {
            soma += L[i][j] * y[j];
        }
        y[i] = b[i] - soma;
    }
    return y;
}

function substituicaoReversa(U, y) {
    const n = U.length;
    const x = new Array(n).fill(0);

    for (let i = n - 1; i >= 0; i--) {
        let soma = 0;
        for (let j = i + 1; j < n; j++) {
            soma += U[i][j] * x[j];
        }
        if (U[i][i] === 0) {
            throw new Error("Divisão por zero.");
        }
        x[i] = (y[i] - soma) / U[i][i];
    }
    return x;
}

function gerarInputsMatriz() {
    const tamanho = parseInt(document.getElementById('inputTamanho').value, 10);
    const conteiner = document.getElementById('conteinerMatriz');
    const btnSolucionar = document.getElementById('btnSolucionar');
    const divSaida = document.getElementById('saidaSistema');

    conteiner.innerHTML = '';
    divSaida.innerHTML = '';

    if (tamanho < 2 || tamanho > 10) {
        divSaida.innerHTML = "Número de equações deve ser entre 2 e 10.";
        btnSolucionar.style.display = 'none';
        return;
    }

    let tabela = '<table>';
    for (let i = 0; i < tamanho; i++) {
        tabela += '<tr>';
        for (let j = 0; j <= tamanho; j++) {
            const estilo = (j === tamanho) ? 'border-left: 2px solid #ccc;' : '';
            const placeholder = j < tamanho ? `x${j + 1}` : `b${i + 1}`;
            tabela += `<td style="${estilo}"><input type="number" id="matriz-${i}-${j}" placeholder="${placeholder}"></td>`;
        }
        tabela += '</tr>';
    }
    tabela += '</table>';
    conteiner.innerHTML = tabela;
    btnSolucionar.style.display = 'block';
}

function formatarSaida(titulo, matriz) {
    let html = `<div><strong>${titulo}:</strong><table>`;
    for (const linha of matriz) {
        html += '<tr>';
        for (const val of linha) {
            html += `<td>${val.toFixed(4)}</td>`;
        }
        html += '</tr>';
    }
    html += '</table></div>';
    return html;
}

function solucionarSistema() {
    const tamanho = parseInt(document.getElementById('inputTamanho').value, 10);
    const matriz = [];
    const vetor = [];
    const divSaida = document.getElementById('saidaSistema');

    for (let i = 0; i < tamanho; i++) {
        const linha = [];
        for (let j = 0; j < tamanho; j++) {
            const input = document.getElementById(`matriz-${i}-${j}`);
            if (!input.value) {
                divSaida.innerHTML = "Erro: Preencha todos os campos.";
                return;
            }
            linha.push(parseFloat(input.value));
        }
        matriz.push(linha);

        const inputVetor = document.getElementById(`matriz-${i}-${tamanho}`);
        if (!inputVetor.value) {
            divSaida.innerHTML = "Erro: Preencha todos os campos.";
            return;
        }
        vetor.push(parseFloat(inputVetor.value));
    }

    try {
        const { L, U, P, p } = luComPivoteamento(matriz);

        const Pb = new Array(tamanho);
        for (let i = 0; i < tamanho; i++) {
            Pb[i] = vetor[p[i]];
        }

        const y = substituicaoDireta(L, Pb);

        const solucao = substituicaoReversa(U, y);

        let htmlSaida = formatarSaida("Matriz de Permutação (P)", P);
        htmlSaida += formatarSaida("Matriz L", L);
        htmlSaida += formatarSaida("Matriz U", U);

        htmlSaida += '<div><strong>Solução (x):</strong><br>';
        solucao.forEach((val, index) => {
            if (isNaN(val)) {
                throw new Error("Solução inválida.");
            }
            htmlSaida += `<strong>x${index + 1} = ${val.toFixed(4)}</strong><br>`;
        });
        htmlSaida += '</div>';

        divSaida.innerHTML = htmlSaida;

    } catch (erro) {
        divSaida.innerHTML = `Erro: ${erro.message}`;
    }
}